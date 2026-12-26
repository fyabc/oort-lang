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
            .all(|s| s.scopes.is_empty() && s.paths == ["global.base/list"]));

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
        // Nine callbacks enter a second VM, leaving the outer roots intact.
        let exits: Vec<_> = nested
            .samples
            .iter()
            .filter(|s| s.point == "idle")
            .collect();
        assert_eq!(exits.iter().filter(|s| !s.scopes.is_empty()).count(), 9);
        assert_eq!(exits.iter().filter(|s| s.paths.is_empty()).count(), 9);
    });
}
