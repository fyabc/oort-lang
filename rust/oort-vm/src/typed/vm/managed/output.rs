//! Convert a typed result into the same owned display values as the Rc VM.
//! Only read the heap here. Do not allocate guest objects, poll or call a host.
use super::*;

// Both this copy and the existing CLI formatter recurse. Bound the depth
// before building a value that would overflow the formatter's stack.
const MAX_DEPTH: usize = 128;

#[derive(Clone, Copy, PartialEq)]
enum Purpose {
    Display,
    Main,
}

impl Gc {
    pub(in crate::typed::vm) fn display(
        &self,
        value: &T,
        decls: &[TypedAdtDecl],
    ) -> TResult<String> {
        self.project(value, decls, Purpose::Display, &mut Vec::new())
            .map(|v| crate::vm::display(&v))
    }

    pub(in crate::typed::vm) fn main_result(
        &self,
        value: &T,
        decls: &[TypedAdtDecl],
    ) -> TResult<Value> {
        self.project(value, decls, Purpose::Main, &mut Vec::new())
    }

    fn project(
        &self,
        value: &T,
        decls: &[TypedAdtDecl],
        purpose: Purpose,
        path: &mut Vec<Id>,
    ) -> TResult<Value> {
        let id = match value {
            T::GcList(id) | T::GcAdt(id) | T::GcCell(id) => *id,
            T::GcObject(id) => {
                let obj = self.instance(*id)?;
                return Ok(Value::Str(format!("<{} object>", obj.name).into()));
            }
            T::GcBound(_, id) => {
                self.instance(*id)?;
                return Ok(Value::Str("<function>".into()));
            }
            T::GcIterator(_) | T::GcClosure(_) | T::Function(_) | T::Native(_)
                if purpose == Purpose::Display =>
            {
                return Ok(Value::Str(display_typed(value).into()))
            }
            _ => return to_value(value.clone()),
        };

        // Only ancestors indicate a cycle. Siblings may refer to the same row.
        if path.contains(&id) {
            return Err("cannot display a cyclic typed value".into());
        }
        if path.len() >= MAX_DEPTH {
            return Err("typed GC display nesting limit exceeded".into());
        }
        path.push(id);
        let mut children = |fields: &[V]| -> TResult<Vec<Value>> {
            fields
                .iter()
                .map(|&v| self.project(&self.decode(v)?, decls, purpose, path))
                .collect()
        };
        let result = match value {
            T::GcList(_) => Value::List(Rc::new(RefCell::new(children(self.items(id)?)?))),
            T::GcAdt(_) => {
                let (ty, tag, fields) = self.adt(id)?;
                let TypedType::Adt(decl, _) = ty else {
                    return Err("expected typed ADT declaration".into());
                };
                let (name, arity) = decls
                    .get(*decl as usize)
                    .and_then(|d| d.constructors.get(tag as usize))
                    .ok_or("invalid typed ADT constructor")?;
                if fields.len() != *arity as usize {
                    return Err("invalid typed ADT payload length".into());
                }
                Value::Adt(Rc::from(name.as_str()), children(fields)?)
            }
            T::GcCell(_) => self.project(&self.read(id)?, decls, purpose, path)?,
            _ => unreachable!(),
        };
        path.pop();
        Ok(result)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn result_owns_its_payload_after_collection() -> TResult<()> {
        let mut gc = Gc::new(Store::new(false));
        let decls = [TypedAdtDecl {
            origin: "test".into(),
            name: "Shape".into(),
            constructors: vec![("Empty".into(), 0), ("Circle".into(), 1)],
        }];
        let ty = TypedType::Adt(0, vec![]);
        let circle = gc.new_adt(ty.clone(), 1, &[T::Int(1.into())])?;
        let result = gc.main_result(&circle, &decls)?;
        assert!(gc.display(&circle, &[]).is_err());
        let invalid = gc.new_adt(ty, 0, &[T::Unit])?;
        assert!(gc.display(&invalid, &decls).is_err());
        gc.store.collect(V::Unit).map_err(fault)?;
        assert!(gc.display(&circle, &decls).is_err());
        assert_eq!(crate::vm::display(&result), "Circle(1)");
        Ok(())
    }

    #[test]
    fn limit_applies_to_depth_not_width() -> TResult<()> {
        let mut gc = Gc::new(Store::new(false));
        let mut value = gc.list(&vec![T::Unit; MAX_DEPTH + 1])?;
        for _ in 1..MAX_DEPTH {
            value = gc.list(&[value])?;
        }
        assert!(gc.display(&value, &[])?.starts_with("[["));
        let deeper = gc.list(&[value])?;
        assert_eq!(
            gc.display(&deeper, &[]).unwrap_err(),
            "typed GC display nesting limit exceeded"
        );
        Ok(())
    }
}
