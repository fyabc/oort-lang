//! Embed CPython so the real PyO3 adapter and the test-only audit share a process.
use super::{observe, Links, ACTIVE, T};
use crate::typed::embed::_oort_boundary;
use pyo3::prelude::*;

pub(crate) fn packing(value: &T) {
    ACTIVE.with_borrow_mut(|a| {
        if let Some(audit) = a {
            audit.walk("pack", Links::default());
            // Check the value about to be read without treating it as a root.
            let mut current = Links::default();
            current.typed("current", value);
            for (_, node) in current.0 {
                if !audit.live.contains(&node.key) {
                    audit
                        .report
                        .missing_inputs
                        .push(format!("pack/{}", node.kind));
                }
            }
        }
    });
}

#[pyfunction]
fn checkpoint() {
    ACTIVE.with_borrow_mut(|a| {
        if let Some(audit) = a {
            audit.walk("python callback", Links::default());
        }
    });
}

#[test]
#[ignore = "run uv run --frozen python scripts/check_python_roots.py"]
fn real_python() {
    Python::initialize();
    Python::attach(|py| {
        let extension = pyo3::wrap_pymodule!(_oort_boundary)(py);
        let checkpoint = wrap_pyfunction!(checkpoint, py).unwrap();
        let exercise = py
            .import("check_python_roots")
            .unwrap()
            .getattr("exercise")
            .unwrap();
        let run = |nested: bool| {
            if let Err(err) = exercise.call1((&extension, &checkpoint, nested)) {
                err.print(py);
                panic!("Python boundary exercise failed");
            }
        };

        let (_, report) = observe(None, || run(false));
        report.describe("python", None);
        report.check("python");
        for site in [
            "python.list",
            "python.tuple",
            "python.set",
            "python.dict",
            "python.adt",
        ] {
            assert!(report.allocations.contains_key(site), "missing {site}");
        }
        let callbacks: Vec<_> = report
            .samples
            .iter()
            .filter(|s| s.point == "python callback")
            .collect();
        for path in ["copy_in[", "host[", "python.result["] {
            assert!(
                callbacks.iter().any(|s| s
                    .paths
                    .iter()
                    .any(|p| p.starts_with(path) && p.contains("/list"))),
                "missing {path}"
            );
        }
        let idle: Vec<_> = report
            .samples
            .iter()
            .filter(|s| s.point == "idle")
            .collect();
        // make, then four attempts at echo (three failures) each followed by ping.
        assert_eq!(idle.len(), 9);
        assert!(idle
            .iter()
            .all(|s| s.scopes.is_empty() && s.paths == ["instance[0].global.base/list"]));

        let (_, inputs) = observe(Some("copy_in"), || run(false));
        inputs.describe("python", Some("copy_in"));
        assert!(inputs
            .missing_inputs
            .iter()
            .any(|s| s.starts_with("python.")));
        assert!(inputs.unpublished.contains(&"python.list"));
        let (_, output) = observe(Some("python.result"), || run(false));
        output.describe("python", Some("python.result"));
        assert!(output.missing_inputs.iter().any(|s| s == "pack/list"));

        let (_, nested) = observe(None, || run(true));
        nested.describe("python nested", None);
        nested.check("python nested");
        for outer in ["copy_in", "host", "python.result"] {
            assert!(
                nested.samples.iter().any(|s| {
                    s.point == "typed.list"
                        && s.scopes.first().is_some_and(|name| name == outer)
                        && s.scopes.iter().skip(1).any(|name| name == "host")
                        && s.paths
                            .iter()
                            .any(|p| p.starts_with(outer) && p.contains("/list"))
                }),
                "missing suspended {outer} during nested allocation"
            );
        }
        check_instances(&nested);

        // Drop only the suspended table at nested allocation polls. The two
        // lists must disappear and reappear even when copy_in is active.
        let (_, missing) = observe(Some("outer globals"), || run(true));
        missing.describe("python nested", Some("outer globals"));
        // Five replacements allocate two lists each, four edits allocate one.
        assert_eq!(missing.gaps.len(), 2 * INNER_LISTS);
        for path in [
            "instance[0].global.base/list",
            "instance[0].global.base/list.R0/list",
        ] {
            assert_eq!(
                missing.gaps.iter().filter(|g| g.ends_with(path)).count(),
                INNER_LISTS
            );
        }
        assert!(missing.missing_inputs.is_empty() && missing.unpublished.is_empty());
    });
}

const INNER_LISTS: usize = 5 * 2 + 4;

fn check_instances(report: &super::Report) {
    let callbacks: Vec<_> = report
        .samples
        .iter()
        .filter(|s| s.point == "python callback")
        .collect();
    assert_eq!(callbacks.len(), 2 * 9 + 3);
    let [(0, outer), (1, inner)] = callbacks[0].globals[..] else {
        panic!("expected distinct global tables")
    };
    assert_ne!(outer, inner);
    let mut previous = inner;
    let (updates, release) = callbacks.split_at(18);
    for (i, [before, after]) in updates.as_chunks::<2>().0.iter().enumerate() {
        assert_eq!(before.globals, [(0, outer), (1, previous)]);
        let [(0, first), (1, next)] = after.globals[..] else {
            panic!("lost a table after callback {i}")
        };
        assert_eq!(first, outer);
        assert_ne!(first, next);
        assert_eq!(next != previous, i % 2 == 0, "replacement at callback {i}");
        previous = next;
    }
    let exits: Vec<_> = report
        .samples
        .iter()
        .filter(|s| s.point == "idle")
        .collect();
    assert_eq!(exits.iter().filter(|s| !s.scopes.is_empty()).count(), 9);
    assert_eq!(exits.iter().filter(|s| s.scopes.is_empty()).count(), 9);
    for sample in exits.iter().filter(|s| s.scopes.is_empty()) {
        assert_eq!(sample.paths.len(), 4);
        for id in [0, 1] {
            let path = format!("instance[{id}].global.base/list.R0/list");
            assert!(sample.paths.contains(&path), "{:?}", sample.paths);
        }
    }
    let allocations: Vec<_> = report
        .samples
        .iter()
        .filter(|s| s.point == "typed.list" && s.scopes.iter().skip(1).any(|scope| scope == "host"))
        .collect();
    assert_eq!(allocations.len(), INNER_LISTS);
    for s in allocations {
        assert_eq!(s.globals.len(), 2);
        assert_eq!(s.globals[0], (0, outer));
        assert_eq!(s.globals[1].0, 1);
        assert_ne!(s.globals[1].1, outer);
    }
    assert_eq!(release[0].globals, [(0, outer), (1, previous)]);
    assert_eq!(release[1].globals, [(0, outer)]);
    assert_eq!(release[1].paths.len(), 2);
    assert!(release[2].globals.is_empty() && release[2].paths.is_empty());
}

#[cfg(feature = "typed-gc")]
#[test]
#[ignore = "run uv run --frozen python scripts/check_python_roots.py"]
fn real_python_gc() {
    Python::initialize();
    Python::attach(|py| {
        let extension = pyo3::wrap_pymodule!(_oort_boundary)(py);
        let exercise = py
            .import("check_python_roots")
            .unwrap()
            .getattr("exercise_gc")
            .unwrap();
        if let Err(err) = exercise.call1((&extension,)) {
            err.print(py);
            panic!("Python managed boundary exercise failed");
        }
    });
}
