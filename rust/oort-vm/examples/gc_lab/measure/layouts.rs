//! Compare placement only. Both layouts trace the complete Store at the same
//! points, including cycles that cross the dynamic/typed boundary.
use super::{add_batches, collect, SAMPLES, WARMUP};
use crate::heap::{Id, Layout, Object, Result};
use crate::roots::{
    Kind, Scope,
    Value::{Int, Ref},
};
use crate::store::Store;
use serde_json::{json, Value as Json};
use std::time::Instant;

const LIVE: usize = 512;
const BURST: usize = 65536 - LIVE;

// Dynamic lists point back at the typed cells that capture them. Remove the
// dynamic frame so that every surviving list needs a typed -> dynamic edge.
fn links(s: &mut Store) -> Result<Id> {
    s.roots
        .stack
        .push(Scope::new(Kind::Dynamic, "lists", Vec::new()));
    for _ in 0..LIVE / 2 {
        let list = s.alloc(Object::List(Vec::new()))?;
        s.slots().push(Ref(list));
    }
    let first = s.slots()[0].id();
    s.roots.stack.push(Scope::new(
        Kind::Typed { closure: None },
        "cells",
        Vec::new(),
    ));
    for i in 0..LIVE / 2 {
        let list = s.roots.stack[0].slots.read(i);
        let cell = s.alloc(Object::Cell(list))?;
        s.slots().push(Ref(cell));
        s.heap
            .replace(list.id(), Object::List(vec![Ref(cell), Int(i as i64)]))?;
    }
    s.roots.stack.remove(0);
    Ok(first)
}

fn verify(s: &Store, first: Id) -> Result<usize> {
    let mut checksum = 0;
    for (i, value) in s.roots.stack[0].slots.tagged().iter().enumerate() {
        let Object::Cell(list) = s.heap.get(value.id())? else {
            panic!("lost cell")
        };
        if i == 0 {
            assert_eq!(list.id(), first);
        }
        let Object::List(items) = s.heap.get(list.id())? else {
            panic!("lost list")
        };
        let [back, Int(n)] = items.as_slice() else {
            panic!("lost payload")
        };
        assert_eq!(back, value);
        assert_eq!(*n, i as i64);
        checksum += *n as usize;
    }
    assert_eq!(checksum, (LIVE / 2) * (LIVE / 2 - 1) / 2);
    Ok(checksum)
}

fn sample(layout: Layout, batches: &[[usize; 2]], trim: bool) -> Result<Json> {
    let mut burst_ns = [0; 2];
    let mut pauses = [0; SAMPLES];
    #[cfg(feature = "gc-lab-heap")]
    let mut bytes = super::memory::Window::start();
    let mut s = Store::with_layout(false, layout);
    let first = links(&mut s)?;
    let mut checksum = 0;
    for (i, &counts) in batches.iter().enumerate() {
        add_batches(&mut s, counts, false)?;
        burst_ns[i] = collect(&mut s, BURST, LIVE)?;
        checksum += verify(&s, first)?;
    }
    let burst_tables = s.heap.table_bytes();
    let trim_ns = if trim {
        let start = Instant::now();
        s.heap.trim();
        start.elapsed().as_nanos() as u64
    } else {
        0
    };
    let trimmed_tables = s.heap.table_bytes();
    checksum += verify(&s, first)?;
    for _ in 0..WARMUP {
        add_batches(&mut s, [LIVE / 2; 2], false)?;
        collect(&mut s, LIVE, LIVE)?;
        checksum += verify(&s, first)?;
    }
    let hot_tables = s.heap.table_bytes();
    #[cfg(feature = "gc-lab-heap")]
    bytes.begin_hot();
    for pause in &mut pauses {
        add_batches(&mut s, [LIVE / 2; 2], false)?;
        *pause = collect(&mut s, LIVE, LIVE)?;
        checksum += verify(&s, first)?;
        assert_eq!(s.heap.table_bytes(), hot_tables);
    }
    #[cfg(feature = "gc-lab-heap")]
    bytes.end_hot();
    s.roots.stack.clear();
    let release_ns = collect(&mut s, LIVE, 0)?;
    let tables = s.heap.table_bytes();
    let reclaimed = s.reclaimed;
    assert_eq!(
        reclaimed,
        BURST * batches.len() + LIVE * (WARMUP + SAMPLES + 1)
    );
    #[cfg(feature = "gc-lab-heap")]
    bytes.idle(tables);
    drop(s);

    #[cfg(feature = "gc-lab-heap")]
    let metrics = {
        let _ = (trim_ns, release_ns);
        bytes.finish()
    };
    #[cfg(not(feature = "gc-lab-heap"))]
    let metrics = json!({"burst_ns":&burst_ns[..batches.len()], "trim_ns":trim_ns,
        "pauses_ns":pauses.as_slice(), "release_ns":release_ns});
    Ok(json!({
        "live":LIVE, "dead":LIVE, "batches":batches, "trim":trim,
        "burst_tables":burst_tables, "trimmed_tables":trimmed_tables,
        "hot_tables":hot_tables, "table_bytes":tables, "checksum":checksum,
        "reclaimed":reclaimed, "metrics":metrics
    }))
}

pub fn run() -> Result<Json> {
    let together = [[BURST / 2; 2]; 2];
    let staggered = [[BURST, 0], [0, BURST]];
    let mut cases = Json::Object(Default::default());
    for (name, batches, trim) in [
        ("steady", &[][..], false),
        ("together", &together[..], false),
        ("staggered", &staggered[..], false),
        ("together_trim", &together[..], true),
        ("staggered_trim", &staggered[..], true),
    ] {
        for (label, layout) in [("shared", Layout::Shared), ("split", Layout::Split)] {
            cases[format!("{name}.{label}")] = sample(layout, batches, trim)?;
        }
    }
    Ok(json!({"cases":cases, "samples":SAMPLES, "warmup":WARMUP,
        "memory":cfg!(feature = "gc-lab-heap")}))
}

#[test]
fn cross_dialect_cycles_survive_trim_and_die_together() -> Result<()> {
    for layout in [Layout::Shared, Layout::Split] {
        let mut s = Store::with_layout(true, layout);
        let first = links(&mut s)?;
        let address = std::ptr::from_ref(s.heap.get(first)?);
        for _ in 0..3 {
            add_batches(&mut s, [8, 12], false)?;
            s.collect(crate::roots::Value::Unit)?;
            s.heap.trim();
            assert_eq!(s.heap.len(), LIVE);
            assert_eq!(address, std::ptr::from_ref(s.heap.get(first)?));
            verify(&s, first)?;
        }
        let marks = s.heap.mark(&s.roots, crate::roots::Value::Unit)?;
        assert!(marks.path(first).unwrap().contains("contents"));
        s.roots.stack.clear();
        collect(&mut s, LIVE, 0)?;
    }
    Ok(())
}

#[test]
fn repeated_bursts_with_a_late_survivor_reuse_interior_holes() -> Result<()> {
    use crate::roots::Value::Unit;
    for layout in [Layout::Shared, Layout::Split] {
        let mut s = Store::with_layout(false, layout);
        let first = links(&mut s)?;
        let mut previous = None;
        for _ in 0..16 {
            add_batches(&mut s, [0, 1024], false)?;
            let last = s.alloc(Object::Cell(Ref(first)))?;
            if let Some(old) = previous {
                assert!(matches!(s.heap.get(old), Err(crate::heap::Fault::Stale(_))));
            }
            let addr = std::ptr::from_ref(s.heap.get(last)?);
            assert_eq!(s.collect(Ref(last))?, 1024);
            s.heap.trim();
            let pinned = s.heap.table_bytes();
            add_batches(&mut s, [0, 1024], false)?;
            assert_eq!(s.heap.table_bytes(), pinned);
            assert_eq!(s.collect(Ref(last))?, 1024);
            assert_eq!(addr, std::ptr::from_ref(s.heap.get(last)?));
            assert_eq!(s.collect(Unit)?, 1);
            s.heap.trim();
            assert!(s.heap.table_bytes() < pinned);
            verify(&s, first)?;
            previous = Some(last);
        }
        s.roots.stack.clear();
        collect(&mut s, LIVE, 0)?;
    }
    Ok(())
}
