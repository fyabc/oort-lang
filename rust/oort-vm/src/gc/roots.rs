//! Physical roots only. No source types, borrowed slices or stack addresses.
use std::collections::BTreeMap;

use super::heap::{Id, Result};

#[allow(dead_code)] // The standalone graph harness only needs uniform slots.
#[path = "slots.rs"]
pub mod slots;
use slots::Slots;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Value {
    Unit,
    Int(i64),
    // The same Oort Int, backed by an immutable managed leaf.
    Big(Id),
    #[allow(dead_code)] // Static strings and bound exports in the call lab.
    Text(&'static str),
    #[allow(dead_code)]
    Export(usize),
    #[allow(dead_code)]
    Function(usize),
    #[cfg(any(test, feature = "typed-gc"))]
    #[allow(dead_code)] // Only the typed VM captures a native in a closure snapshot.
    Native(usize),
    #[cfg(any(test, feature = "typed-gc"))]
    #[allow(dead_code)] // Linked function index and receiver, inline as in the typed VM.
    Bound(u32, Id),
    #[allow(dead_code)]
    Bool(bool),
    Ref(Id),
}

impl Value {
    pub fn reference(self) -> Option<Id> {
        match self {
            #[cfg(any(test, feature = "typed-gc"))]
            Self::Bound(_, id) => Some(id),
            Self::Ref(id) | Self::Big(id) => Some(id),
            _ => None,
        }
    }

    pub fn id(self) -> Id {
        self.reference()
            .unwrap_or_else(|| panic!("expected reference, got {self:?}"))
    }
}

#[derive(Debug)]
pub enum Kind {
    Dynamic,
    Typed { closure: Option<Id> },
    Native,
    Host,
}

impl Kind {
    pub fn name(&self) -> &'static str {
        match self {
            Self::Dynamic => "dynamic",
            Self::Typed { .. } => "typed",
            Self::Native => "native",
            Self::Host => "host",
        }
    }
}

/// A frame owns its initialized registers. Native and host scopes own their
/// temporary slots, including partial conversion results and snapshot elements.
pub struct Scope {
    pub kind: Kind,
    pub name: &'static str,
    pub slots: Slots,
}

impl Scope {
    pub fn new(kind: Kind, name: &'static str, slots: Vec<Value>) -> Self {
        Self {
            kind,
            name,
            slots: Slots::Uniform(slots),
        }
    }
}

// Unlike the standalone fixtures, an executing VM already owns a live
// table of global slots. Read it at collection time, including while idle.
#[cfg(any(test, feature = "typed-gc"))]
pub trait GlobalSlots {
    fn visit_slots(&self, emit: &mut dyn FnMut(usize, Id) -> Result<()>) -> Result<()>;
}

#[derive(Default)]
pub struct Roots {
    #[cfg(any(test, feature = "typed-gc"))]
    pub instance: Option<std::rc::Rc<dyn GlobalSlots>>,
    pub globals: BTreeMap<&'static str, Value>,
    pub stack: Vec<Scope>,
}

impl Roots {
    pub fn visit(
        &self,
        result: Value,
        mut emit: impl FnMut(std::fmt::Arguments<'_>, Id) -> Result<()>,
    ) -> Result<()> {
        #[cfg(any(test, feature = "typed-gc"))]
        if let Some(instance) = &self.instance {
            instance.visit_slots(&mut |i, id| emit(format_args!("global[{i}]"), id))?;
        }
        for (name, value) in &self.globals {
            if let Some(id) = value.reference() {
                emit(format_args!("global.{name}"), id)?;
            }
        }
        for (depth, scope) in self.stack.iter().enumerate() {
            let kind = scope.kind.name();
            if let Kind::Typed { closure: Some(id) } = scope.kind {
                emit(format_args!("typed[{depth}].{}.closure", scope.name), id)?;
            }
            for (slot, id) in scope.slots.references() {
                emit(format_args!("{kind}[{depth}].{}[{slot}]", scope.name), id)?;
            }
        }
        if let Some(id) = result.reference() {
            emit(format_args!("return"), id)?;
        }
        Ok(())
    }
}
