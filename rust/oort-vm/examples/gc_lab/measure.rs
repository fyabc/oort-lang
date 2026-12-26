//! Explicit full collections on a single long-lived Store. No snapshots,
//! printing, allocation counters or graph construction inside timed pauses.
use crate::heap::{Object, Result};
use crate::roots::{
    Kind, Scope,
    Value::{Ref, Unit},
};
use crate::store::Store;
use serde_json::{json, Value as Json};
use std::time::Instant;

pub mod layouts;
#[cfg(feature = "gc-lab-heap")]
mod memory;

const WARMUP: usize = 5;
const SAMPLES: usize = 100;

// Counts are objects, not pairs. Each batch has equal numbers of dynamic
// class/method and typed cell/closure cycles. Only the first node is rooted.
fn add_cycles(s: &mut Store, count: usize, retain: bool) -> Result<()> {
    assert_eq!(count % 4, 0);
    add_batches(s, [count / 2; 2], retain)
}

fn add_batches(s: &mut Store, counts: [usize; 2], retain: bool) -> Result<()> {
    for (kind, count) in [Kind::Dynamic, Kind::Typed { closure: None }]
        .into_iter()
        .zip(counts)
    {
        assert_eq!(count % 2, 0);
        let dynamic = matches!(kind, Kind::Dynamic);
        s.roots.stack.push(Scope::new(kind, "cycles", Vec::new()));
        for _ in 0..count / 2 {
            let first = s.alloc(if dynamic {
                Object::Class { methods: vec![] }
            } else {
                Object::Cell(Unit)
            })?;
            s.slots().push(Ref(first));
            let second = s.alloc(if dynamic {
                Object::Method { owner: first }
            } else {
                Object::Closure {
                    proto: None,
                    snapshot: vec![Ref(first)].into(),
                    parent: None,
                }
            })?;
            s.heap.replace(
                first,
                if dynamic {
                    Object::Class {
                        methods: vec![Ref(second)],
                    }
                } else {
                    Object::Cell(Ref(second))
                },
            )?;
            if !retain {
                s.slots().pop();
            }
        }
        if !retain {
            s.roots.stack.pop();
        }
    }
    Ok(())
}

fn collect(s: &mut Store, dead: usize, live: usize) -> Result<u64> {
    let start = Instant::now();
    let reclaimed = s.collect(Unit)?;
    let ns = start.elapsed().as_nanos() as u64;
    assert_eq!(reclaimed, dead);
    assert_eq!(s.heap.len(), live);
    Ok(ns)
}

fn sample(live: usize, dead: usize, burst: usize) -> Result<Json> {
    // The stack array and JSON serialization are outside the allocator window.
    let mut pauses = [0; SAMPLES];
    #[cfg(feature = "gc-lab-heap")]
    let mut bytes = memory::Window::start();
    let mut s = Store::new(false);
    if burst > 0 {
        add_cycles(&mut s, burst, false)?;
        collect(&mut s, burst, 0)?;
    }
    add_cycles(&mut s, live, true)?;
    add_cycles(&mut s, dead, false)?;
    let first = collect(&mut s, dead, live)?;
    for _ in 0..WARMUP {
        add_cycles(&mut s, dead, false)?;
        collect(&mut s, dead, live)?;
    }
    #[cfg(feature = "gc-lab-heap")]
    bytes.begin_hot();
    for pause in &mut pauses {
        add_cycles(&mut s, dead, false)?;
        *pause = collect(&mut s, dead, live)?;
    }
    #[cfg(feature = "gc-lab-heap")]
    bytes.end_hot();
    s.roots.stack.clear();
    let release = collect(&mut s, live, 0)?;
    let tables = s.heap.table_bytes();
    let reclaimed = s.reclaimed;
    assert_eq!(reclaimed, burst + live + dead * (1 + WARMUP + SAMPLES));
    #[cfg(feature = "gc-lab-heap")]
    bytes.idle(tables);
    drop(s);

    #[cfg(feature = "gc-lab-heap")]
    let metrics = bytes.finish();
    #[cfg(not(feature = "gc-lab-heap"))]
    let metrics = json!({"first_ns":first, "pauses_ns":pauses.as_slice(), "release_ns":release});
    #[cfg(feature = "gc-lab-heap")]
    let _ = (first, release);
    Ok(json!({
        "live":live, "dead":dead, "burst":burst, "reclaimed":reclaimed,
        "table_bytes":tables, "metrics":metrics
    }))
}

pub fn run() -> Result<Json> {
    let report = json!({
        "small":sample(512, 512, 0)?,
        "medium":sample(8192, 8192, 0)?,
        "large":sample(32768, 32768, 0)?,
        "live":sample(65536, 0, 0)?,
        "garbage":sample(0, 65536, 0)?,
        "sparse":sample(512, 512, 65536)?,
    });
    #[cfg(feature = "gc-lab-heap")]
    let residuals = memory::drop_series()?;
    #[cfg(not(feature = "gc-lab-heap"))]
    let residuals = Json::Null;
    Ok(json!({"cases":report, "drop":residuals, "warmup":WARMUP, "samples":SAMPLES}))
}

#[test]
fn retained_pairs_survive_reuse_after_a_burst() -> Result<()> {
    let mut s = Store::new(false);
    add_cycles(&mut s, 256, false)?;
    collect(&mut s, 256, 0)?;
    let tables = s.heap.table_bytes();
    assert!(tables > 0);
    add_cycles(&mut s, 4, true)?;
    for _ in 0..3 {
        add_cycles(&mut s, 12, false)?;
        collect(&mut s, 12, 4)?;
        assert_eq!(s.roots.stack.len(), 2);
        for (frame, expected) in s
            .roots
            .stack
            .iter()
            .zip([("class", "method"), ("cell", "closure")])
        {
            let first = frame.slots.read(0).id();
            let object = s.heap.get(first)?;
            let second = s.heap.get(object.edges().next().unwrap().1)?;
            assert_eq!((object.kind(), second.kind()), expected);
            assert_eq!(second.edges().next().unwrap().1, first);
        }
    }
    s.roots.stack.clear();
    collect(&mut s, 4, 0)?;
    assert_eq!(s.heap.table_bytes(), tables);
    Ok(())
}
