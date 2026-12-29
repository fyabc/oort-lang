//! Read-only structural equality. No callbacks, polls or guest allocations
//! can occur while the worklist contains unrooted handles.
use super::*;
use std::collections::HashSet;

impl Gc {
    pub(in crate::typed::vm) fn equal(&self, left: &T, right: &T) -> TResult<bool> {
        // EQ_ADT also compares class and interface instances. Lists may be
        // reached through an enum even when EQ_LIST itself is not enabled.
        let mut seen = HashSet::new();
        let mut pending = vec![(left.clone(), right.clone())];
        while let Some((a, b)) = pending.pop() {
            let (pair, xs, ys) = match (&a, &b) {
                (T::GcAdt(i), T::GcAdt(j)) => {
                    let (ty, tag, xs) = self.adt(*i)?;
                    let (other, variant, ys) = self.adt(*j)?;
                    // The linked declaration index and all type arguments
                    // are part of TypedType, even for a fieldless constructor.
                    if ty != other || tag != variant {
                        return Ok(false);
                    }
                    ((*i, *j), xs, ys)
                }
                (T::GcList(i), T::GcList(j)) => ((*i, *j), self.items(*i)?, self.items(*j)?),
                (T::GcObject(i), T::GcObject(j)) => {
                    self.instance(*i)?;
                    self.instance(*j)?;
                    if i != j {
                        return Ok(false);
                    }
                    continue;
                }
                (T::GcClosure(_) | T::GcBound(..) | T::Native(_), _) => {
                    return Err("functions cannot be compared".into());
                }
                _ => {
                    if !typed_equal(&a, &b)? {
                        return Ok(false);
                    }
                    continue;
                }
            };
            if xs.len() != ys.len() {
                return Ok(false);
            }
            // Only skip this pair, not other fields waiting to be checked.
            if !seen.insert(pair) {
                continue;
            }
            for (&x, &y) in xs.iter().zip(ys).rev() {
                pending.push((self.decode(x)?, self.decode(y)?));
            }
        }
        Ok(true)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn deep_shared_graph_is_compared_by_pair_without_recursion() -> TResult<()> {
        let mut gc = Gc::new(Store::new(false));
        let ty = TypedType::Adt(0, vec![]);
        let mut x = gc.new_adt(ty.clone(), 0, &[T::Int(7.into())])?;
        let mut y = gc.new_adt(ty.clone(), 0, &[T::Int(7.into())])?;
        let mut z = gc.new_adt(ty.clone(), 0, &[T::Int(8.into())])?;
        // Expanding these as trees would visit 2^4096 leaves. Each graph
        // has only 4097 distinct nodes. The unequal leaf is at the bottom.
        for _ in 0..4096 {
            x = gc.new_adt(ty.clone(), 1, &[x.clone(), x])?;
            y = gc.new_adt(ty.clone(), 1, &[y.clone(), y])?;
            z = gc.new_adt(ty.clone(), 1, &[z.clone(), z])?;
        }
        let before = gc.store.stats();
        assert!(gc.equal(&x, &y)?);
        assert!(!gc.equal(&x, &z)?);
        assert_eq!(gc.store.stats(), before);
        assert_eq!(gc.store.collect(V::Unit).map_err(fault)?, 3 * 4097);
        Ok(())
    }
}
