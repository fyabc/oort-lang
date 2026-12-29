//! Explicit experimental PyO3 entry point. The default B3 loader stays on Rc.
use super::*;
use crate::typed::embed::Signature;
use crate::typed::vm::Gc;
use crate::GcPolicy;
use std::num::NonZeroUsize;

/// Load a trusted Int/list bundle. Omit min_objects for stress collection.
#[pyfunction(signature = (data, *, min_objects=None))]
pub(super) fn _load_gc<'py>(
    py: Python<'py>,
    data: &[u8],
    min_objects: Option<usize>,
) -> PyResult<Bound<'py, PyDict>> {
    let policy = match min_objects {
        Some(n) => GcPolicy::Automatic {
            min_objects: NonZeroUsize::new(n).ok_or_else(|| {
                pyo3::exceptions::PyValueError::new_err("min_objects must be positive")
            })?,
        },
        None => GcPolicy::Stress,
    };
    let module = Module::load(data).map_err(|e| PyRuntimeError::new_err(e.message))?;
    for export in module.exports() {
        let sig = &export.signature;
        if !sig.result.is_gc_host_type() || !sig.params.iter().all(Type::is_gc_host_type) {
            return Err(PyTypeError::new_err(format!(
                "unsupported GC export '{}'",
                export.name
            )));
        }
    }
    let vm = TypedVm::embedded_gc(&module.0.code, policy, Some(print_line))
        .map_err(PyRuntimeError::new_err)?;
    functions(py, &module, Vec::new(), vm)
}

/// Return occupied slots, collection count and reclaimed objects for an idle instance.
#[pyfunction(signature = (function, *, collect=false))]
pub(super) fn _gc_stats(function: &CoreFunction, collect: bool) -> PyResult<(usize, usize, usize)> {
    let mut vm = function.borrow_vm()?;
    if collect {
        vm.collect_garbage().map_err(PyRuntimeError::new_err)?;
    }
    let stats = vm
        .gc_heap_stats()
        .ok_or_else(|| PyTypeError::new_err("expected a GC instance"))?;
    Ok((stats.objects, stats.collections, stats.reclaimed))
}

pub(super) fn call(
    py: Python<'_>,
    vm: &mut TypedVm,
    function: &CoreFunction,
    sig: &Signature,
    args: &Bound<'_, PyTuple>,
) -> PyResult<Py<PyAny>> {
    if args.len() != sig.params.len() {
        return Err(PyTypeError::new_err("wrong argument count"));
    }
    vm.transfer(
        function.index,
        &mut (),
        |gc, _| {
            args.iter()
                .zip(&sig.params)
                .map(|(obj, ty)| unpack(gc, &obj, ty))
                .collect()
        },
        |gc, result, _| pack(gc, function.boundary.objects.bind(py), result, &sig.result),
        PyRuntimeError::new_err,
    )
}

fn unpack(gc: &mut Gc, obj: &Bound<'_, PyAny>, ty: &Type) -> PyResult<V> {
    match (ty, obj.get_type().name()?.to_str()?) {
        (Type::Int, "OortInt") => Ok(V::Int(obj.getattr("value")?.extract()?)),
        (Type::List(element), "OortList") => {
            let base = gc.input_base();
            let mut children = Vec::new();
            let mut iter = obj.getattr("value")?.try_iter()?;
            loop {
                let item = iter.next();
                // The iterator can run another VM or raise. Stress the suspended
                // roots on resumption, before interpreting either outcome.
                gc.host_poll().map_err(PyRuntimeError::new_err)?;
                let Some(item) = item else { break };
                children.push(unpack(gc, &item?, element)?);
            }
            gc.finish_input_list(base, &children)
                .map_err(PyRuntimeError::new_err)
        }
        (_, name) => Err(PyTypeError::new_err(format!("expected {ty:?}, got {name}"))),
    }
}

fn pack(gc: &mut Gc, objects: &Bound<'_, PyModule>, value: &V, ty: &Type) -> PyResult<Py<PyAny>> {
    // Never hold a guest list borrow across a Python constructor.
    gc.host_poll().map_err(PyRuntimeError::new_err)?;
    let result = match (value, ty) {
        (V::Int(n), Type::Int) => objects.getattr("OortInt")?.call1((n,)),
        (V::GcList(id), Type::List(element)) => {
            let len = gc.output_len(*id).map_err(PyRuntimeError::new_err)?;
            let mut items = Vec::with_capacity(len);
            for i in 0..len {
                let child = gc.output_item(*id, i).map_err(PyRuntimeError::new_err)?;
                items.push(pack(gc, objects, &child, element)?);
            }
            objects.getattr("OortList")?.call1((items,))
        }
        _ => return Err(PyTypeError::new_err(format!("expected result {ty:?}"))),
    };
    gc.host_poll().map_err(PyRuntimeError::new_err)?;
    Ok(result?.unbind())
}
