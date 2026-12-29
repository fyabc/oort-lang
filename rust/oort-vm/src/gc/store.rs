//! The only polling sites. A Rust local containing an Id never counts as a root.
use super::heap::{Heap, Id, Layout, Object, Result};
use super::roots::{Kind, Roots, Scope, Value};
use serde_json::{json, Value as Json};
use std::num::NonZeroUsize;

/// Collection schedule for an individual typed instance.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum GcPolicy {
    /// Collect only when requested by the host.
    Manual,
    /// Before allocating past the limit, collect and allow twice the
    /// surviving object count, with this minimum. Counts objects, not bytes.
    Automatic { min_objects: NonZeroUsize },
    /// Diagnostic mode: collect at every allocation and root scope transition.
    Stress,
}

impl GcPolicy {
    fn limit(self, survivors: usize) -> Option<usize> {
        match self {
            Self::Automatic { min_objects } => {
                Some(min_objects.get().max(survivors.saturating_mul(2)))
            }
            _ => None,
        }
    }
}

/// Per-instance counters. Reading these does not trigger a collection.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct GcHeapStats {
    /// Occupied slots, including garbage not yet collected.
    pub objects: usize,
    /// Maximum occupancy since instantiation.
    pub peak_objects: usize,
    /// Capacity of the slot and free tables, excluding object payloads.
    pub table_bytes: usize,
    /// All completed collections, including explicit host requests.
    pub collections: usize,
    /// Total objects swept since instantiation.
    pub reclaimed: usize,
    /// Automatic collection threshold, absent in manual and stress modes.
    pub next_collection: Option<usize>,
}

pub struct Store {
    pub roots: Roots,
    pub heap: Heap,
    policy: GcPolicy,
    next_collection: Option<usize>,
    peak_objects: usize,
    pub collections: usize,
    pub reclaimed: usize,
}

impl Store {
    pub fn new(stress: bool) -> Self {
        Self::with_layout(stress, Layout::Shared)
    }

    pub fn with_layout(stress: bool, layout: Layout) -> Self {
        Self::with_policy(
            if stress {
                GcPolicy::Stress
            } else {
                GcPolicy::Manual
            },
            layout,
        )
    }

    pub fn with_policy(policy: GcPolicy, layout: Layout) -> Self {
        Self {
            roots: Roots::default(),
            heap: Heap::new(layout),
            policy,
            next_collection: policy.limit(0),
            peak_objects: 0,
            collections: 0,
            reclaimed: 0,
        }
    }

    pub fn stats(&self) -> GcHeapStats {
        GcHeapStats {
            objects: self.heap.len(),
            peak_objects: self.peak_objects,
            table_bytes: self.heap.table_bytes(),
            collections: self.collections,
            reclaimed: self.reclaimed,
            next_collection: self.next_collection,
        }
    }

    pub(crate) fn poll(&mut self, handoff: Value) -> Result<()> {
        if self.policy == GcPolicy::Stress {
            self.collect(handoff)?;
        }
        Ok(())
    }

    pub fn collect(&mut self, handoff: Value) -> Result<usize> {
        let n = self.heap.collect(&self.roots, handoff)?;
        self.next_collection = self.policy.limit(self.heap.len());
        if let Some(limit) = self.next_collection {
            self.heap.trim_after_burst(limit);
        }
        self.collections = self.collections.saturating_add(1);
        self.reclaimed = self.reclaimed.saturating_add(n);
        Ok(n)
    }

    /// Operands must already be protected. Insert revalidates all outgoing
    /// edges after the poll. Publish the result before the next poll.
    pub fn alloc(&mut self, obj: Object) -> Result<Id> {
        // Collect before insertion, never between returning an ID and its
        // publication. No loop: even an entirely live heap must make progress.
        if self
            .next_collection
            .is_some_and(|limit| self.heap.len() >= limit)
        {
            self.collect(Value::Unit)?;
        } else {
            self.poll(Value::Unit)?;
        }
        // Attribute native work to its nearest guest caller.
        let typed = self
            .roots
            .stack
            .iter()
            .rev()
            .find_map(|scope| match scope.kind {
                Kind::Typed { .. } => Some(true),
                Kind::Dynamic => Some(false),
                Kind::Native | Kind::Host => None,
            })
            .unwrap_or(false);
        let id = self.heap.insert(obj, typed)?;
        self.peak_objects = self.peak_objects.max(self.heap.len());
        Ok(id)
    }

    pub fn slots(&mut self) -> &mut Vec<Value> {
        self.roots.stack.last_mut().unwrap().slots.uniform_mut()
    }

    /// A single exit path covers successful return, guest error and failed
    /// entry. The handoff root bridges frame removal and the caller's write.
    pub fn enter(
        &mut self,
        scope: Scope,
        body: impl FnOnce(&mut Self) -> Result<Value>,
    ) -> Result<Value> {
        self.push(scope)?;
        let result = body(self);
        self.leave(result)
    }

    // Explicit continuations use the same root transitions as Rust calls.
    pub fn push(&mut self, scope: Scope) -> Result<()> {
        self.roots.stack.push(scope);
        if let Err(error) = self.poll(Value::Unit) {
            self.roots.stack.pop();
            return Err(error);
        }
        Ok(())
    }

    pub fn leave(&mut self, result: Result<Value>) -> Result<Value> {
        self.roots.stack.pop();
        self.poll(result.as_ref().copied().unwrap_or(Value::Unit))?;
        result
    }

    /// Owned data only. Snapshots cannot extend the lifetime of guest objects.
    pub fn snapshot(&self) -> Result<Json> {
        let marks = self.heap.mark(&self.roots, Value::Unit)?;
        let scopes: Vec<_> = self.roots.stack.iter().map(|scope| {
            json!({"kind":scope.kind.name(), "name":scope.name, "slots":scope.slots.len()})
        }).collect();
        let mut roots = Vec::new();
        self.roots.visit(Value::Unit, |name, id| {
            roots.push(json!({"name":name.to_string(),"id":id.to_string()}));
            Ok(())
        })?;
        let nodes: Vec<_> = self
            .heap
            .objects()
            .map(|(id, obj)| {
                let edges: Vec<_> = obj
                    .edges()
                    .map(|(field, to)| json!({"field":field.to_string(),"to":to.to_string()}))
                    .collect();
                json!({"id":id.to_string(),"kind":obj.kind(),"edges":edges,"path":marks.path(id)})
            })
            .collect();
        Ok(json!({
            "scopes": scopes, "roots": roots, "objects": nodes,
            "collections": self.collections, "reclaimed": self.reclaimed
        }))
    }
}

#[cfg(test)]
mod tests {
    use super::super::heap::Fault;
    use super::*;

    fn automatic(min: usize) -> Store {
        Store::with_policy(
            GcPolicy::Automatic {
                min_objects: NonZeroUsize::new(min).unwrap(),
            },
            Layout::Shared,
        )
    }

    #[test]
    fn failed_mark_does_not_advance_the_schedule_or_insert() -> Result<()> {
        let mut vm = automatic(1);
        let dead = vm.alloc(Object::List(vec![]))?;
        let foreign = Store::new(false).alloc(Object::List(vec![]))?;
        vm.roots.globals.insert("invalid", Value::Ref(foreign));
        let before = vm.stats();
        assert_eq!(vm.alloc(Object::List(vec![])), Err(Fault::Foreign(foreign)));
        assert_eq!(vm.stats(), before);
        vm.heap.get(dead)?;
        vm.roots.globals.clear();
        vm.alloc(Object::List(vec![]))?;
        assert!(matches!(vm.heap.get(dead), Err(Fault::Stale(_))));
        assert_eq!(vm.collections, 1);
        Ok(())
    }

    #[test]
    fn burst_trim_waits_for_tail_and_preserves_live_ids() -> Result<()> {
        let mut vm = automatic(2);
        vm.push(Scope::new(Kind::Host, "keep", vec![]))?;
        for _ in 0..64 {
            let id = vm.alloc(Object::List(vec![]))?;
            vm.slots().push(Value::Ref(id));
        }
        let first = vm.slots()[0].id();
        let last = vm.slots()[63].id();
        let table = vm.heap.table_bytes();
        vm.slots().retain(|v| v.id() == first || v.id() == last);
        assert_eq!(vm.collect(Value::Unit)?, 62);
        assert!(vm.heap.table_bytes() >= table);
        vm.heap.get(last)?;
        vm.slots().truncate(1);
        assert_eq!(vm.collect(Value::Unit)?, 1);
        assert!(vm.heap.table_bytes() < table);
        vm.heap.get(first)?;
        assert!(matches!(vm.heap.get(last), Err(Fault::Stale(_))));
        assert_eq!(vm.stats().next_collection, Some(2));
        assert_eq!(
            GcPolicy::Automatic {
                min_objects: NonZeroUsize::MIN
            }
            .limit(usize::MAX),
            Some(usize::MAX)
        );
        Ok(())
    }
}
