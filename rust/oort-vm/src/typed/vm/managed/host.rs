//! Copy owned Rust values at the tracing heap boundary. No guest handles
//! escape to the host, even if two result rows share the same backing list.
use super::*;
use crate::typed::embed::{ErrorKind, Signature, Value};

impl FramePool {
    fn managed_mut(&mut self) -> &mut Gc {
        self.gc.as_deref_mut().expect("managed host call")
    }
}

impl TypedVm {
    pub(in crate::typed) fn invoke_with_lists(
        &mut self,
        index: usize,
        args: &[Value],
        signature: &Signature,
        meter: &mut impl Meter,
    ) -> Result<Value, (ErrorKind, String)> {
        self.transfer(
            index,
            meter,
            |gc, meter| {
                let mut inputs = Vec::with_capacity(args.len());
                for (i, (value, ty)) in args.iter().zip(&signature.params).enumerate() {
                    inputs.push(
                        gc.copy_input(value, ty, meter)
                            .map_err(|e| (ErrorKind::Argument, format!("arg[{i}]{e}")))?,
                    );
                }
                Ok(inputs)
            },
            |gc, out, meter| {
                gc.copy_output(out, &signature.result, meter)
                    .map_err(|e| (ErrorKind::Result, format!("result{e}")))
            },
            |message| (ErrorKind::Runtime, message),
        )
    }

    /// Rust and PyO3 share the same temporary roots and error exit. Python
    /// conversions may reenter a different instance at either boundary.
    pub(in crate::typed) fn transfer<M: Meter, R, E>(
        &mut self,
        index: usize,
        meter: &mut M,
        unpack: impl FnOnce(&mut Gc, &mut M) -> Result<Vec<T>, E>,
        pack: impl FnOnce(&mut Gc, &T, &mut M) -> Result<R, E>,
        runtime: impl Fn(String) -> E,
    ) -> Result<R, E> {
        self.pool
            .managed_mut()
            .store
            .push(Scope::new(Kind::Host, "copy", Vec::new()))
            .map_err(fault)
            .map_err(&runtime)?;

        // Every fallible step shares one exit, including a late error while
        // unpacking a result. The host owns all copied data before we pop.
        let result = (|| {
            let gc = self.pool.managed_mut();
            let inputs = unpack(gc, meter)?;
            // No poll before invoke publishes the callee frame. Do not
            // artificially extend the arguments' lifetimes through the call.
            gc.store.slots().clear();
            let out = self.invoke(index, &inputs, meter).map_err(&runtime)?;
            // execute handed off the result through the frame-exit poll.
            // Publish it before the very first conversion poll.
            let gc = self.pool.managed_mut();
            gc.store.slots().push(root(&out));
            pack(gc, &out, meter)
        })();

        self.pool
            .managed_mut()
            .store
            .leave(Ok(V::Unit))
            .map_err(fault)
            .map_err(&runtime)?;
        result
    }
}

impl Gc {
    pub(in crate::typed) fn host_poll(&mut self) -> TResult<()> {
        self.store.poll(V::Unit).map_err(fault)
    }

    pub(in crate::typed) fn input_base(&mut self) -> usize {
        self.store.slots().len()
    }

    pub(in crate::typed) fn finish_input_list(
        &mut self,
        base: usize,
        children: &[T],
    ) -> TResult<T> {
        // list() also roots big integers while encoding its fields.
        // Once allocated, the parent protects the entire subtree.
        let list = self.list(children)?;
        let slots = self.store.slots();
        slots.truncate(base);
        slots.push(root(&list));
        Ok(list)
    }

    pub(in crate::typed) fn output_len(&self, id: Id) -> TResult<usize> {
        Ok(self.items(id)?.len())
    }

    pub(in crate::typed) fn output_item(&self, id: Id, index: usize) -> TResult<T> {
        self.decode(self.items(id)?[index])
    }

    fn copy_input(&mut self, value: &Value, ty: &TypedType, meter: &mut impl Meter) -> TResult<T> {
        meter.record(|s| s.input.checks += 1);
        let result = match (value, ty) {
            (Value::Int(n), TypedType::Int) => T::Int(n.clone()),
            (Value::List(items), TypedType::List(element)) => {
                let base = self.input_base();
                let mut children = Vec::with_capacity(items.len());
                for (i, item) in items.iter().enumerate() {
                    children.push(
                        self.copy_input(item, element, meter)
                            .map_err(|e| format!("[{i}]{e}"))?,
                    );
                }
                self.finish_input_list(base, &children)?
            }
            _ => return Err(format!(": expected {ty:?}, got {}", value.kind())),
        };
        meter.record(|s| s.input.copies += 1);
        Ok(result)
    }

    fn copy_output(&mut self, value: &T, ty: &TypedType, meter: &mut impl Meter) -> TResult<Value> {
        meter.record(|s| s.output.checks += 1);
        // Stress mode can collect between any two nodes. Hold only IDs, never
        // a borrowed heap slice, across a recursive conversion.
        self.host_poll()?;
        let result = match (value, ty) {
            (T::Int(n), TypedType::Int) => Value::Int(n.clone()),
            (T::GcList(id), TypedType::List(element)) => {
                let len = self.output_len(*id)?;
                let mut items = Vec::with_capacity(len);
                for i in 0..len {
                    let child = self.output_item(*id, i)?;
                    items.push(
                        self.copy_output(&child, element, meter)
                            .map_err(|e| format!("[{i}]{e}"))?,
                    );
                }
                Value::List(items)
            }
            _ => return Err(format!(": expected {ty:?}")),
        };
        meter.record(|s| s.output.copies += 1);
        Ok(result)
    }
}

#[cfg(test)]
#[test]
fn missing_copy_roots_are_observable_at_both_boundaries() -> TResult<()> {
    let mut gc = Gc::new(Store::new(true));
    gc.store
        .push(Scope::new(Kind::Host, "copy", vec![]))
        .map_err(fault)?;
    let ty = TypedType::List(Box::new(TypedType::Int));
    let row = Value::List(vec![Value::Int(7.into())]);
    let first = gc.copy_input(&row, &ty, &mut ())?;
    let id = root(&first).id();
    assert_eq!(gc.store.slots(), &[V::Ref(id)]);
    // Holding a Rust Vec of completed arguments cannot protect a guest ID.
    gc.store.slots().clear();
    let second = gc.copy_input(&row, &ty, &mut ())?;
    assert_eq!(
        gc.list(&[first, second]).err(),
        Some(fault(Fault::Stale(id)))
    );

    let nested = Value::List(vec![row]);
    let matrix = TypedType::List(Box::new(ty));
    let result = gc.copy_input(&nested, &matrix, &mut ())?;
    assert_eq!(gc.copy_output(&result, &matrix, &mut ())?, nested);
    gc.store.slots().clear();
    assert_eq!(
        gc.copy_output(&result, &matrix, &mut ()).unwrap_err(),
        fault(Fault::Stale(root(&result).id()))
    );
    gc.store.leave(Ok(V::Unit)).map_err(fault)?;
    assert_eq!(gc.store.heap.len(), 0);
    Ok(())
}
