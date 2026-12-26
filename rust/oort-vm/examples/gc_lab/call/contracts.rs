//! List contracts for the controlled bytecode subset. A path is diagnostic
//! data only. It must never become a second source of GC roots.
use super::super::value::{slice_range, TypedValue};
use super::super::TypedAdtDecl;
use super::heap::{Fault, Id, Object, Result};
use super::integers;
use super::roots::Value::{self, Int, Ref, Text};
use super::{Kind, Scope, Store, Type};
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
pub(super) struct Check<'a> {
    aliases: HashMap<Id, (Type, String)>,
    decls: &'a [TypedAdtDecl],
}

fn name(ty: &Type) -> String {
    match ty {
        Type::List(element) => format!("List[{}]", name(element)),
        _ => format!("{ty:?}"),
    }
}

impl<'a> Check<'a> {
    pub fn for_call(decls: &'a [TypedAdtDecl]) -> Self {
        Self {
            decls,
            ..Self::default()
        }
    }

    fn describe(&self, ty: &Type) -> String {
        if let Type::Adt(id, args) = ty {
            if let Some(decl) = self.decls.get(*id as usize) {
                let args = args.iter().map(name).collect::<Vec<_>>().join(", ");
                return format!("{}.{}[{args}]", decl.origin, decl.name);
            }
        }
        name(ty)
    }

    pub fn require(&mut self, s: &Store, value: Value, ty: &Type, path: &str) -> Result<()> {
        match (ty, value) {
            (Type::Int, Int(_))
            | (Type::Bool, Value::Bool(_))
            | (Type::String, Text(_))
            | (Type::Unit, Value::Unit) => Ok(()),
            (Type::Int, Value::Big(_)) => integers::load(s, value).map(|_| ()),
            (Type::Adt(_, args), Ref(id)) => {
                let Object::Adt {
                    ty: actual,
                    tag,
                    payload,
                } = s.heap.get(id)?
                else {
                    return Err(Fault::Boundary(format!(
                        "{path}: expected {}",
                        self.describe(ty)
                    )));
                };
                if actual.as_ref() != ty {
                    return Err(Fault::Boundary(format!(
                        "{path}: expected {}, got {}",
                        self.describe(ty),
                        self.describe(actual)
                    )));
                }
                // Reuse this call's alias map for the payload and all later arguments.
                match (*tag, payload.as_slice(), args.as_slice()) {
                    (0, [], [_]) => Ok(()),
                    (1, [child], [inner]) => {
                        self.require(s, *child, inner, &format!("{path}.Packed[0]"))
                    }
                    _ => Err(Fault::Guest("invalid Packet payload")),
                }
            }
            (Type::List(element), _) => {
                let list = list(s, value, path)?;
                if let Some((other, first)) = self.aliases.get(&list.target) {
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
                if self.aliases.contains_key(&list.target) {
                    return Ok(());
                }
                self.aliases
                    .insert(list.target, (ty.clone(), path.to_owned()));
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

fn element(list: &List<'_>) -> Result<Option<Type>> {
    match list.contract {
        Some(Type::List(ty)) => Ok(Some(ty.as_ref().clone())),
        None => Ok(None),
        _ => Err(Fault::Guest("invalid list contract")),
    }
}

fn access(s: &Store, base: Value, index: Value) -> Result<(Id, usize, Option<Type>)> {
    let list = list(s, base, "index")?;
    if let Value::Big(_) = index {
        integers::load(s, index)?;
        return Err(Fault::Guest("integer index is too large"));
    }
    let Int(i) = index else {
        return Err(Fault::Guest("expected Int index"));
    };
    let len = list.items.len() as i64;
    let i = if i < 0 { len + i } else { i };
    if !(0..len).contains(&i) {
        return Err(Fault::Guest("list index out of bounds"));
    }
    Ok((list.target, i as usize, element(&list)?))
}

pub(super) fn bounds(
    s: &Store,
    flags: usize,
    mut get: impl FnMut(usize) -> Value,
) -> Result<[Option<i64>; 3]> {
    let mut parts = [None; 3];
    if flags > 7 {
        return Err(Fault::Guest("invalid slice flags"));
    }
    for (i, part) in parts.iter_mut().enumerate() {
        if flags & (1 << i) != 0 {
            *part = Some(integers::slice_bound(s, get(i))?);
        }
    }
    Ok(parts)
}

fn slice_index(s: &Store, index: Value) -> Result<Option<[Option<i64>; 3]>> {
    if let Ref(id) = index {
        if let Object::Slice(parts) = s.heap.get(id)? {
            return Ok(Some(*parts));
        }
    }
    Ok(None)
}

pub(super) fn read(s: &mut Store, base: Value, index: Value) -> Result<Value> {
    if let Some(parts) = slice_index(s, index)? {
        return slice(s, base, parts, None, None);
    }
    let (_, i, element) = access(s, base, index)?;
    let value = list(s, base, "read")?.items[i];
    match element {
        Some(ty) => protect(s, value, &ty, &format!("read[{i}]")),
        None => Ok(value),
    }
}

impl Check<'_> {
    // Seed the destination identity without reading the values being replaced.
    // Otherwise an empty list could pass as its own child under another type.
    fn for_write(target: Id, element: Option<&Type>) -> Self {
        let mut check = Self::default();
        if let Some(ty @ Type::List(_)) = element {
            check
                .aliases
                .insert(target, (Type::List(Box::new(ty.clone())), "target".into()));
        }
        check
    }

    fn prepare(
        &mut self,
        s: &mut Store,
        element: Option<&Type>,
        value: Value,
        i: usize,
    ) -> Result<Value> {
        let Some(ty) = element else {
            return Ok(value);
        };
        self.require(s, value, ty, &format!("write[{i}]"))?;
        wrap(s, value, ty)
    }
}

pub(super) fn write(s: &mut Store, base: Value, index: Value, value: Value) -> Result<()> {
    if let Some(parts) = slice_index(s, index)? {
        return slice(s, base, parts, Some(value), None).map(|_| ());
    }
    let (id, i, element) = access(s, base, index)?;
    let value = Check::for_write(id, element.as_ref()).prepare(s, element.as_ref(), value, i)?;
    // No collection between creating a child view and installing it.
    s.heap.set_list_item(id, i, value)
}

pub(super) fn slice(
    s: &mut Store,
    base: Value,
    parts: [Option<i64>; 3],
    replacement: Option<Value>,
    result_type: Option<&Type>,
) -> Result<Value> {
    let dest = list(s, base, "slice")?;
    let target = dest.target;
    let ty = element(&dest)?;
    let [start, stop, step] = parts.map(|part| part.map(|n| TypedValue::Int(n.into())));
    let range = slice_range(
        dest.items.len(),
        start.as_ref(),
        stop.as_ref(),
        step.as_ref(),
    )
    .map_err(Fault::Boundary)?;
    if result_type.is_some() && result_type != dest.contract {
        return Err(Fault::Guest("unexpected slice result type"));
    }

    // Guest registers hold both operands. Native slots trace the shallow
    // snapshot, including newly created child views, through every poll.
    s.enter(Scope::new(Kind::Native, "slice", vec![]), |s| {
        if let Some(source) = replacement {
            let len = list(s, source, "replacement")?.items.len();
            let mut check = Check::for_write(target, ty.as_ref());
            for i in 0..len {
                let value = read(s, source, Int(i as i64))?;
                s.slots().push(value);
                s.slots()[i] = check.prepare(s, ty.as_ref(), value, i)?;
            }
            // No writes until both contracts and the extended length pass.
            let mut items = list(s, base, "slice")?.items.to_vec();
            range
                .assign(&mut items, std::mem::take(s.slots()))
                .map_err(Fault::Boundary)?;
            let updated = match s.heap.get(target)? {
                Object::List(_) => Object::List(items),
                Object::FixedList { ty, .. } => Object::FixedList {
                    items,
                    ty: ty.clone(),
                },
                _ => return Err(Fault::Guest("invalid slice target")),
            };
            s.heap.replace(target, updated)?;
            Ok(Value::Unit)
        } else {
            for i in range.indices() {
                let value = read(s, base, Int(i as i64))?;
                s.slots().push(value);
            }
            let items = s.slots().clone();
            let result = match result_type {
                Some(ty) => Object::FixedList {
                    items,
                    ty: Box::new(ty.clone()),
                },
                None => Object::List(items),
            };
            Ok(Ref(s.alloc(result)?))
        }
    })
}

pub(super) fn open_iter(s: &mut Store, base: Value) -> Result<Value> {
    let source = list(s, base, "iterate")?;
    let iter = Object::Iterator {
        items: source.items.to_vec(),
        index: 0,
        element: element(&source)?.map(Box::new),
    };
    Ok(Ref(s.alloc(iter)?))
}

pub(super) fn iter_next(s: &mut Store, iter: Value) -> Result<(Value, bool)> {
    let Ref(id) = iter else {
        return Err(Fault::Guest("iterator expected"));
    };
    let Object::Iterator {
        items,
        index,
        element,
    } = s.heap.get(id)?
    else {
        return Err(Fault::Guest("iterator expected"));
    };
    let Some(&value) = items.get(*index) else {
        return Ok((Value::Unit, false));
    };
    // An alias can change the contents of a mutable child after OPEN_ITER.
    let value = match element.clone() {
        Some(ty) => protect(s, value, &ty, &format!("iterate[{index}]"))?,
        None => value,
    };
    s.heap.advance_iterator(id)?;
    Ok((value, true))
}
