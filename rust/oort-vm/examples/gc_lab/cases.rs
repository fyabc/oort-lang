//! Small executions of the ownership transitions in Design 22, without a
//! bytecode decoder. No test-only shadow roots for the expected objects.
use crate::heap::{Fault, Id, Object, Result};
use crate::roots::{
    Kind, Scope,
    Value::{self, Int, Ref, Unit},
};
use crate::store::Store;

pub fn class(s: &mut Store) -> Result<Value> {
    s.enter(Scope::new(Kind::Dynamic, "module", vec![Unit]), |s| {
        let class = s.alloc(Object::Class { methods: vec![] })?;
        s.slots()[0] = Ref(class);
        let method = s.alloc(Object::Method { owner: class })?;
        s.heap.replace(
            class,
            Object::Class {
                methods: vec![Ref(method)],
            },
        )?;
        s.roots.globals.insert("Box", Ref(class));
        Ok(Unit)
    })
}

pub fn factory(s: &mut Store, cycle: bool) -> Result<Value> {
    s.enter(typed("factory", vec![Int(0)]), |s| {
        let cell = s.alloc(Object::Cell(Int(0)))?;
        s.slots()[0] = Ref(cell);
        let snapshot = s.slots().clone();
        let f = s.alloc(Object::Closure {
            proto: None,
            snapshot: snapshot.into(),
            parent: None,
        })?;
        if cycle {
            s.heap.replace(cell, Object::Cell(Ref(f)))?;
            Ok(Unit)
        } else {
            Ok(Ref(f))
        }
    })
}

pub fn typed(name: &'static str, slots: Vec<Value>) -> Scope {
    Scope::new(Kind::Typed { closure: None }, name, slots)
}

fn list(s: &Store, id: Id) -> Result<Vec<Value>> {
    let Object::List(items) = s.heap.get(id)? else {
        panic!("expected list")
    };
    Ok(items.clone())
}

pub fn rows(s: &mut Store) -> Result<Value> {
    s.enter(typed("rows", vec![]), |s| {
        for n in [3, 1, 2] {
            let row = s.alloc(Object::List(vec![Int(n)]))?;
            s.slots().push(Ref(row));
        }
        let items = s.slots().clone();
        Ok(Ref(s.alloc(Object::List(items))?))
    })
}

pub fn read_rows(s: &Store, xs: Id) -> Result<Vec<Value>> {
    list(s, xs)?
        .iter()
        .map(|row| Ok(list(s, row.id())?[0]))
        .collect()
}

pub fn overwrite(s: &mut Store, xs: Id) -> Result<()> {
    for i in 0..3 {
        let new = s.alloc(Object::List(vec![Int(9)]))?;
        let mut items = list(s, xs)?;
        items[i] = Ref(new);
        s.heap.replace(xs, Object::List(items))?;
    }
    Ok(())
}

/// Sort indexes so the snapshot stays registered until the result is ready.
fn sorted(
    s: &mut Store,
    xs: Id,
    mut key: impl FnMut(&mut Store, usize, Value) -> Result<Value>,
) -> Result<Value> {
    let values = list(s, xs)?;
    let n = values.len();
    s.enter(Scope::new(Kind::Native, "sorted", values), |s| {
        let mut keys = Vec::new();
        for i in 0..n {
            let item = s.slots()[i];
            let Int(k) = key(s, i, item)? else {
                panic!("expected integer key")
            };
            keys.push((k, i));
        }
        keys.sort_by_key(|pair| pair.0);
        let values = keys.into_iter().map(|(_, i)| s.slots()[i]).collect();
        Ok(Ref(s.alloc(Object::List(values))?))
    })
}

/// Pause inside identity during the second outer callback. The first and
/// third old rows can then only be reached through the outer native scope.
pub fn nested(
    s: &mut Store,
    fail: bool,
    mut pause: impl FnMut(&mut Store) -> Result<()>,
) -> Result<Value> {
    s.enter(typed("probe", vec![]), |s| {
        let xs = rows(s)?.id();
        s.slots().push(Ref(xs));
        let cell = s.alloc(Object::Cell(Ref(xs)))?;
        s.slots()[0] = Ref(cell);
        let key = s.alloc(Object::Closure {
            proto: None,
            snapshot: vec![Ref(cell)].into(),
            parent: None,
        })?;
        s.slots().push(Ref(key));
        let result = sorted(s, xs, |s, i, row| {
            let frame = Scope::new(Kind::Typed { closure: Some(key) }, "key", vec![row]);
            s.enter(frame, |s| {
                overwrite(s, xs)?;
                let n = list(s, row.id())?[0];
                let inner = s.alloc(Object::List(vec![Int(2), n]))?;
                s.slots().push(Ref(inner));
                sorted(s, inner, |s, j, x| {
                    s.enter(typed("identity", vec![x]), |s| {
                        if i == 1 && j == 0 {
                            pause(s)?;
                        }
                        let Int(n) = x else { unreachable!() };
                        match (fail, n) {
                            (true, 1) => Err(Fault::Guest("division by zero")),
                            (true, _) => Ok(Int(6 / (n - 1))),
                            _ => Ok(x),
                        }
                    })
                })?;
                Ok(list(s, row.id())?[0])
            })
        })?;
        assert_eq!(read_rows(s, xs)?, [Int(9); 3]);
        Ok(result)
    })
}

/// Traverse the iterator snapshot after replacing the entire source.
pub fn iterate(s: &mut Store) -> Result<Vec<Value>> {
    let mut output = Vec::new();
    s.enter(typed("loop", vec![]), |s| {
        let xs = rows(s)?.id();
        s.slots().push(Ref(xs));
        let iter = s.alloc(Object::Iterator {
            items: list(s, xs)?,
            index: 0,
            element: None,
        })?;
        s.slots().push(Ref(iter));
        for i in 0..3 {
            overwrite(s, xs)?;
            let Object::Iterator { items, .. } = s.heap.get(iter)? else {
                unreachable!()
            };
            output.push(list(s, items[i].id())?[0]);
        }
        Ok(Unit)
    })?;
    Ok(output)
}

pub fn counter(s: &mut Store) -> Result<Vec<i64>> {
    let mut output = Vec::new();
    s.enter(Scope::new(Kind::Host, "use_counter", vec![]), |s| {
        let f = factory(s, false)?.id();
        s.slots().push(Ref(f));
        for _ in 0..3 {
            let frame = Scope::new(Kind::Typed { closure: Some(f) }, "counter", vec![]);
            let ret = s.enter(frame, |s| {
                let Object::Closure { snapshot, .. } = s.heap.get(f)? else {
                    unreachable!()
                };
                let cell = snapshot[0].id();
                let Object::Cell(Int(n)) = s.heap.get(cell)? else {
                    unreachable!()
                };
                let next = Int(n + 1);
                s.heap.replace(cell, Object::Cell(next))?;
                Ok(next)
            })?;
            let Int(n) = ret else { unreachable!() };
            output.push(n);
        }
        Ok(Unit)
    })?;
    Ok(output)
}
