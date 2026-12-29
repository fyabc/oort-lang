//! Private object -> core adapter. The Python stub owns B1 guards and blame.
//! Copy directly between boxed Oort objects and VM values, preserving nominal
//! ADTs and collection keys (including the Bool/Int distinction).
use super::{Module, Type, TypedValue as V, TypedVm};
#[cfg(test)]
use crate::root_audit;
use crate::typed::value::TypedAdt;
use pyo3::exceptions::{PyRuntimeError, PyTypeError};
use pyo3::prelude::*;
use pyo3::types::{PyDict, PySet, PyTuple};
use std::{cell::RefCell, rc::Rc};

#[cfg(feature = "typed-gc")]
mod managed;

struct Nominal {
    name: String,
    ty: Type,
    class: Py<PyAny>,
    variants: Vec<(String, u8)>,
}

struct Boundary {
    vm: RefCell<TypedVm>,
    objects: Py<PyModule>,
    types: Vec<Nominal>,
}

// The per-VM guard keeps the container stable. Copy one item at a time and
// release its borrow before recursive packing can call back into Python.
fn pack_items<T: Clone>(items: &RefCell<Vec<T>>) -> impl Iterator<Item = T> + '_ {
    let len = items.borrow().len();
    (0..len).map(move |i| items.borrow()[i].clone())
}

impl Boundary {
    fn unpack(&self, obj: &Bound<'_, PyAny>) -> PyResult<V> {
        let children = |seq: Bound<'_, PyAny>| -> PyResult<Vec<V>> {
            seq.try_iter()?.map(|x| self.unpack(&x?)).collect()
        };
        let value = match obj.get_type().name()?.to_str()? {
            "OortNull" => V::Unit,
            "OortBool" => V::Bool(obj.getattr("value")?.extract()?),
            "OortInt" => V::Int(obj.getattr("value")?.extract()?),
            "OortFloat" => V::Float(obj.getattr("value")?.extract()?),
            "OortString" => V::Str(obj.getattr("value")?.extract::<String>()?.into()),
            "OortList" => {
                let items = children(obj.getattr("value")?)?;
                guest_alloc!("python.list", V::List(Rc::new(RefCell::new(items))))
            }
            "OortTuple" => {
                let items = children(obj.getattr("value")?)?;
                guest_alloc!("python.tuple", V::Tuple(items.into()))
            }
            "OortSet" => {
                let items = children(obj.getattr("value")?)?;
                guest_alloc!("python.set", V::Set(Rc::new(RefCell::new(items))))
            }
            "OortDict" => {
                let dict = obj.getattr("value")?;
                // Python attribute access during unpack may mutate the source.
                let entries: Vec<_> = dict.cast::<PyDict>()?.iter().collect();
                let items = entries
                    .into_iter()
                    .map(|(k, v)| Ok((self.unpack(&k)?, self.unpack(&v)?)))
                    .collect::<PyResult<Vec<_>>>()?;
                guest_alloc!("python.dict", V::Dict(Rc::new(RefCell::new(items))))
            }
            "OortADT" => {
                let name: String = obj.getattr("type")?.getattr("name")?.extract()?;
                let nominal = self
                    .types
                    .iter()
                    .find(|t| t.name == name)
                    .ok_or_else(|| PyTypeError::new_err(format!("unknown ADT {name}")))?;
                let variant: String = obj.getattr("variant")?.extract()?;
                let payload = children(obj.getattr("values")?)?;
                let index = nominal
                    .variants
                    .iter()
                    .position(|(n, arity)| n == &variant && *arity as usize == payload.len())
                    .ok_or_else(|| PyTypeError::new_err("invalid ADT constructor or arity"))?;
                guest_alloc!(
                    "python.adt",
                    V::Adt(Rc::new(TypedAdt {
                        type_: nominal.ty.clone(),
                        variant: index as u16,
                        variant_name: variant.into(),
                        payload: payload.into_boxed_slice(),
                    }))
                )
            }
            other => {
                return Err(PyTypeError::new_err(format!(
                    "unsupported boundary value {other}"
                )))
            }
        };
        #[cfg(test)]
        root_audit::copied(&value);
        Ok(value)
    }

    fn pack(&self, py: Python<'_>, value: &V) -> PyResult<Py<PyAny>> {
        #[cfg(test)]
        root_audit::packing(value);
        let objects = self.objects.bind(py);
        let children = |items: &[V]| -> PyResult<Vec<Py<PyAny>>> {
            items.iter().map(|v| self.pack(py, v)).collect()
        };
        let result = match value {
            V::Unit => objects
                .getattr("OortNull")?
                .call_method0("get_null_value")?,
            V::Bool(b) => objects
                .getattr("OortBool")?
                .call_method1("get_bool_value", (*b,))?,
            V::Int(n) => objects.getattr("OortInt")?.call1((n,))?,
            V::Float(x) => objects.getattr("OortFloat")?.call1((*x,))?,
            V::Str(s) => objects.getattr("OortString")?.call1((s.as_ref(),))?,
            V::List(xs) => {
                let items = pack_items(xs)
                    .map(|v| self.pack(py, &v))
                    .collect::<PyResult<Vec<_>>>()?;
                objects.getattr("OortList")?.call1((items,))?
            }
            V::Tuple(xs) => objects
                .getattr("OortTuple")?
                .call1((PyTuple::new(py, children(xs)?)?,))?,
            V::Set(xs) => {
                let out = PySet::empty(py)?;
                for x in pack_items(xs) {
                    out.add(self.pack(py, &x)?)?;
                }
                objects.getattr("OortSet")?.call1((out,))?
            }
            V::Dict(xs) => {
                let out = PyDict::new(py);
                for (k, v) in pack_items(xs) {
                    out.set_item(self.pack(py, &k)?, self.pack(py, &v)?)?;
                }
                objects.getattr("OortDict")?.call1((out,))?
            }
            V::Adt(x) => {
                let nominal = self
                    .types
                    .iter()
                    .find(|t| t.ty == x.type_)
                    .ok_or_else(|| PyTypeError::new_err("unknown result ADT"))?;
                objects.getattr("OortADT")?.call1((
                    &nominal.class,
                    x.variant_name.as_ref(),
                    children(&x.payload)?,
                ))?
            }
            _ => return Err(PyTypeError::new_err("unsupported core return value")),
        };
        Ok(result.unbind())
    }
}

#[pyclass(unsendable)]
struct CoreFunction {
    boundary: Rc<Boundary>,
    index: usize,
    #[cfg(feature = "typed-gc")]
    gc_signature: Option<super::Signature>,
}

#[pymethods]
impl CoreFunction {
    fn __call__(&self, py: Python<'_>, args: &Bound<'_, PyTuple>) -> PyResult<Py<PyAny>> {
        // One guard per instance, including Python iterators and constructors.
        let mut vm = self.borrow_vm()?;
        #[cfg(feature = "typed-gc")]
        if let Some(signature) = &self.gc_signature {
            return managed::call(py, &mut vm, self, signature, args);
        }
        let result = self.call_guarded(py, args, &mut vm);
        #[cfg(test)]
        vm.copy_exit();
        result
    }
}

impl CoreFunction {
    fn borrow_vm(&self) -> PyResult<std::cell::RefMut<'_, TypedVm>> {
        self.boundary
            .vm
            .try_borrow_mut()
            .map_err(|_| PyRuntimeError::new_err("reentrant core call"))
    }

    fn call_guarded(
        &self,
        py: Python<'_>,
        args: &Bound<'_, PyTuple>,
        vm: &mut TypedVm,
    ) -> PyResult<Py<PyAny>> {
        #[cfg(test)]
        let inputs = vm.copy_scope();
        let values = args
            .iter()
            .map(|x| self.boundary.unpack(&x))
            .collect::<PyResult<Vec<_>>>()?;
        #[cfg(test)]
        drop(inputs);
        let result = vm
            .invoke(self.index, &values, &mut ())
            .map_err(PyRuntimeError::new_err)?;
        #[cfg(test)]
        let _output = root_audit::register("python.result", |out| out.typed("result", &result));
        self.boundary.pack(py, &result)
    }
}

fn print_line(line: &str) -> Result<(), String> {
    Python::attach(|py| {
        py.import("builtins")?.getattr("print")?.call1((line,))?;
        Ok::<_, PyErr>(())
    })
    .map_err(|e| e.to_string())
}

// Type names come from the frontend's adt_runtime_name. Link them to the
// corresponding v8 proto type slots rather than parsing a display string.
#[pyfunction]
fn load<'py>(
    py: Python<'py>,
    data: &[u8],
    names: Vec<(usize, usize, Py<PyAny>)>,
) -> PyResult<Bound<'py, PyDict>> {
    let module = Module::load(data).map_err(|e| PyRuntimeError::new_err(e.message))?;
    let code = &module.0.code;
    let mut types = Vec::new();
    for (proto, slot, class) in names {
        let Some(ty @ Type::Adt(id, _)) = code
            .functions
            .iter()
            .chain([&code.main])
            .nth(proto)
            .and_then(|p| p.types.get(slot))
        else {
            return Err(PyTypeError::new_err("invalid ADT type slot"));
        };
        types.push(Nominal {
            name: class.bind(py).getattr("name")?.extract()?,
            ty: ty.clone(),
            class,
            variants: code.adt_decls[*id as usize].constructors.clone(),
        });
    }
    let vm = TypedVm::with_print(code, print_line).map_err(PyRuntimeError::new_err)?;
    functions(py, &module, types, vm)
}

fn functions<'py>(
    py: Python<'py>,
    module: &Module,
    types: Vec<Nominal>,
    vm: TypedVm,
) -> PyResult<Bound<'py, PyDict>> {
    #[cfg(feature = "typed-gc")]
    let managed = vm.uses_gc();
    let boundary = Rc::new(Boundary {
        objects: py.import("oort_lang.runtime.objects")?.unbind(),
        types,
        vm: RefCell::new(vm),
    });
    let exports = PyDict::new(py);
    for export in module.exports() {
        let f = CoreFunction {
            boundary: boundary.clone(),
            index: export.index,
            #[cfg(feature = "typed-gc")]
            gc_signature: managed.then(|| export.signature.clone()),
        };
        exports.set_item(&export.name, Py::new(py, f)?)?;
    }
    Ok(exports)
}

#[pymodule]
pub(crate) fn _oort_boundary(m: &Bound<'_, PyModule>) -> PyResult<()> {
    #[cfg(feature = "typed-gc")]
    {
        m.add_function(wrap_pyfunction!(managed::_load_gc, m)?)?;
        m.add_function(wrap_pyfunction!(managed::_gc_stats, m)?)?;
    }
    m.add_function(wrap_pyfunction!(load, m)?)
}
