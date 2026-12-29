//! Single-store heap. Only handles travel between frames. Marking is iterative.
use std::collections::{HashMap, VecDeque};
use std::fmt;
#[cfg(any(test, feature = "typed-gc"))]
use std::rc::Rc;
use std::sync::atomic::{AtomicU64, Ordering};

use super::roots::{Roots, Value};
use super::Type;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct Id {
    arena: u64,
    slot: usize,
    generation: u64,
}

impl fmt::Display for Id {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}.{}.{}", self.arena, self.slot, self.generation)
    }
}

#[derive(Debug, PartialEq, Eq)]
pub enum Fault {
    Foreign(Id),
    Stale(Id),
    Guest(&'static str),
    #[allow(dead_code)] // Only constructed by the call lab in the library tests.
    Boundary(String),
}
pub type Result<T> = std::result::Result<T, Fault>;

// The real typed VM stores function indices, not guest method objects.
// Only initialized fields contribute edges. Slot indices survive overwrites.
#[cfg(any(test, feature = "typed-gc"))]
#[allow(dead_code)] // The standalone lab uses Class/Method instead.
#[derive(Debug)]
pub struct Instance {
    pub name: Rc<str>,
    pub methods: HashMap<Rc<str>, usize>,
    indices: HashMap<Rc<str>, usize>,
    fields: Vec<Value>,
}

#[cfg(any(test, feature = "typed-gc"))]
#[allow(dead_code)]
impl Instance {
    pub fn new(name: Rc<str>, methods: HashMap<Rc<str>, usize>) -> Self {
        Self {
            name,
            methods,
            indices: HashMap::new(),
            fields: Vec::new(),
        }
    }

    pub fn field(&self, name: &str) -> Option<Value> {
        self.indices.get(name).map(|&i| self.fields[i])
    }
}

/// The subset exercised by Design 22. A scalar is never an edge.
#[derive(Debug)]
pub enum Object {
    #[allow(dead_code)] // Constructed by call fixtures and slot tests.
    Big(num_bigint::BigInt),
    List(Vec<Value>),
    #[allow(dead_code)] // Controlled call fixtures only.
    FixedList {
        items: Vec<Value>,
        ty: Box<Type>,
    },
    #[allow(dead_code)]
    View {
        target: Id,
        ty: Box<Type>,
    },
    #[allow(dead_code)] // BUILD_SLICE in the dynamic call lab.
    Slice([Option<i64>; 3]),
    Iterator {
        items: Vec<Value>,
        #[allow(dead_code)]
        index: usize,
        #[allow(dead_code)]
        element: Option<Box<Type>>,
    },
    #[allow(dead_code)] // Immutable typed packets in the call lab.
    Adt {
        ty: Box<Type>,
        tag: u16,
        payload: Vec<Value>,
    },
    #[cfg(any(test, feature = "typed-gc"))]
    #[allow(dead_code)]
    Instance(Box<Instance>),
    #[cfg(any(test, feature = "typed-gc"))]
    #[allow(dead_code)]
    Text(Rc<str>),
    Class {
        methods: Vec<Value>,
    },
    Method {
        owner: Id,
    },
    Cell(Value),
    Closure {
        #[allow(dead_code)] // Synthetic graphs have no executable prototype.
        proto: Option<u32>,
        snapshot: Box<[Value]>,
        parent: Option<Id>,
    },
}

pub struct Field(&'static str, Option<usize>);
impl fmt::Display for Field {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.0)?;
        if let Some(i) = self.1 {
            write!(f, "[{i}]")?;
        }
        Ok(())
    }
}

impl Object {
    pub fn kind(&self) -> &'static str {
        match self {
            Self::Big(_) => "bigint",
            Self::List(_) => "list",
            Self::FixedList { .. } => "fixed list",
            Self::View { .. } => "checked view",
            Self::Slice(_) => "slice",
            Self::Iterator { .. } => "iterator",
            Self::Adt { .. } => "adt",
            #[cfg(any(test, feature = "typed-gc"))]
            Self::Instance(_) => "instance",
            #[cfg(any(test, feature = "typed-gc"))]
            Self::Text(_) => "text",
            Self::Class { .. } => "class",
            Self::Method { .. } => "method",
            Self::Cell(_) => "cell",
            Self::Closure { .. } => "closure",
        }
    }

    pub fn edges(&self) -> impl Iterator<Item = (Field, Id)> + '_ {
        let (field, values, extra): (_, &[Value], _) = match self {
            Self::List(v) | Self::FixedList { items: v, .. } => ("item", v, None),
            Self::View { target, .. } => ("", &[][..], Some(("target", *target))),
            Self::Slice(_) | Self::Big(_) => ("", &[], None),
            Self::Iterator { items, .. } => ("snapshot", items, None),
            Self::Adt { payload, .. } => ("payload", payload, None),
            #[cfg(any(test, feature = "typed-gc"))]
            Self::Instance(obj) => ("slot", &obj.fields, None),
            #[cfg(any(test, feature = "typed-gc"))]
            Self::Text(_) => ("", &[][..], None),
            Self::Class { methods } => ("method", methods, None),
            Self::Method { owner } => ("", &[][..], Some(("defining_type", *owner))),
            Self::Cell(value) => ("contents", std::slice::from_ref(value), None),
            Self::Closure {
                snapshot, parent, ..
            } => ("capture", snapshot, parent.map(|p| ("parent", p))),
        };
        values
            .iter()
            .enumerate()
            .filter_map(move |(i, v)| v.reference().map(|id| (Field(field, Some(i)), id)))
            .chain(extra.map(|(name, id)| (Field(name, None), id)))
    }
}

#[derive(Default)]
struct Slot {
    generation: u64,
    // Growing the slot table keeps the payload at the same address.
    object: Option<Box<Object>>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Layout {
    Shared,
    Split,
}

// A Store has one root set. The split layout gives each dialect its own
// allocation and reuse domain, but follows strong edges in both directions.
pub struct Heap {
    layout: Layout,
    arenas: [Arena; 2],
}

struct Arena {
    key: u64,
    slots: Vec<Slot>,
    free: Vec<usize>,
    next_generation: u64,
}

impl Arena {
    fn new() -> Self {
        static NEXT: AtomicU64 = AtomicU64::new(1);
        let key = NEXT
            .try_update(Ordering::Relaxed, Ordering::Relaxed, |n| n.checked_add(1))
            .expect("arena IDs exhausted");
        Self {
            key,
            slots: Vec::new(),
            free: Vec::new(),
            next_generation: 0,
        }
    }

    fn id(&self, slot: usize) -> Id {
        Id {
            arena: self.key,
            slot,
            generation: self.slots[slot].generation,
        }
    }

    fn insert(&mut self, obj: Object) -> Id {
        let slot = self.free.pop().unwrap_or_else(|| {
            self.slots.push(Slot::default());
            self.slots.len() - 1
        });
        // A generation must outlive its slot: trimming can forget any free
        // suffix and a later allocation can recreate the exact same index.
        let generation = self.next_generation;
        self.next_generation = generation.checked_add(1).expect("generation exhausted");
        self.slots[slot] = Slot {
            generation,
            object: Some(Box::new(obj)),
        };
        self.id(slot)
    }

    fn trim(&mut self) {
        while self.slots.last().is_some_and(|slot| slot.object.is_none()) {
            self.slots.pop();
        }
        self.free.retain(|i| *i < self.slots.len());
        self.slots.shrink_to_fit();
        self.free.shrink_to_fit();
    }

    fn table_bytes(&self) -> usize {
        self.slots.capacity() * size_of::<Slot>() + self.free.capacity() * size_of::<usize>()
    }
}

/// First predecessor from a breadth-first walk. A cycle adds no further work.
pub struct Marks(HashMap<Id, Mark>);

struct Mark {
    parent: Option<Id>,
    label: String,
}

impl Marks {
    pub fn path(&self, mut id: Id) -> Option<String> {
        let mut labels = Vec::new();
        loop {
            let mark = self.0.get(&id)?;
            labels.push(format!("{} -> {id}", mark.label));
            // Keep full-heap diagnostics linear even on very deep chains.
            if labels.len() == 32 && mark.parent.is_some() {
                labels.push("...".to_owned());
                break;
            }
            match mark.parent {
                Some(p) => id = p,
                None => break,
            }
        }
        labels.reverse();
        Some(labels.join(" / "))
    }
}

impl Heap {
    pub fn new(layout: Layout) -> Self {
        Self {
            layout,
            arenas: [Arena::new(), Arena::new()],
        }
    }

    fn check(&self, id: Id) -> Result<usize> {
        let index = self
            .arenas
            .iter()
            .position(|a| a.key == id.arena)
            .ok_or(Fault::Foreign(id))?;
        match self.arenas[index].slots.get(id.slot) {
            Some(s) if s.generation == id.generation && s.object.is_some() => Ok(index),
            _ => Err(Fault::Stale(id)),
        }
    }

    pub fn get(&self, id: Id) -> Result<&Object> {
        Ok(self.arenas[self.check(id)?].slots[id.slot]
            .object
            .as_deref()
            .unwrap())
    }

    fn validate(&self, obj: &Object) -> Result<()> {
        for (_, id) in obj.edges() {
            self.check(id)?;
        }
        Ok(())
    }

    pub fn insert(&mut self, obj: Object, typed: bool) -> Result<Id> {
        self.validate(&obj)?;
        let index = usize::from(self.layout == Layout::Split && typed);
        Ok(self.arenas[index].insert(obj))
    }

    #[cfg(any(test, feature = "typed-gc"))]
    #[allow(dead_code)]
    pub fn set_field(&mut self, id: Id, name: &Rc<str>, value: Value) -> Result<()> {
        let arena = self.check(id)?;
        if let Some(child) = value.reference() {
            self.check(child)?;
        }
        let Some(Object::Instance(obj)) = self.arenas[arena].slots[id.slot].object.as_deref_mut()
        else {
            return Err(Fault::Guest("instance expected"));
        };
        if let Some(&i) = obj.indices.get(name) {
            obj.fields[i] = value;
        } else {
            obj.indices.insert(name.clone(), obj.fields.len());
            obj.fields.push(value);
        }
        Ok(())
    }

    // The call lab checks the contract first. Keep handle validation here,
    // even for dynamic writes through an unconstrained alias.
    #[allow(dead_code)]
    pub fn set_list_item(&mut self, id: Id, index: usize, value: Value) -> Result<()> {
        let arena = self.check(id)?;
        if let Some(child) = value.reference() {
            self.check(child)?;
        }
        let obj = self.arenas[arena].slots[id.slot]
            .object
            .as_deref_mut()
            .unwrap();
        let items = match obj {
            Object::List(items) | Object::FixedList { items, .. } => items,
            _ => return Err(Fault::Guest("invalid write target")),
        };
        *items
            .get_mut(index)
            .ok_or(Fault::Guest("index out of bounds"))? = value;
        Ok(())
    }

    #[allow(dead_code)]
    pub fn advance_iterator(&mut self, id: Id) -> Result<()> {
        let arena = self.check(id)?;
        let Some(Object::Iterator { index, .. }) =
            self.arenas[arena].slots[id.slot].object.as_deref_mut()
        else {
            return Err(Fault::Guest("iterator expected"));
        };
        *index += 1;
        Ok(())
    }

    pub fn replace(&mut self, id: Id, obj: Object) -> Result<()> {
        let index = self.check(id)?;
        self.validate(&obj)?;
        *self.arenas[index].slots[id.slot]
            .object
            .as_deref_mut()
            .unwrap() = obj;
        Ok(())
    }

    pub fn objects(&self) -> impl Iterator<Item = (Id, &Object)> {
        self.arenas.iter().flat_map(|a| {
            a.slots
                .iter()
                .enumerate()
                .filter_map(move |(i, s)| Some((a.id(i), s.object.as_deref()?)))
        })
    }

    pub fn len(&self) -> usize {
        self.arenas
            .iter()
            .map(|a| a.slots.len() - a.free.len())
            .sum()
    }

    pub fn table_bytes(&self) -> usize {
        self.arenas.iter().map(Arena::table_bytes).sum()
    }

    pub fn trim(&mut self) {
        for arena in &mut self.arenas {
            arena.trim();
        }
    }

    // After a burst, trim only when at least half the table can be
    // released without changing any live slot. A late survivor delays
    // trimming until a future sweep. Keep ordinary size fluctuations cheap.
    pub fn trim_after_burst(&mut self, limit: usize) {
        for arena in &mut self.arenas {
            let len = arena.slots.len();
            if len >= limit.saturating_mul(4)
                && arena.slots[len / 2..].iter().all(|s| s.object.is_none())
            {
                arena.trim();
            }
        }
    }

    // Keep path construction out of normal collection. Diagnostics use the
    // same walk but record the first incoming edge for each discovered node.
    fn walk(
        &self,
        roots: &Roots,
        result: Value,
        mut record: impl FnMut(Id, Option<Id>, &dyn fmt::Display),
    ) -> Result<[Vec<bool>; 2]> {
        let mut seen = self.arenas.each_ref().map(|a| vec![false; a.slots.len()]);
        let mut queue = VecDeque::new();
        let mut discover =
            |parent, label: &dyn fmt::Display, id, queue: &mut VecDeque<Id>| -> Result<()> {
                // Check even duplicate visits. A stale handle can alias a marked slot.
                let marked = &mut seen[self.check(id)?][id.slot];
                if !*marked {
                    *marked = true;
                    record(id, parent, label);
                    queue.push_back(id);
                }
                Ok(())
            };
        roots.visit(result, |label, id| discover(None, &label, id, &mut queue))?;
        while let Some(id) = queue.pop_front() {
            for (field, child) in self.get(id)?.edges() {
                discover(Some(id), &field, child, &mut queue)?;
            }
        }
        Ok(seen)
    }

    pub fn mark(&self, roots: &Roots, result: Value) -> Result<Marks> {
        let mut marks = HashMap::new();
        self.walk(roots, result, |id, parent, label| {
            marks.insert(
                id,
                Mark {
                    parent,
                    label: label.to_string(),
                },
            );
        })?;
        Ok(Marks(marks))
    }

    pub fn collect(&mut self, roots: &Roots, result: Value) -> Result<usize> {
        // Validate the complete reachable graph before sweeping either arena.
        let marks = self.walk(roots, result, |_, _, _| {})?;
        let before = self.len();
        for (arena, seen) in self.arenas.iter_mut().zip(marks) {
            for (i, (slot, mark)) in arena.slots.iter_mut().zip(seen).enumerate() {
                if !mark && slot.object.take().is_some() {
                    arena.free.push(i);
                }
            }
        }
        Ok(before - self.len())
    }
}

#[test]
fn trim_reuses_holes_and_tail_without_reviving_handles() -> Result<()> {
    for layout in [Layout::Shared, Layout::Split] {
        for typed in [false, true] {
            let mut h = Heap::new(layout);
            let roots = Roots::default();
            let alloc = |h: &mut Heap| h.insert(Object::List(vec![]), typed);
            let hole = alloc(&mut h)?;
            let pinned = alloc(&mut h)?;
            let tail = alloc(&mut h)?;
            let addr = std::ptr::from_ref(h.get(pinned)?);
            assert_eq!(h.collect(&roots, Value::Ref(pinned))?, 2);
            h.trim();
            assert_eq!(addr, std::ptr::from_ref(h.get(pinned)?));
            for stale in [hole, tail] {
                let fresh = alloc(&mut h)?;
                assert_eq!(fresh.slot, stale.slot);
                assert_ne!(fresh.generation, stale.generation);
                assert!(matches!(h.get(stale), Err(Fault::Stale(_))));
            }
            assert_eq!(h.collect(&roots, Value::Ref(tail)), Err(Fault::Stale(tail)));
            assert_eq!(h.len(), 3);
            assert_eq!(h.collect(&roots, Value::Unit)?, 3);
            h.trim();
            assert_eq!(h.table_bytes(), 0);
            let new = alloc(&mut h)?;
            assert_eq!(new.slot, hole.slot);
            assert!(matches!(h.get(hole), Err(Fault::Stale(_))));
        }
    }
    Ok(())
}

#[test]
fn split_handles_preserve_aliases_and_validate_before_either_sweep() -> Result<()> {
    use super::roots::{Kind, Scope};
    let mut s = super::store::Store::with_layout(false, Layout::Split);
    s.roots
        .stack
        .push(Scope::new(Kind::Dynamic, "caller", vec![]));
    let list = s.alloc(Object::List(vec![]))?;
    s.slots().push(Value::Ref(list));
    s.roots
        .stack
        .push(Scope::new(Kind::Typed { closure: None }, "callee", vec![]));
    s.roots
        .stack
        .push(Scope::new(Kind::Native, "helper", vec![]));
    let cell = s.alloc(Object::Cell(Value::Ref(list)))?;
    let mut h = s.heap;
    assert_eq!(list.slot, cell.slot);
    assert_ne!(list.arena, cell.arena);
    let Object::Cell(Value::Ref(alias)) = *h.get(cell)? else {
        unreachable!()
    };
    h.replace(alias, Object::List(vec![Value::Ref(cell), Value::Int(42)]))?;
    let Object::List(items) = h.get(list)? else {
        unreachable!()
    };
    assert_eq!(items[1], Value::Int(42));
    let foreign = Heap::new(Layout::Split).insert(Object::List(vec![]), true)?;
    assert_eq!(
        h.replace(cell, Object::Cell(Value::Ref(foreign))),
        Err(Fault::Foreign(foreign))
    );
    let roots = Roots::default();
    assert_eq!(
        h.collect(&roots, Value::Ref(foreign)),
        Err(Fault::Foreign(foreign))
    );
    assert_eq!(h.len(), 2);
    assert_eq!(h.collect(&roots, Value::Ref(cell))?, 0);
    assert_eq!(h.collect(&roots, Value::Unit)?, 2);
    Ok(())
}
