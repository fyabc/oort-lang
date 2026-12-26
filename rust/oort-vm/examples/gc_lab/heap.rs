//! Single-store heap. Only handles travel between frames. Marking is iterative.
use std::collections::VecDeque;
use std::fmt;
use std::sync::atomic::{AtomicU64, Ordering};

use crate::roots::{Roots, Value};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Id {
    store: u64,
    slot: usize,
    generation: u64,
}

impl fmt::Display for Id {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}.{}.{}", self.store, self.slot, self.generation)
    }
}

#[derive(Debug, PartialEq, Eq)]
pub enum Fault {
    Foreign(Id),
    Stale(Id),
    Guest(&'static str),
}
pub type Result<T> = std::result::Result<T, Fault>;

/// The subset exercised by Design 22. A scalar is never an edge.
#[derive(Debug)]
pub enum Object {
    List(Vec<Value>),
    Iterator(Vec<Value>),
    Class {
        methods: Vec<Value>,
    },
    Method {
        owner: Id,
    },
    Cell(Value),
    Closure {
        snapshot: Vec<Value>,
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
            Self::List(_) => "list",
            Self::Iterator(_) => "iterator",
            Self::Class { .. } => "class",
            Self::Method { .. } => "method",
            Self::Cell(_) => "cell",
            Self::Closure { .. } => "closure",
        }
    }

    pub fn edges(&self) -> impl Iterator<Item = (Field, Id)> + '_ {
        let (field, values, extra): (_, &[Value], _) = match self {
            Self::List(v) => ("item", v, None),
            Self::Iterator(v) => ("snapshot", v, None),
            Self::Class { methods } => ("method", methods, None),
            Self::Method { owner } => ("", &[][..], Some(("defining_type", *owner))),
            Self::Cell(value) => ("contents", std::slice::from_ref(value), None),
            Self::Closure { snapshot, parent } => {
                ("capture", snapshot, parent.map(|p| ("parent", p)))
            }
        };
        values
            .iter()
            .enumerate()
            .filter_map(move |(i, v)| match v {
                Value::Ref(id) => Some((Field(field, Some(i)), *id)),
                _ => None,
            })
            .chain(extra.map(|(name, id)| (Field(name, None), id)))
    }
}

#[derive(Default)]
struct Slot {
    generation: u64,
    // Growing the slot table keeps the payload at the same address.
    object: Option<Box<Object>>,
}

pub struct Heap {
    store: u64,
    slots: Vec<Slot>,
    free: Vec<usize>,
}

/// First predecessor from a breadth-first walk. A cycle adds no further work.
pub struct Marks(Vec<Option<Mark>>);

struct Mark {
    id: Id,
    parent: Option<Id>,
    label: String,
}

impl Marks {
    pub fn path(&self, mut id: Id) -> Option<String> {
        let mut labels = Vec::new();
        loop {
            let mark = self.0.get(id.slot)?.as_ref().filter(|m| m.id == id)?;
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
    pub fn new() -> Self {
        static NEXT: AtomicU64 = AtomicU64::new(1);
        let store = NEXT
            .try_update(Ordering::Relaxed, Ordering::Relaxed, |n| n.checked_add(1))
            .expect("store IDs exhausted");
        Self {
            store,
            slots: Vec::new(),
            free: Vec::new(),
        }
    }

    fn id(&self, slot: usize) -> Id {
        Id {
            store: self.store,
            slot,
            generation: self.slots[slot].generation,
        }
    }

    fn check(&self, id: Id) -> Result<usize> {
        if id.store != self.store {
            return Err(Fault::Foreign(id));
        }
        match self.slots.get(id.slot) {
            Some(s) if s.generation == id.generation && s.object.is_some() => Ok(id.slot),
            _ => Err(Fault::Stale(id)),
        }
    }

    pub fn get(&self, id: Id) -> Result<&Object> {
        Ok(self.slots[self.check(id)?].object.as_deref().unwrap())
    }

    fn validate(&self, obj: &Object) -> Result<()> {
        for (_, id) in obj.edges() {
            self.check(id)?;
        }
        Ok(())
    }

    pub fn insert(&mut self, obj: Object) -> Result<Id> {
        self.validate(&obj)?;
        let slot = self.free.pop().unwrap_or_else(|| {
            self.slots.push(Slot::default());
            self.slots.len() - 1
        });
        self.slots[slot].object = Some(Box::new(obj));
        Ok(self.id(slot))
    }

    pub fn replace(&mut self, id: Id, obj: Object) -> Result<()> {
        let slot = self.check(id)?;
        self.validate(&obj)?;
        *self.slots[slot].object.as_deref_mut().unwrap() = obj;
        Ok(())
    }

    pub fn objects(&self) -> impl Iterator<Item = (Id, &Object)> {
        self.slots
            .iter()
            .enumerate()
            .filter_map(|(i, s)| Some((self.id(i), s.object.as_deref()?)))
    }

    pub fn len(&self) -> usize {
        self.slots.len() - self.free.len()
    }

    pub fn table_bytes(&self) -> usize {
        self.slots.capacity() * size_of::<Slot>() + self.free.capacity() * size_of::<usize>()
    }

    // Keep path construction out of normal collection. Diagnostics use the
    // same walk but record the first incoming edge for each discovered node.
    fn walk(
        &self,
        roots: &Roots,
        result: Value,
        mut record: impl FnMut(Id, Option<Id>, &dyn fmt::Display),
    ) -> Result<Vec<bool>> {
        let mut seen = vec![false; self.slots.len()];
        let mut queue = VecDeque::new();
        let mut discover =
            |parent, label: &dyn fmt::Display, id, queue: &mut VecDeque<Id>| -> Result<()> {
                // Check even duplicate visits. A stale handle can alias a marked slot.
                let marked = &mut seen[self.check(id)?];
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
        let mut marks = Vec::new();
        marks.resize_with(self.slots.len(), || None);
        self.walk(roots, result, |id, parent, label| {
            marks[id.slot] = Some(Mark {
                id,
                parent,
                label: label.to_string(),
            });
        })?;
        Ok(Marks(marks))
    }

    pub fn collect(&mut self, roots: &Roots, result: Value) -> Result<usize> {
        // On any invalid reachable handle, abort before modifying the heap.
        let marks = self.walk(roots, result, |_, _, _| {})?;
        let before = self.len();
        for (i, (slot, mark)) in self.slots.iter_mut().zip(marks).enumerate() {
            if !mark && slot.object.take().is_some() {
                slot.generation = slot
                    .generation
                    .checked_add(1)
                    .expect("generation exhausted");
                self.free.push(i);
            }
        }
        Ok(before - self.len())
    }
}
