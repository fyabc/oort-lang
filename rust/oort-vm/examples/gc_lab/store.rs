//! The only polling sites. A Rust local containing an Id never counts as a root.
use super::heap::{Heap, Id, Layout, Object, Result};
use super::roots::{Kind, Roots, Scope, Value};
use serde_json::{json, Value as Json};

pub struct Store {
    pub roots: Roots,
    pub heap: Heap,
    stress: bool,
    pub collections: usize,
    pub reclaimed: usize,
}

impl Store {
    pub fn new(stress: bool) -> Self {
        Self::with_layout(stress, Layout::Shared)
    }

    pub fn with_layout(stress: bool, layout: Layout) -> Self {
        Self {
            roots: Roots::default(),
            heap: Heap::new(layout),
            stress,
            collections: 0,
            reclaimed: 0,
        }
    }

    fn poll(&mut self, handoff: Value) -> Result<()> {
        if self.stress {
            self.collect(handoff)?;
        }
        Ok(())
    }

    pub fn collect(&mut self, handoff: Value) -> Result<usize> {
        let n = self.heap.collect(&self.roots, handoff)?;
        self.collections += 1;
        self.reclaimed += n;
        Ok(n)
    }

    /// Operands must already be protected. Insert revalidates all outgoing
    /// edges after the poll. Publish the result before the next poll.
    pub fn alloc(&mut self, obj: Object) -> Result<Id> {
        self.poll(Value::Unit)?;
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
        self.heap.insert(obj, typed)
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
