//! Private object -> core adapter. The Python stub owns B1 guards and blame.
//! Copy directly between boxed Oort objects and VM values, preserving nominal
//! ADTs and collection keys (including the Bool/Int distinction).
use super::{Module, Type, TypedValue as V, TypedVm};
use crate::typed::value::TypedAdt;
use pyo3::exceptions::{PyRuntimeError, PyTypeError};
use pyo3::prelude::*;
use pyo3::types::{PyDict, PySet, PyTuple};
use std::{cell::RefCell, rc::Rc};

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

impl Boundary {
    fn unpack(&self, obj: &Bound<'_, PyAny>) -> PyResult<V> {
        let children = |seq: Bound<'_, PyAny>| -> PyResult<Vec<V>> {
            seq.try_iter()?.map(|x| self.unpack(&x?)).collect()
        };
        Ok(match obj.get_type().name()?.to_str()? {
            "OortNull" => V::Unit,
            "OortBool" => V::Bool(obj.getattr("value")?.extract()?),
            "OortInt" => V::Int(obj.getattr("value")?.extract()?),
            "OortFloat" => V::Float(obj.getattr("value")?.extract()?),
            "OortString" => V::Str(obj.getattr("value")?.extract::<String>()?.into()),
            "OortList" => V::List(Rc::new(RefCell::new(children(obj.getattr("value")?)?))),
            "OortTuple" => V::Tuple(children(obj.getattr("value")?)?.into()),
            "OortSet" => V::Set(Rc::new(RefCell::new(children(obj.getattr("value")?)?))),
            "OortDict" => {
                let dict = obj.getattr("value")?;
                let items = dict
                    .cast::<PyDict>()?
                    .iter()
                    .map(|(k, v)| Ok((self.unpack(&k)?, self.unpack(&v)?)))
                    .collect::<PyResult<Vec<_>>>()?;
                V::Dict(Rc::new(RefCell::new(items)))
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
                V::Adt(Rc::new(TypedAdt {
                    type_: nominal.ty.clone(),
                    variant: index as u16,
                    variant_name: variant.into(),
                    payload: payload.into_boxed_slice(),
                }))
            }
            other => {
                return Err(PyTypeError::new_err(format!(
                    "unsupported boundary value {other}"
                )))
            }
        })
    }

    fn pack(&self, py: Python<'_>, value: &V) -> PyResult<Py<PyAny>> {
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
            V::List(xs) => objects
                .getattr("OortList")?
                .call1((children(&xs.borrow())?,))?,
            V::Tuple(xs) => objects
                .getattr("OortTuple")?
                .call1((PyTuple::new(py, children(xs)?)?,))?,
            V::Set(xs) => {
                let out = PySet::empty(py)?;
                for x in xs.borrow().iter() {
                    out.add(self.pack(py, x)?)?;
                }
                objects.getattr("OortSet")?.call1((out,))?
            }
            V::Dict(xs) => {
                let out = PyDict::new(py);
                for (k, v) in xs.borrow().iter() {
                    out.set_item(self.pack(py, k)?, self.pack(py, v)?)?;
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
}

#[pymethods]
impl CoreFunction {
    fn __call__(&self, py: Python<'_>, args: &Bound<'_, PyTuple>) -> PyResult<Py<PyAny>> {
        let values = args
            .iter()
            .map(|x| self.boundary.unpack(&x))
            .collect::<PyResult<Vec<_>>>()?;
        let result = self
            .boundary
            .vm
            .try_borrow_mut()
            .map_err(|_| PyRuntimeError::new_err("reentrant core call"))?
            .invoke(self.index, &values, &mut ())
            .map_err(PyRuntimeError::new_err)?;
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
    let boundary = Rc::new(Boundary {
        objects: py.import("oort_lang.runtime.objects")?.unbind(),
        types,
        vm: RefCell::new(TypedVm::with_print(code, print_line).map_err(PyRuntimeError::new_err)?),
    });
    let exports = PyDict::new(py);
    for export in module.exports() {
        let f = CoreFunction {
            boundary: boundary.clone(),
            index: export.index,
        };
        exports.set_item(&export.name, Py::new(py, f)?)?;
    }
    Ok(exports)
}

#[pymodule]
fn _oort_boundary(m: &Bound<'_, PyModule>) -> PyResult<()> {
    m.add_function(wrap_pyfunction!(load, m)?)
}
