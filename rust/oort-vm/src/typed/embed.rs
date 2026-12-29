//! Host calls on trusted linked bundles. No CLI or file I/O.
use super::stats::{ExecutionStats, Meter};
pub use super::TypedType as Type;
use super::{decode, value::TypedValue, TypedModule, TypedVm};
use num_bigint::BigInt;
use std::cell::RefCell;
use std::fmt;
use std::rc::{Rc, Weak};

/// Owned host data. Int is never narrowed to a machine word.
#[derive(Debug, Clone, PartialEq)]
pub enum Value {
    Unit,
    Bool(bool),
    Int(BigInt),
    Float(f64),
    String(String),
    List(Vec<Value>),
    Tuple(Vec<Value>),
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Signature {
    pub params: Vec<Type>,
    pub result: Type,
}

impl Type {
    #[cfg(feature = "typed-gc")]
    fn is_gc_host_type(&self) -> bool {
        match self {
            Self::Int => true,
            Self::List(element) => element.is_gc_host_type(),
            _ => false,
        }
    }

    /// Other types can occur in code but cannot cross this boundary.
    pub fn is_host_type(&self) -> bool {
        match self {
            Self::Int | Self::Bool | Self::Float | Self::Unit | Self::String => true,
            Self::List(t) => t.is_host_type(),
            Self::Tuple(ts) => ts.iter().all(Self::is_host_type),
            _ => false,
        }
    }
}

/// Only the linker may assign function indices.
#[derive(Debug)]
pub struct Export {
    pub name: String,
    pub signature: Signature,
    pub abi_hash: i64,
    index: usize,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ErrorKind {
    Load,
    Initialize,
    MissingExport,
    UnsupportedType,
    Signature,
    WrongInstance,
    Argument,
    Runtime,
    Result,
}

#[derive(Debug)]
pub struct Error {
    pub kind: ErrorKind,
    pub module: String,
    pub function: String,
    /// Includes the argument path or the VM diagnostic with source and stack.
    pub message: String,
}

impl fmt::Display for Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        if self.module.is_empty() {
            return write!(f, "{:?}: {}", self.kind, self.message);
        }
        write!(
            f,
            "{}::{} ({:?}): {}",
            self.module, self.function, self.kind, self.message
        )
    }
}
impl std::error::Error for Error {}

struct Image {
    id: String,
    code: TypedModule,
    exports: Vec<Export>,
}

/// Immutable code shared by instances on the current thread.
/// Only load trusted compiler output. This is not a bytecode sandbox.
#[derive(Clone)]
pub struct Module(Rc<Image>);

impl Module {
    pub fn load(bytes: &[u8]) -> Result<Self, Error> {
        let load_error = |message| Error {
            kind: ErrorKind::Load,
            module: String::new(),
            function: String::new(),
            message,
        };
        let (code, interface) = decode::decode_bundle(bytes).map_err(load_error)?;
        Ok(Self::from_decoded(code, interface))
    }

    fn from_decoded(code: TypedModule, interface: decode::Interface) -> Self {
        let exports = interface
            .exports
            .into_iter()
            .map(|(index, abi_hash)| {
                let proto = &code.functions[index];
                Export {
                    name: proto.name.clone(),
                    index,
                    abi_hash,
                    signature: Signature {
                        params: proto.param_types.clone(),
                        result: proto.ret_type.clone(),
                    },
                }
            })
            .collect();
        Self(Rc::new(Image {
            id: interface.module_id,
            code,
            exports,
        }))
    }

    pub fn id(&self) -> &str {
        &self.0.id
    }
    pub fn exports(&self) -> &[Export] {
        &self.0.exports
    }

    /// Initialize once. An error drops the unpublished VM, never exposing partial state.
    pub fn instantiate(&self) -> Result<Instance, Error> {
        self.instance(TypedVm::embedded(&self.0.code))
    }

    /// Experimental tracing heap. Checks the entire trusted module before main.
    /// Accepts Int and recursively nested lists of Int. Call
    /// [Instance::collect_garbage] between calls to reclaim unreachable objects.
    /// There is no automatic collection, including within a long-running call.
    #[cfg(feature = "typed-gc")]
    pub fn instantiate_with_gc(&self) -> Result<Instance, Error> {
        self.instantiate_with_gc_policy(crate::GcPolicy::Manual)
    }

    /// Select a tracing policy before module initialization. The same
    /// value-copy boundary as [Self::instantiate_with_gc] applies.
    #[cfg(feature = "typed-gc")]
    pub fn instantiate_with_gc_policy(&self, policy: crate::GcPolicy) -> Result<Instance, Error> {
        self.instance(TypedVm::embedded_gc(&self.0.code, policy, None))
    }

    fn instance(&self, initialized: Result<TypedVm, String>) -> Result<Instance, Error> {
        let vm = initialized.map_err(|msg| self.error(ErrorKind::Initialize, "<main>", msg))?;
        Ok(Instance {
            module: self.clone(),
            token: Rc::new(()),
            vm,
        })
    }

    fn error(&self, kind: ErrorKind, function: &str, message: String) -> Error {
        Error {
            kind,
            module: self.0.id.clone(),
            function: function.into(),
            message,
        }
    }
}

/// Object counts for one explicit collection, excluding unused heap capacity.
#[cfg(feature = "typed-gc")]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct GcStats {
    pub reclaimed: usize,
    pub live: usize,
}

/// Independent mutable globals, caches and call frames. Drop to release.
pub struct Instance {
    module: Module,
    token: Rc<()>,
    vm: TypedVm,
}

/// Instance-local handle. It does not keep the instance alive.
#[derive(Debug, Clone)]
pub struct Function {
    owner: Weak<()>,
    export: usize,
}

impl Instance {
    /// Observe the heap without collecting. Returns `None` for Rc instances.
    #[cfg(feature = "typed-gc")]
    pub fn gc_heap_stats(&self) -> Option<crate::GcHeapStats> {
        self.vm.gc_heap_stats()
    }

    /// Collect while the host owns the idle instance. The default Rc instance
    /// returns `Ok(None)`. Managed instances return counts for this sweep.
    #[cfg(feature = "typed-gc")]
    pub fn collect_garbage(&mut self) -> Result<Option<GcStats>, Error> {
        self.vm
            .collect_garbage()
            .map_err(|msg| self.module.error(ErrorKind::Runtime, "<gc>", msg))
    }

    fn diagnostic(&self, exp: &Export, kind: ErrorKind, message: String) -> Error {
        let proto = &self.module.0.code.functions[exp.index];
        let message = match proto.positions.first() {
            Some(pos) => format!(
                "{}:{}:{}: {message}",
                proto.filename,
                pos.line,
                pos.column + 1
            ),
            None => message,
        };
        self.module.error(kind, &exp.name, message)
    }

    /// Resolve a public function once, checking the full host signature.
    pub fn bind(&self, name: &str, expected: &Signature) -> Result<Function, Error> {
        let (export, exp) = self
            .module
            .exports()
            .iter()
            .enumerate()
            .find(|(_, e)| e.name == name)
            .ok_or_else(|| {
                self.module.error(
                    ErrorKind::MissingExport,
                    name,
                    "not a root function export".into(),
                )
            })?;
        let sig = &exp.signature;
        #[cfg(feature = "typed-gc")]
        if self.vm.uses_gc()
            && (!sig.result.is_gc_host_type() || !sig.params.iter().all(Type::is_gc_host_type))
        {
            return Err(self.diagnostic(
                exp,
                ErrorKind::UnsupportedType,
                format!("GC host calls support only Int and nested lists of Int, got {sig:?}"),
            ));
        }
        if !sig.result.is_host_type() || !sig.params.iter().all(Type::is_host_type) {
            return Err(self.diagnostic(
                exp,
                ErrorKind::UnsupportedType,
                format!("unsupported host signature {sig:?}"),
            ));
        }
        if sig != expected {
            return Err(self.diagnostic(
                exp,
                ErrorKind::Signature,
                format!("expected {expected:?}, exported {sig:?}"),
            ));
        }
        Ok(Function {
            owner: Rc::downgrade(&self.token),
            export,
        })
    }

    /// Copy arguments and results. Runtime errors do not roll back global writes.
    pub fn call(&mut self, function: &Function, args: &[Value]) -> Result<Value, Error> {
        let result = self.call_inner(function, args, &mut ());
        #[cfg(test)]
        self.vm.copy_exit();
        result
    }

    /// As `call`, resetting the counters on entry and retaining partial work on errors.
    /// Loading, initialization and binding are outside the measured interval.
    pub fn call_with_stats(
        &mut self,
        function: &Function,
        args: &[Value],
        stats: &mut ExecutionStats,
    ) -> Result<Value, Error> {
        *stats = ExecutionStats::default();
        let result = self.call_inner(function, args, stats);
        #[cfg(test)]
        self.vm.copy_exit();
        result
    }

    fn call_inner(
        &mut self,
        function: &Function,
        args: &[Value],
        meter: &mut impl Meter,
    ) -> Result<Value, Error> {
        if !function.owner.ptr_eq(&Rc::downgrade(&self.token)) {
            return Err(self.module.error(
                ErrorKind::WrongInstance,
                "<handle>",
                "foreign or expired function handle".into(),
            ));
        }
        let exp = &self.module.exports()[function.export];
        let params = &exp.signature.params;
        if args.len() != params.len() {
            return Err(self.diagnostic(
                exp,
                ErrorKind::Argument,
                format!("expected {} arguments, got {}", params.len(), args.len()),
            ));
        }
        #[cfg(feature = "typed-gc")]
        if self.vm.uses_gc()
            && (matches!(exp.signature.result, Type::List(_))
                || params.iter().any(|t| matches!(t, Type::List(_))))
        {
            return self
                .vm
                .invoke_with_lists(exp.index, args, &exp.signature, meter)
                .map_err(|(kind, message)| match kind {
                    ErrorKind::Runtime => self.module.error(kind, &exp.name, message),
                    _ => self.diagnostic(exp, kind, message),
                });
        }
        #[cfg(test)]
        let inputs = self.vm.copy_scope();
        let values = args
            .iter()
            .zip(params)
            .enumerate()
            .map(|(i, (v, t))| {
                copy_in(v, t, meter)
                    .map_err(|e| self.diagnostic(exp, ErrorKind::Argument, format!("arg[{i}]{e}")))
            })
            .collect::<Result<Vec<_>, _>>()?;
        #[cfg(test)]
        drop(inputs);
        let out = self
            .vm
            .invoke(exp.index, &values, meter)
            .map_err(|msg| self.module.error(ErrorKind::Runtime, &exp.name, msg))?;
        copy_out(&out, &exp.signature.result, meter)
            .map_err(|e| self.diagnostic(exp, ErrorKind::Result, format!("result{e}")))
    }
}

fn copy_in(v: &Value, t: &Type, meter: &mut impl Meter) -> Result<TypedValue, String> {
    meter.record(|s| s.input.checks += 1);
    let copied = match (v, t) {
        (Value::Unit, Type::Unit) => TypedValue::Unit,
        (Value::Bool(b), Type::Bool) => TypedValue::Bool(*b),
        (Value::Int(n), Type::Int) => TypedValue::Int(n.clone()),
        (Value::Float(n), Type::Float) => TypedValue::Float(*n),
        (Value::String(s), Type::String) => TypedValue::Str(Rc::from(s.as_str())),
        (Value::List(items), Type::List(element)) => {
            // The final length is known even though each conversion is fallible.
            let mut values = Vec::with_capacity(items.len());
            for (i, item) in items.iter().enumerate() {
                values.push(copy_in(item, element, meter).map_err(|e| format!("[{i}]{e}"))?);
            }
            TypedValue::List(Rc::new(RefCell::new(values)))
        }
        (Value::Tuple(items), Type::Tuple(types)) if items.len() == types.len() => {
            let items = items
                .iter()
                .zip(types)
                .enumerate()
                .map(|(i, (v, t))| copy_in(v, t, meter).map_err(|e| format!("[{i}]{e}")))
                .collect::<Result<_, _>>()?;
            TypedValue::Tuple(items)
        }
        _ => return Err(format!(": expected {t:?}, got {}", v.kind())),
    };
    meter.record(|s| s.input.copies += 1);
    #[cfg(test)]
    crate::root_audit::copied(&copied);
    Ok(copied)
}

impl Value {
    pub(super) fn kind(&self) -> &'static str {
        match self {
            Self::Unit => "Unit",
            Self::Bool(_) => "Bool",
            Self::Float(_) => "Float",
            Self::Int(_) => "Int",
            Self::String(_) => "String",
            Self::List(_) => "List",
            Self::Tuple(_) => "Tuple",
        }
    }
}

fn copy_out(v: &TypedValue, t: &Type, meter: &mut impl Meter) -> Result<Value, String> {
    meter.record(|s| s.output.checks += 1);
    let copied = match (v, t) {
        (TypedValue::Unit, Type::Unit) => Value::Unit,
        (TypedValue::Bool(b), Type::Bool) => Value::Bool(*b),
        (TypedValue::Int(n), Type::Int) => Value::Int(n.clone()),
        (TypedValue::Float(n), Type::Float) => Value::Float(*n),
        (TypedValue::Str(s), Type::String) => Value::String(s.to_string()),
        (TypedValue::List(items), Type::List(element)) => Value::List(
            items
                .borrow()
                .iter()
                .enumerate()
                .map(|(i, v)| copy_out(v, element, meter).map_err(|e| format!("[{i}]{e}")))
                .collect::<Result<_, _>>()?,
        ),
        (TypedValue::Tuple(items), Type::Tuple(types)) if items.len() == types.len() => {
            Value::Tuple(
                items
                    .iter()
                    .zip(types)
                    .enumerate()
                    .map(|(i, (v, t))| copy_out(v, t, meter).map_err(|e| format!("[{i}]{e}")))
                    .collect::<Result<_, _>>()?,
            )
        }
        _ => return Err(format!(": expected {t:?}")),
    };
    meter.record(|s| s.output.copies += 1);
    Ok(copied)
}

#[cfg(feature = "python")]
mod python;
#[cfg(all(test, feature = "python"))]
pub(crate) use python::_oort_boundary;

#[cfg(test)]
mod tests;
