//! List contracts for the controlled bytecode subset. A path is diagnostic
//! data only. It must never become a second source of GC roots.
use super::heap::{Fault, Id, Object, Result};
use super::roots::Value::{self, Int, Ref, Text};
use super::{Store, Type};
use std::collections::HashMap;

struct List<'a> {
    target: Id,
    items: &'a [Value],
    contract: Option<&'a Type>,
}

fn list<'a>(s: &'a Store, value: Value, path: &str) -> Result<List<'a>> {
    let Ref(id) = value else {
        return Err(Fault::Boundary(format!("{path}: expected list")));
    };
    match s.heap.get(id)? {
        Object::List(items) => Ok(List {
            target: id,
            items,
            contract: None,
        }),
        Object::FixedList { items, ty } => Ok(List {
            target: id,
            items,
            contract: Some(ty),
        }),
        Object::View { target, ty } => {
            let Object::List(items) = s.heap.get(*target)? else {
                return Err(Fault::Guest("invalid view target"));
            };
            Ok(List {
                target: *target,
                items,
                contract: Some(ty),
            })
        }
        _ => Err(Fault::Boundary(format!("{path}: expected list"))),
    }
}

#[derive(Default)]
pub(super) struct Check(HashMap<Id, (Type, String)>);

fn name(ty: &Type) -> String {
    match ty {
        Type::List(element) => format!("List[{}]", name(element)),
        _ => format!("{ty:?}"),
    }
}

impl Check {
    pub fn require(&mut self, s: &Store, value: Value, ty: &Type, path: &str) -> Result<()> {
        match (ty, value) {
            (Type::Int, Int(_)) | (Type::String, Text(_)) | (Type::Unit, Value::Unit) => Ok(()),
            (Type::List(element), _) => {
                let list = list(s, value, path)?;
                if let Some((other, first)) = self.0.get(&list.target) {
                    if other != ty {
                        return Err(Fault::Boundary(format!(
                            "alias conflict: {first} {} vs {path} {}",
                            name(other),
                            name(ty)
                        )));
                    }
                }
                if let Some(actual) = list.contract {
                    if actual != ty {
                        return Err(Fault::Boundary(format!(
                            "{path}: requires {}, has {}",
                            name(ty),
                            name(actual)
                        )));
                    }
                }
                if self.0.contains_key(&list.target) {
                    return Ok(());
                }
                self.0.insert(list.target, (ty.clone(), path.to_owned()));
                for (i, &child) in list.items.iter().enumerate() {
                    self.require(s, child, element, &format!("{path}[{i}]"))?;
                }
                Ok(())
            }
            _ => Err(Fault::Boundary(format!(
                "{path}: expected {ty:?}, got {value:?}"
            ))),
        }
    }
}

// Caller roots value (or its parent) across allocation, and publishes the
// returned handle before the next poll. Never stack wrappers on a view.
pub(super) fn wrap(s: &mut Store, value: Value, ty: &Type) -> Result<Value> {
    if let (Type::List(_), Ref(target)) = (ty, value) {
        if matches!(s.heap.get(target)?, Object::List(_)) {
            return Ok(Ref(s.alloc(Object::View {
                target,
                ty: Box::new(ty.clone()),
            })?));
        }
    }
    Ok(value)
}

pub(super) fn protect(s: &mut Store, value: Value, ty: &Type, path: &str) -> Result<Value> {
    Check::default().require(s, value, ty, path)?;
    wrap(s, value, ty)
}

fn access(s: &Store, base: Value, index: Value) -> Result<(Id, usize, Option<Type>)> {
    let list = list(s, base, "index")?;
    let Int(i) = index else {
        return Err(Fault::Guest("expected Int index"));
    };
    let len = list.items.len() as i64;
    let i = if i < 0 { len + i } else { i };
    if !(0..len).contains(&i) {
        return Err(Fault::Guest("list index out of bounds"));
    }
    let element = match list.contract {
        Some(Type::List(ty)) => Some(ty.as_ref().clone()),
        None => None,
        _ => return Err(Fault::Guest("invalid list contract")),
    };
    Ok((list.target, i as usize, element))
}

pub(super) fn read(s: &mut Store, base: Value, index: Value) -> Result<Value> {
    let (_, i, element) = access(s, base, index)?;
    let value = list(s, base, "read")?.items[i];
    match element {
        Some(ty) => protect(s, value, &ty, &format!("read[{i}]")),
        None => Ok(value),
    }
}

pub(super) fn write(s: &mut Store, base: Value, index: Value, value: Value) -> Result<()> {
    let (id, i, element) = access(s, base, index)?;
    let value = match element {
        Some(ty) => protect(s, value, &ty, &format!("write[{i}]"))?,
        None => value,
    };
    // No collection between creating a child view and installing it.
    s.heap.set_list_item(id, i, value)
}
