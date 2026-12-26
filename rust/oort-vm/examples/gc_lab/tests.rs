use crate::cases::{class, counter, factory, iterate, nested, read_rows, typed};
use crate::heap::{Fault, Layout, Object, Result};
use crate::roots::{
    Kind, Scope,
    Value::{Int, Ref, Unit},
};
use crate::store::Store;

#[test]
fn cycles_die_only_after_the_last_root_is_gone() -> Result<()> {
    let mut s = Store::new(false);
    class(&mut s)?;
    factory(&mut s, true)?;
    let before = s.snapshot()?;
    let objects = before["objects"].as_array().unwrap();
    assert_eq!(objects.len(), 4);
    for node in objects {
        let live = matches!(node["kind"].as_str(), Some("class" | "method"));
        assert_eq!(node["path"].is_string(), live);
        assert_eq!(node["edges"].as_array().unwrap().len(), 1);
    }
    assert_eq!(s.collect(Unit)?, 2);
    assert_eq!(s.heap.len(), 2);
    s.roots.globals.clear();
    assert_eq!(s.collect(Unit)?, 2);
    assert_eq!(s.collect(Unit)?, 0);
    // Keeping snapshots alive must not change reachability.
    assert_eq!(objects.len(), 4);
    Ok(())
}

#[test]
fn repeated_calls_leave_no_closure_cycles() -> Result<()> {
    let mut s = Store::new(true);
    for _ in 0..1000 {
        factory(&mut s, true)?;
        assert_eq!(s.heap.len(), 0);
    }
    assert_eq!(s.reclaimed, 2000);
    Ok(())
}

#[test]
fn cutting_the_back_edge_releases_only_the_closure() -> Result<()> {
    let mut s = Store::new(true);
    let f = factory(&mut s, false)?.id();
    let Object::Closure { snapshot, .. } = s.heap.get(f)? else {
        unreachable!()
    };
    let cell = snapshot[0].id();
    s.heap.replace(cell, Object::Cell(Ref(f)))?;
    assert_eq!(s.collect(Ref(cell))?, 0);
    s.heap.replace(cell, Object::Cell(Int(0)))?;
    assert_eq!(s.collect(Ref(cell))?, 1);
    assert!(matches!(s.heap.get(f), Err(Fault::Stale(_))));
    assert_eq!(s.collect(Unit)?, 1);
    Ok(())
}

#[test]
fn all_three_node_graphs_agree_with_independent_reachability() -> Result<()> {
    for layout in [Layout::Shared, Layout::Split] {
        check_graphs(layout)?;
    }
    Ok(())
}

fn check_graphs(layout: Layout) -> Result<()> {
    // 9 possible directed edges (including self loops) and 3 possible roots.
    // Compute transitive closure on bit masks, independently of Object::edges.
    for graph in 0u16..512 {
        let edges = [graph & 7, (graph >> 3) & 7, (graph >> 6) & 7];
        for roots in 0u16..8 {
            let mut s = Store::with_layout(false, layout);
            let mut ids = Vec::new();
            for i in 0..3 {
                ids.push(s.heap.insert(Object::List(vec![]), i == 1)?);
            }
            let refs = |bits: u16| {
                ids.iter()
                    .enumerate()
                    .filter(|(i, _)| bits & (1 << i) != 0)
                    .map(|(_, id)| Ref(*id))
                    .collect()
            };
            for (i, id) in ids.iter().enumerate() {
                s.heap.replace(*id, Object::List(refs(edges[i])))?;
            }
            s.roots.stack.push(typed("graph", refs(roots)));
            let mut live = roots;
            for _ in 0..2 {
                let previous = live;
                for (i, mask) in edges.iter().enumerate() {
                    if previous & (1 << i) != 0 {
                        live |= mask;
                    }
                }
            }
            s.collect(Unit)?;
            for (i, id) in ids.iter().enumerate() {
                assert_eq!(
                    s.heap.get(*id).is_ok(),
                    live & (1 << i) != 0,
                    "{layout:?} graph={graph} roots={roots} node={i}"
                );
            }
        }
    }
    Ok(())
}

#[test]
fn return_handoff_and_captured_cell_survive_every_poll() -> Result<()> {
    let mut s = Store::new(true);
    let f = factory(&mut s, false)?.id();
    assert!(s.heap.get(f).is_ok());
    assert_eq!(s.heap.len(), 2);
    assert_eq!(counter(&mut s)?, [1, 2, 3]);
    assert_eq!(s.heap.len(), 0);
    assert!(matches!(s.heap.get(f), Err(Fault::Stale(_))));
    Ok(())
}

#[test]
fn suspended_dynamic_frame_and_current_typed_closure_share_one_walk() -> Result<()> {
    let mut s = Store::new(true);
    s.enter(Scope::new(Kind::Dynamic, "caller", vec![]), |s| {
        let receiver = s.alloc(Object::List(vec![]))?;
        s.slots().push(Ref(receiver));
        let parent = factory(s, false)?.id();
        s.slots().push(Ref(parent));
        let child = s.alloc(Object::Closure {
            proto: None,
            snapshot: vec![].into(),
            parent: Some(parent),
        })?;
        s.slots().pop();
        s.enter(
            Scope::new(
                Kind::Typed {
                    closure: Some(child),
                },
                "inner",
                vec![],
            ),
            |s| {
                let marks = s.heap.mark(&s.roots, Unit)?;
                assert!(marks
                    .path(receiver)
                    .unwrap()
                    .starts_with("dynamic[0].caller[0]"));
                let path = marks.path(parent).unwrap();
                assert!(path.starts_with("typed[1].inner.closure") && path.contains("parent"));
                assert_eq!(s.heap.len(), 4);
                Ok(Unit)
            },
        )?;
        assert_eq!(s.heap.len(), 1);
        Ok(Unit)
    })?;
    assert_eq!(s.heap.len(), 0);
    Ok(())
}

#[test]
fn nested_sort_and_iterator_keep_the_original_rows() -> Result<()> {
    for stress in [false, true] {
        let mut s = Store::new(stress);
        let mut visits = 0;
        let sorted = nested(&mut s, false, |s| {
            visits += 1;
            let marks = s.heap.mark(&s.roots, Unit)?;
            let outer = &s.roots.stack[1];
            for (i, row) in outer.slots.tagged().iter().enumerate() {
                let path = marks.path(row.id()).unwrap();
                assert!(path.starts_with(&format!("native[1].sorted[{i}]")));
            }
            Ok(())
        })?;
        assert_eq!(visits, 1);
        assert_eq!(read_rows(&s, sorted.id())?, [Int(1), Int(2), Int(3)]);
        assert_eq!(iterate(&mut s)?, [Int(3), Int(1), Int(2)]);
        if !stress {
            assert_eq!(s.collections, 0);
        }
        s.collect(Unit)?;
        assert_eq!(s.heap.len(), 0);
    }
    Ok(())
}

#[test]
fn omitting_the_outer_snapshot_loses_exactly_the_first_and_last_rows() -> Result<()> {
    let mut s = Store::new(true);
    let mut checked = false;
    nested(&mut s, false, |s| {
        let snapshot = std::mem::take(s.roots.stack[1].slots.uniform_mut());
        // Negative control on the actual mark input, without sweeping it.
        let marks = s.heap.mark(&s.roots, Unit)?;
        assert_eq!(snapshot.len(), 3);
        assert!(marks.path(snapshot[0].id()).is_none());
        assert!(marks
            .path(snapshot[1].id())
            .unwrap()
            .starts_with("typed[2].key[0]"));
        assert!(marks.path(snapshot[2].id()).is_none());
        *s.roots.stack[1].slots.uniform_mut() = snapshot;
        checked = true;
        Ok(())
    })?;
    assert!(checked);
    Ok(())
}

#[test]
fn unwind_restores_outer_host_scope_and_allows_retry() -> Result<()> {
    let mut s = Store::new(true);
    s.enter(Scope::new(Kind::Host, "call", vec![]), |s| {
        let arg = s.alloc(Object::List(vec![]))?;
        s.slots().push(Ref(arg));
        let error = nested(s, true, |_| Ok(())).unwrap_err();
        assert_eq!(error, Fault::Guest("division by zero"));
        assert_eq!(s.roots.stack.len(), 1);
        assert_eq!(s.slots(), &[Ref(arg)]);
        assert_eq!(s.heap.len(), 1);
        let result = nested(s, false, |_| Ok(()))?;
        assert_eq!(read_rows(s, result.id())?, [Int(1), Int(2), Int(3)]);
        Ok(Unit)
    })?;
    assert_eq!(s.heap.len(), 0);
    Ok(())
}

#[test]
fn conversion_failure_drops_partial_results_but_not_globals() -> Result<()> {
    let mut s = Store::new(true);
    class(&mut s)?;
    let err = s.enter(Scope::new(Kind::Host, "copy_in", vec![]), |s| {
        for _ in 0..3 {
            let part = s.alloc(Object::List(vec![]))?;
            s.slots().push(Ref(part));
        }
        assert_eq!(s.heap.len(), 5);
        Err(Fault::Guest("argument type"))
    });
    assert_eq!(err, Err(Fault::Guest("argument type")));
    assert_eq!(s.heap.len(), 2);
    s.roots.globals.insert("Box", Unit);
    assert_eq!(s.collect(Unit)?, 2);
    assert_eq!(counter(&mut s)?, [1, 2, 3]);
    Ok(())
}

#[test]
fn stale_or_foreign_handles_abort_before_sweep_even_on_a_marked_slot() -> Result<()> {
    let mut s = Store::new(false);
    let old = s.alloc(Object::List(vec![]))?;
    s.collect(Unit)?;
    let current = s.alloc(Object::Cell(Int(1)))?;
    let garbage = s.alloc(Object::Cell(Int(2)))?;
    s.roots.globals.insert("current", Ref(current));
    s.roots.globals.insert("old", Ref(old));
    assert_eq!(s.collect(Unit), Err(Fault::Stale(old)));
    assert!(s.heap.get(garbage).is_ok());
    s.roots.globals.remove("old");
    let foreign = Store::new(false).alloc(Object::List(vec![]))?;
    assert_eq!(
        s.heap.replace(current, Object::Cell(Ref(foreign))),
        Err(Fault::Foreign(foreign))
    );
    assert_eq!(s.collect(Ref(foreign)), Err(Fault::Foreign(foreign)));
    assert_eq!(s.heap.len(), 2);
    assert_eq!(s.collect(Unit)?, 1);
    assert_eq!(s.heap.get(current)?.kind(), "cell");
    Ok(())
}

#[test]
fn failed_entry_is_unregistered_and_unprotected_operands_are_detected() -> Result<()> {
    let mut s = Store::new(true);
    let id = s.alloc(Object::Cell(Unit))?;
    assert_eq!(s.alloc(Object::Cell(Ref(id))), Err(Fault::Stale(id)));
    assert_eq!(
        s.enter(typed("bad", vec![Ref(id)]), |_| panic!("entered")),
        Err(Fault::Stale(id))
    );
    assert!(s.roots.stack.is_empty());
    Ok(())
}

#[test]
fn deep_chains_do_not_recurse_or_move_live_payloads() -> Result<()> {
    let mut s = Store::new(false);
    let first = s.alloc(Object::Cell(Int(0)))?;
    let addr = std::ptr::from_ref(s.heap.get(first)?);
    let mut head = first;
    for _ in 0..50_000 {
        head = s.alloc(Object::Cell(Ref(head)))?;
    }
    assert_eq!(s.collect(Ref(head))?, 0);
    assert_eq!(addr, std::ptr::from_ref(s.heap.get(first)?));
    assert_eq!(s.collect(Unit)?, 50_001);
    Ok(())
}

#[test]
fn scalar_slots_preserve_unit_and_logical_root_numbers() -> Result<()> {
    use crate::roots::{
        slots::{Plan, Scalar, Slots, Split},
        Value::{self, Bool},
    };
    use std::mem::size_of;
    eprintln!(
        "slot bytes: Value={} scalar={} Split={} Slots={}",
        size_of::<Value>(),
        size_of::<Option<i64>>(),
        size_of::<Split>(),
        size_of::<Slots>()
    );
    let plan = Plan::new([Some(Scalar::Int), Some(Scalar::Bool), None].into_iter());
    let mut slots = Slots::new(3, plan.as_ref());
    assert_eq!(slots.tagged().len(), 1);
    assert_eq!(slots.read(0), Unit);
    for n in [i64::MIN, 0, i64::MAX] {
        slots.write(0, Int(n))?;
        assert_eq!(slots.read(0), Int(n));
    }
    slots.write(1, Bool(false))?;
    assert!(slots.write(1, Int(1)).is_err());
    assert_eq!(slots.read(1), Bool(false));
    slots.write(1, Unit)?;
    assert_eq!(slots.read(1), Unit);
    let mut s = Store::new(true);
    let cell = s.alloc(Object::Cell(Int(42)))?;
    assert!(slots.write(0, Ref(cell)).is_err());
    assert_eq!(slots.read(0), Int(i64::MAX));
    slots.write(2, Ref(cell))?;
    s.push(Scope {
        kind: Kind::Typed { closure: None },
        name: "probe",
        slots,
    })?;
    let path = s.heap.mark(&s.roots, Unit)?.path(cell).unwrap();
    assert!(path.starts_with("typed[0].probe[2]"), "{path}");
    s.roots.stack[0].slots.write(2, Unit)?;
    assert_eq!(s.collect(Unit)?, 1);
    s.leave(Ok(Unit))?;
    Ok(())
}

#[test]
fn specialized_big_int_roots_follow_register_writes() -> Result<()> {
    use crate::roots::{
        slots::{Plan, Scalar, Slots},
        Value::{Big, Bool},
    };
    use num_bigint::BigInt;
    let plan = Plan::new(
        [
            None,
            Some(Scalar::Int),
            Some(Scalar::Bool),
            Some(Scalar::Int),
        ]
        .into_iter(),
    );
    for layout in [Layout::Shared, Layout::Split] {
        let mut s = Store::with_layout(true, layout);
        s.push(Scope {
            kind: Kind::Typed { closure: None },
            name: "large",
            slots: Slots::new(4, plan.as_ref()),
        })?;
        let a = s.alloc(Object::Big(BigInt::from(1) << 128usize))?;
        s.roots.stack[0].slots.write(3, Big(a))?;
        let b = s.alloc(Object::Big(BigInt::from(1) << 256usize))?;
        let slots = &mut s.roots.stack[0].slots;
        slots.write(1, Big(b))?;
        assert!(slots.write(2, Big(a)).is_err());
        assert!(slots.write(3, Bool(false)).is_err());
        assert_eq!(slots.read(2), Unit);
        assert_eq!(slots.read(3), Big(a));
        assert_eq!(s.collect(Unit)?, 0);
        let marks = s.heap.mark(&s.roots, Unit)?;
        assert!(marks.path(a).unwrap().contains("large[3]"));
        assert!(marks.path(b).unwrap().contains("large[1]"));
        // Replacing a big value must remove the old root without disturbing
        // a second register referring to the same object.
        s.roots.stack[0].slots.write(3, Big(b))?;
        assert_eq!(s.collect(Unit)?, 1);
        assert_eq!(s.collect(Big(a)), Err(Fault::Stale(a)));
        s.roots.stack[0].slots.write(1, Int(i64::MIN))?;
        assert_eq!(s.collect(Unit)?, 0);
        s.roots.stack[0].slots.write(3, Unit)?;
        assert_eq!(s.collect(Unit)?, 1);
        assert_eq!(s.heap.len(), 0);
        assert_eq!(s.roots.stack[0].slots.read(3), Unit);
        s.leave(Ok(Unit))?;
    }
    Ok(())
}

#[test]
fn big_int_global_and_return_are_independent_roots() -> Result<()> {
    use crate::roots::Value::Big;
    use num_bigint::BigInt;
    let mut s = Store::new(true);
    let id = s.alloc(Object::Big(BigInt::from(1) << 200usize))?;
    s.roots.globals.insert("n", Big(id));
    assert_eq!(s.collect(Unit)?, 0);
    s.roots.globals.insert("n", Int(0));
    assert_eq!(s.collect(Big(id))?, 0);
    let mut other = Store::new(true);
    assert_eq!(other.collect(Big(id)), Err(Fault::Foreign(id)));
    assert_eq!(s.collect(Unit)?, 1);
    let replacement = s.alloc(Object::Big(BigInt::from(1) << 201usize))?;
    assert_eq!(s.collect(Big(id)), Err(Fault::Stale(id)));
    assert!(s.heap.get(replacement).is_ok());
    assert_eq!(s.collect(Unit)?, 1);
    Ok(())
}

#[test]
fn dropping_a_big_int_root_before_allocation_exposes_a_stale_operand() -> Result<()> {
    use crate::roots::Value::Big;
    use num_bigint::BigInt;
    let mut s = Store::new(true);
    for registered in [true, false] {
        let value = Big(s.alloc(Object::Big(BigInt::from(1) << 150usize))?);
        let args = if registered { vec![value] } else { vec![] };
        let result = s.enter(Scope::new(Kind::Native, "arguments", args), |s| {
            Ok(Ref(s.alloc(Object::List(vec![value]))?))
        });
        if registered {
            let list = result?;
            let path = s.heap.mark(&s.roots, list)?.path(value.id()).unwrap();
            assert!(
                path.starts_with("return") && path.contains("item[0]"),
                "{path}"
            );
            assert_eq!(s.collect(Unit)?, 2);
        } else {
            // The Rust local still contains the handle. The first poll
            // already collected the unregistered operand before insertion.
            assert_eq!(result, Err(Fault::Stale(value.id())));
        }
        assert_eq!(s.heap.len(), 0);
        assert!(s.roots.stack.is_empty());
    }
    Ok(())
}
