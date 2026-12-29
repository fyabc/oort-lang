//! Test-only shadow roots for the real Rc interpreters. A reference which
//! disappears at a poll and later comes back would be dangling under GC.
//! Keep only weak identities, and read mutable edges anew on every walk.
use std::cell::RefCell;
use std::collections::{HashMap, HashSet, VecDeque};
use std::rc::{Rc, Weak};

use crate::typed::TypedValue as T;
use crate::vm::Value as D;

#[cfg(feature = "python")]
mod python;
#[cfg(feature = "python")]
pub(crate) use python::packing;

#[derive(Clone)]
struct Node {
    key: usize,
    kind: &'static str,
    expand: Rc<dyn Fn(&mut Links)>,
}

#[derive(Default)]
pub(crate) struct Links(Vec<(String, Node)>);

impl Links {
    fn add<A: ?Sized + 'static>(
        &mut self,
        label: &str,
        kind: &'static str,
        rc: &Rc<A>,
        children: fn(&A, &mut Links),
    ) {
        let weak = Rc::downgrade(rc);
        let key = Rc::as_ptr(rc).cast::<()>() as usize;
        let expand = Rc::new(move |out: &mut Links| {
            let live = weak
                .upgrade()
                .expect("registered root was dropped before scope exit");
            children(&live, out);
        });
        self.0.push((label.to_owned(), Node { key, kind, expand }));
    }

    pub fn typed_slots(&mut self, slots: &[T]) {
        for (i, v) in slots.iter().enumerate() {
            self.typed(&format!("R{i}"), v);
        }
    }

    pub fn typed(&mut self, label: &str, v: &T) {
        match v {
            T::List(x) | T::Set(x) => self.add(
                label,
                if matches!(v, T::List(_)) {
                    "list"
                } else {
                    "set"
                },
                x,
                |items, out| out.typed_slots(&items.borrow_mut()),
            ),
            T::Tuple(x) => self.add(label, "tuple", x, |items, out| out.typed_slots(items)),
            T::Dict(x) => self.add(label, "dict", x, |dict, out| {
                for (k, v) in dict.borrow_mut().iter() {
                    out.typed("key", k);
                    out.typed("value", v);
                }
            }),
            T::Adt(x) => self.add(label, "adt", x, |adt, out| out.typed_slots(&adt.payload)),
            T::Iterator(x) => self.add(label, "iterator", x, |it, out| {
                out.typed_slots(it.borrow_mut().snapshot())
            }),
            T::Object(x) | T::Bound(x, _) => self.add(label, "object", x, |obj, out| {
                for (name, v) in obj.slots.borrow_mut().iter() {
                    out.typed(name, v);
                }
            }),
            T::Cell(x) => self.add(label, "cell", x, |cell, out| {
                out.typed("contents", &cell.borrow_mut())
            }),
            T::Closure(x) => self.add(label, "closure", x, |f, out| {
                out.typed_slots(&f.snapshot);
                if let Some(p) = &f.parent {
                    out.typed("parent", &T::Closure(p.clone()));
                }
            }),
            T::GcCell(_)
            | T::GcClosure(_)
            | T::GcList(_)
            | T::GcIterator(_)
            | T::GcAdt(_)
            | T::GcObject(_)
            | T::GcBound(..) => {
                unreachable!("managed frames trace their own roots")
            }
            T::Unit
            | T::Bool(_)
            | T::Int(_)
            | T::Float(_)
            | T::Str(_)
            | T::Native(_)
            | T::Function(_) => {}
        }
    }

    pub fn dynamic_slots(&mut self, slots: &[D]) {
        for (i, v) in slots.iter().enumerate() {
            self.dynamic(&format!("R{i}"), v);
        }
    }

    pub fn dynamic(&mut self, label: &str, v: &D) {
        match v {
            D::List(x) | D::Set(x) => self.add(
                label,
                if matches!(v, D::List(_)) {
                    "list"
                } else {
                    "set"
                },
                x,
                |items, out| out.dynamic_slots(&items.borrow_mut()),
            ),
            D::Tuple(x) => self.add(label, "tuple", x, |items, out| out.dynamic_slots(items)),
            D::Dict(x) => self.add(label, "dict", x, |dict, out| {
                for (k, v) in dict.borrow_mut().iter() {
                    out.dynamic("key", k);
                    out.dynamic("value", v);
                }
            }),
            D::Adt(_, values) => self.dynamic_slots(values),
            D::Iterator(x) => self.add(label, "iterator", x, |it, out| {
                out.dynamic_slots(&it.borrow_mut().values)
            }),
            D::Type(x) => self.add(label, "class", x, |ty, out| {
                for (name, v) in ty.methods.borrow_mut().iter() {
                    out.dynamic(name, v);
                }
            }),
            D::Closure(x) => self.add(label, "method", x, |f, out| {
                if let Some(ty) = &f.defining_type {
                    out.dynamic("defining_type", &D::Type(ty.clone()));
                }
            }),
            D::Instance(x) => self.add(label, "instance", x, |obj, out| {
                out.dynamic("class", &D::Type(obj.ty.clone()));
                for (name, v) in obj.fields.borrow_mut().iter() {
                    out.dynamic(name, v);
                }
            }),
            D::BoundMethod(x) => self.add(label, "bound", x, |m, out| {
                out.dynamic("this", &m.this);
                out.dynamic("target", &m.target);
            }),
            D::Null
            | D::Bool(_)
            | D::Int(_)
            | D::Big(_)
            | D::Float(_)
            | D::Str(_)
            | D::Native(_) => {}
        }
    }
}

#[derive(Default)]
struct Report {
    polls: usize,
    kinds: HashSet<&'static str>,
    gaps: Vec<String>,
    samples: Vec<Sample>,
    allocations: HashMap<&'static str, usize>,
    missing_inputs: Vec<String>,
    unpublished: Vec<&'static str>,
}

impl Report {
    fn describe(&self, name: &str, omit: Option<&str>) {
        eprintln!(
            "{name} omit={omit:?}    {} polls, {} allocations, {} gaps, {} missing inputs, {} unpublished",
            self.polls,
            self.allocations.values().sum::<usize>(),
            self.gaps.len(),
            self.missing_inputs.len(),
            self.unpublished.len()
        );
    }

    fn check(&self, name: &str) {
        assert!(self.gaps.is_empty(), "{name}: {:?}", self.gaps);
        assert!(
            self.missing_inputs.is_empty(),
            "{name}: {:?}",
            self.missing_inputs
        );
        assert!(
            self.unpublished.is_empty(),
            "{name}: {:?}",
            self.unpublished
        );
    }

    // T6 counts logical allocations independently at the instruction level.
    fn typed_counts(&self) -> crate::Allocations {
        let n = |site: &str| self.allocations.get(site).copied().unwrap_or(0) as u64;
        crate::Allocations {
            lists: n("typed.list") + n("typed.slice_list") + n("typed.concat") + n("typed.sorted"),
            tuples: n("typed.tuple") + n("typed.slice_tuple"),
            sets: n("typed.set") + n("typed.set_op"),
            dicts: n("typed.dict"),
            adts: n("typed.adt"),
            objects: n("typed.object"),
            iterators: n("typed.iterator"),
            closures: n("typed.closure"),
            cells: n("typed.cell") + n("typed.fresh_cell"),
        }
    }
}

struct Sample {
    point: &'static str,
    scopes: Vec<String>,
    paths: Vec<String>,
    // Before graph deduplication, including globals also held by a register.
    globals: Vec<(usize, usize)>, // (instance number, object identity)
}

pub(crate) trait GlobalRoots {
    fn visit(&self, links: &mut Links);
}

#[derive(Default)]
struct Audit {
    scopes: Vec<(String, Links)>,
    dynamic_globals: Links,
    instances: Vec<(usize, Weak<dyn GlobalRoots>)>,
    next_instance: usize,
    pending: Option<(&'static str, Node)>,
    // Keep the Weak control blocks until the end to distinguish address reuse.
    known: HashMap<usize, Node>,
    live: HashSet<usize>,
    omit: Option<&'static str>,
    report: Report,
}

impl Audit {
    fn walk(&mut self, point: &'static str, extra: Links) {
        let mut queue = VecDeque::new();
        for (i, (name, links)) in self.scopes.iter().enumerate() {
            if self.omit == Some(name.as_str())
                || (self.omit == Some("suspended") && i + 1 < self.scopes.len())
                || (self.omit == Some("partial class")
                    && point == "dynamic.method"
                    && name == "build class")
            {
                continue;
            }
            for (label, node) in &links.0 {
                queue.push_back((format!("{name}[{i}].{label}"), node.clone()));
            }
        }
        queue.extend(self.dynamic_globals.0.iter().cloned());
        // A suspended or idle VM need not poll again before another VM
        // allocates. Read its actual slots, not a copy of its last poll.
        let mut globals = Vec::new();
        let omit_outer = self.omit == Some("outer globals")
            && point == "typed.list"
            && self.scopes.iter().skip(1).any(|(name, _)| name == "host");
        self.instances.retain(|(id, weak)| {
            let Some(table) = weak.upgrade() else {
                return false;
            };
            if !omit_outer || *id != 0 {
                let mut links = Links::default();
                table.visit(&mut links);
                for (name, node) in links.0 {
                    globals.push((*id, node.key));
                    queue.push_back((format!("instance[{id}].{name}"), node));
                }
            }
            true
        });
        queue.extend(
            extra
                .0
                .into_iter()
                .filter(|(name, _)| self.omit != Some(name.as_str())),
        );
        let mut live = HashSet::new();
        let mut paths = Vec::new();
        while let Some((path, node)) = queue.pop_front() {
            if !live.insert(node.key) {
                continue;
            }
            let path = format!("{path}/{}", node.kind);
            self.report.kinds.insert(node.kind);
            if self.known.contains_key(&node.key) && !self.live.contains(&node.key) {
                self.report.gaps.push(format!("{point} {path}"));
            }
            self.known.entry(node.key).or_insert_with(|| node.clone());
            let mut children = Links::default();
            (node.expand)(&mut children);
            for (field, child) in children.0 {
                queue.push_back((format!("{path}.{field}"), child));
            }
            paths.push(path);
        }
        // The constructor's temporary must be published before the next
        // poll. Checking its identity must not itself make it reachable.
        if let Some((site, node)) = self.pending.take() {
            if !live.contains(&node.key) {
                self.report.unpublished.push(site);
            }
        }
        self.live = live;
        self.report.polls += 1;
        self.report.samples.push(Sample {
            point,
            scopes: self.scopes.iter().map(|(name, _)| name.clone()).collect(),
            paths,
            globals,
        });
    }
}

// Synchronous test runs only. No hook or thread-local in non-test builds.
thread_local! {
    static ACTIVE:RefCell<Option<Audit>>=const { RefCell::new(None) };
}

pub(crate) struct Scope(Option<usize>);
impl Drop for Scope {
    fn drop(&mut self) {
        if let Some(depth) = self.0 {
            ACTIVE.with_borrow_mut(|a| {
                let stack = &mut a.as_mut().unwrap().scopes;
                assert_eq!(stack.len(), depth);
                stack.pop();
            });
        }
    }
}

pub(crate) fn register(name: &str, roots: impl FnOnce(&mut Links)) -> Scope {
    Scope(ACTIVE.with_borrow_mut(|a| {
        a.as_mut().map(|audit| {
            let mut links = Links::default();
            roots(&mut links);
            audit.scopes.push((name.to_owned(), links));
            audit.scopes.len()
        })
    }))
}

pub(crate) fn track(table: &Rc<impl GlobalRoots + 'static>) {
    ACTIVE.with_borrow_mut(|a| {
        let Some(audit) = a else { return };
        let weak = Rc::downgrade(table);
        let weak: Weak<dyn GlobalRoots> = weak;
        if !audit.instances.iter().any(|(_, old)| old.ptr_eq(&weak)) {
            audit.instances.push((audit.next_instance, weak));
            audit.next_instance += 1;
        }
    });
}

pub(crate) fn typed_poll(point: &'static str, result: Option<&T>) {
    ACTIVE.with_borrow_mut(|a| {
        if let Some(audit) = a {
            let mut links = Links::default();
            if let Some(value) = result {
                links.typed("return", value);
            }
            audit.walk(point, links);
        }
    });
}

pub(crate) fn poll(
    point: &'static str,
    globals: impl FnOnce(&mut Links),
    extra: impl FnOnce(&mut Links),
) {
    ACTIVE.with_borrow_mut(|a| {
        if let Some(audit) = a {
            audit.dynamic_globals.0.clear();
            globals(&mut audit.dynamic_globals);
            let mut links = Links::default();
            extra(&mut links);
            audit.walk(point, links);
            // A later typed run must not revisit the dynamic CLI's last snapshot.
            if point == "main exit" {
                audit.dynamic_globals.0.clear();
            }
        }
    });
}

pub(crate) fn before_alloc(site: &'static str) {
    ACTIVE.with_borrow_mut(|a| {
        if let Some(audit) = a {
            // Dynamic STORE_G never allocates. Typed globals are reread by walk.
            audit.walk(site, Links::default());
            *audit.report.allocations.entry(site).or_default() += 1;
        }
    });
}

pub(crate) trait Allocation {
    fn link(&self, links: &mut Links);
}

impl Allocation for T {
    fn link(&self, links: &mut Links) {
        links.typed("new", self);
    }
}
impl Allocation for D {
    fn link(&self, links: &mut Links) {
        links.dynamic("new", self);
    }
}
impl Allocation for Rc<crate::vm::TypeObj> {
    fn link(&self, links: &mut Links) {
        links.dynamic("new", &D::Type(self.clone()));
    }
}

pub(crate) fn allocated(site: &'static str, value: &impl Allocation) {
    ACTIVE.with_borrow_mut(|a| {
        if let Some(audit) = a {
            let mut links = Links::default();
            value.link(&mut links);
            assert_eq!(links.0.len(), 1, "{site} must create one guest object");
            let (_, node) = links.0.pop().unwrap();
            // Read the actual payload after construction, then check each
            // child against the pre-allocation mark, before publishing it.
            (node.expand)(&mut links);
            for (field, child) in links.0 {
                if !audit.live.contains(&child.key) {
                    audit
                        .report
                        .missing_inputs
                        .push(format!("{site}.{field}/{}", child.kind));
                }
            }
            assert!(audit.pending.replace((site, node)).is_none());
        }
    });
}

// During copy_in the guest cannot execute. Keep the completed subtrees
// visible until the whole argument vector is handed to invoke or discarded.
pub(crate) fn copied(value: &T) {
    ACTIVE.with_borrow_mut(|a| {
        if let Some(audit) = a {
            let (scope, links) = audit.scopes.last_mut().unwrap();
            assert_eq!(scope, "copy_in");
            links.typed("partial", value);
            audit.walk("copy", Links::default());
        }
    });
}

fn observe<R>(omit: Option<&'static str>, body: impl FnOnce() -> R) -> (R, Report) {
    struct Reset;
    impl Drop for Reset {
        fn drop(&mut self) {
            ACTIVE.take();
        }
    }
    assert!(ACTIVE
        .replace(Some(Audit {
            omit,
            ..Audit::default()
        }))
        .is_none());
    let _reset = Reset;
    let result = body();
    let audit = ACTIVE.take().unwrap();
    assert!(audit.scopes.is_empty());
    assert!(audit.pending.is_none(), "missing final publication check");
    (result, audit.report)
}

#[test]
fn allocation_checks_cover_values_that_never_appear_at_instruction_boundaries() {
    let (_, report) = observe(None, || {
        // Neither the unregistered input nor the discarded result would
        // cause an ordinary gap: neither has ever been seen from a root.
        let item = T::List(Rc::new(RefCell::new(vec![])));
        let value = guest_alloc!("typed.list", T::List(Rc::new(RefCell::new(vec![item]))));
        poll("next", |_| {}, |_| {});
        drop(value);
    });
    assert!(report.gaps.is_empty());
    assert_eq!(report.missing_inputs, ["typed.list.R0/list"]);
    assert_eq!(report.unpublished, ["typed.list"]);
}

#[test]
fn suspension_holds_no_strong_reference_and_rereads_mutations() {
    let inner = Rc::new(RefCell::new(vec![]));
    let xs = Rc::new(RefCell::new(vec![T::List(inner.clone())]));
    let (_, report) = observe(None, || {
        let _guard = register("caller", |out| out.typed("R0", &T::List(xs.clone())));
        poll("before", |_| {}, |_| {});
        assert_eq!(Rc::strong_count(&xs), 1);
        assert_eq!(Rc::strong_count(&inner), 2);
        xs.borrow_mut().clear();
        poll("after", |_| {}, |_| {});
        xs.borrow_mut().push(T::List(inner.clone()));
        poll("unprotected", |_| {}, |_| {});
    });
    assert_eq!(report.samples[1].paths.len(), 1);
    assert_eq!(report.gaps.len(), 1);
}

#[test]
#[ignore = "run uv run --frozen python scripts/check_vm_roots.py to compile the fixtures"]
fn real_bytecode() {
    use crate::{Module, Program};
    let dir = std::path::PathBuf::from(std::env::var_os("OORT_AUDIT_FIXTURES").unwrap());
    let load = |name: &str| std::fs::read(dir.join(format!("{name}.obc"))).unwrap();
    let mut sites = HashSet::new();
    let mut run = |name: &str, omit| {
        let program = Program::from_bytes(&load(name)).unwrap();
        let typed = program.is_typed();
        let mut stats = crate::ExecutionStats::default();
        let (result, report) = observe(omit, || {
            if typed {
                program.run_with_stats(false, &mut stats)
            } else {
                program.run(false)
            }
        });
        report.describe(name, omit);
        if omit.is_none() {
            report.check(name);
            sites.extend(report.allocations.keys().copied());
            if typed {
                assert_eq!(report.typed_counts(), stats.allocations, "{name} T6 counts");
            }
        }
        assert_eq!(report.samples.last().unwrap().point, "main exit");
        assert!(report.samples.last().unwrap().scopes.is_empty());
        (result, report)
    };
    for (name, kinds) in [
        ("dynamic", &["class", "method", "instance", "bound"][..]),
        ("bound_key", &["object", "list"]),
        ("capturing_closures", &["closure", "cell"]),
        ("sets_dicts", &["dict", "set"]),
        ("adts", &["adt"]),
        ("collection_surface", &["tuple", "list", "set"]),
        ("ordering", &["list"]),
    ] {
        let (result, report) = run(name, None);
        result.unwrap();
        for kind in kinds {
            assert!(report.kinds.contains(kind), "{name} missing {kind}");
        }
        if name == "dynamic" {
            assert!(report
                .samples
                .iter()
                .any(|s| s.scopes.iter().any(|f| f == "__init__")
                    && s.paths.iter().any(|p| p.starts_with("constructor["))));
        }
    }
    let (result, negative) = run("dynamic", Some("partial class"));
    result.unwrap();
    assert!(negative
        .missing_inputs
        .iter()
        .any(|p| p == "dynamic.method.defining_type/class"));
    let (result, report) = run("iterator", None);
    assert_eq!(result.unwrap(), "312");
    assert!(report
        .samples
        .iter()
        .any(|s| s.paths.iter().any(|p| p.contains("/iterator.R2/list"))));
    let (faulty, negative) = run("iterator", Some("suspended"));
    assert_eq!(faulty.unwrap(), "312");
    assert!(negative.gaps.iter().any(|gap| gap.ends_with("/iterator")));
    let (result, report) = run("nested", None);
    assert_eq!(result.as_ref().unwrap(), "[[1], [2], [3]]");
    let paused = report
        .samples
        .iter()
        .filter(|s| {
            s.point == "key exit" && s.scopes.iter().filter(|n| *n == "native.sorted").count() == 2
        })
        .nth(2)
        .unwrap();
    assert_eq!(
        paused
            .paths
            .iter()
            .filter(|p| p.starts_with("native.sorted[") && p.ends_with("/list"))
            .count(),
        3
    );
    assert!(report
        .samples
        .iter()
        .any(|s| s.point == "call exit" && s.paths.iter().any(|p| p == "return/list")));
    let (faulty, negative) = run("nested", Some("native.sorted"));
    assert_eq!(faulty, result);
    assert!(negative
        .missing_inputs
        .iter()
        .any(|p| p.starts_with("typed.sorted.")));
    assert!(
        !negative.gaps.is_empty(),
        "dropping the native snapshot must be detected"
    );
    let (faulty, negative) = run("nested", Some("return"));
    assert_eq!(faulty, result);
    assert!(negative.unpublished.contains(&"typed.sorted"));
    assert!(
        !negative.gaps.is_empty(),
        "dropping return protection must be detected"
    );
    let (err, report) = run("error", None);
    assert!(err.unwrap_err().contains("zero"));
    assert!(report.samples.last().unwrap().paths.is_empty());

    check_coverage(&sites);
    let host = Module::load(&load("host")).unwrap();
    check_host(&host);
    check_instance_lifetimes(&host, &Module::load(&load("failed_init")).unwrap());
}

fn check_instance_lifetimes(module: &crate::Module, broken: &crate::Module) {
    let (_, report) = observe(None, || {
        let a = module.instantiate().unwrap();
        let b = module.instantiate().unwrap();
        // The failing initializer has already published a list in its own table.
        let err = broken.instantiate().err().unwrap();
        assert_eq!(err.kind, crate::ErrorKind::Initialize);
        typed_poll("after failure", None);
        drop(a);
        typed_poll("after first drop", None);
        let c = module.instantiate().unwrap();
        drop(b);
        typed_poll("after second drop", None);
        drop(c);
        typed_poll("after last drop", None);
    });
    report.describe("instance lifetimes", None);
    report.check("instance lifetimes");
    let exits: Vec<_> = report
        .samples
        .iter()
        .filter(|s| s.point == "main exit")
        .collect();
    assert_eq!(exits.len(), 4);
    let [(0, a), (1, b), (2, failed)] = exits[2].globals[..] else {
        panic!("missing root during failed initialization")
    };
    let [(1, kept), (3, c)] = exits[3].globals[..] else {
        panic!("lost instance or reused instance number")
    };
    assert_eq!(b, kept);
    assert_eq!(HashSet::from([a, b, failed, c]).len(), 4);
    let at = |point| report.samples.iter().find(|s| s.point == point).unwrap();
    assert_eq!(at("after failure").globals, [(0, a), (1, b)]);
    assert_eq!(at("after first drop").globals, [(1, b)]);
    assert_eq!(at("after second drop").globals, [(3, c)]);
    assert!(at("after last drop").paths.is_empty());
}

fn check_coverage(sites: &HashSet<&str>) {
    for site in [
        "dynamic.range",
        "dynamic.instance",
        "dynamic.function",
        "dynamic.iterator",
        "dynamic.class",
        "dynamic.method",
        "dynamic.bound",
        "typed.cell",
        "typed.fresh_cell",
        "typed.closure",
        "typed.object",
        "typed.adt",
        "typed.list",
        "typed.tuple",
        "typed.set",
        "typed.dict",
        "typed.iterator",
        "typed.slice_list",
        "typed.slice_tuple",
        "typed.set_op",
        "typed.concat",
        "typed.sorted",
    ] {
        assert!(sites.contains(site), "unexercised allocation site {site}");
    }
    eprintln!("{} allocation sites exercised", sites.len());
}

fn check_host(module: &crate::Module) {
    use crate::Value;
    let (_, host) = observe(None, || {
        let mut instance = module.instantiate().unwrap();
        let sig = &module
            .exports()
            .iter()
            .find(|e| e.name == "take")
            .unwrap()
            .signature;
        let f = instance.bind("take", sig).unwrap();
        let int = |n: i32| Value::Int(n.into());
        let args = |i| [Value::List(vec![Value::List(vec![int(4)])]), int(i)];
        let bad = Value::List(vec![Value::List(vec![int(4)]), Value::Unit]);
        instance.call(&f, &[bad, int(0)]).unwrap_err();
        instance.call(&f, &args(8)).unwrap_err();
        assert_eq!(
            instance.call(&f, &args(0)).unwrap(),
            Value::List(vec![int(7), int(4)])
        );
    });
    host.check("host");
    assert!(host
        .samples
        .iter()
        .any(|s| s.point == "copy" && s.paths.iter().any(|p| p.contains(".partial/list"))));
    let idle: Vec<_> = host.samples.iter().filter(|s| s.point == "idle").collect();
    assert_eq!(idle.len(), 3);
    assert!(idle
        .iter()
        .all(|s| s.scopes.is_empty() && s.paths == ["instance[0].global.base/list"]));
    assert_eq!(
        host.samples
            .iter()
            .filter(|s| s.point == "host exit")
            .count(),
        2
    );
    host.describe("host", None);
}
