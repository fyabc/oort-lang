//! Per-instance resolution of LOAD_G. No guest values or argument checks
//! belong here. Both paths validate the same names before initialization.
use super::*;
use std::cell::Cell;
use std::rc::Rc;

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub(super) enum Dispatch {
    #[default]
    Named,
    Indexed,
}

#[derive(Clone, Copy)]
pub(super) enum Target {
    Function(usize),
    // The location is stable. Its contents (including closures) are not.
    Global(&'static str),
}

pub(super) struct Bindings {
    pub imports: Table<usize>,
    pub typed: Table<Target>,
    plans: Vec<Option<Rc<Plan>>>,
}

enum Lookup<T> {
    Named(HashMap<String, T>),
    // Each prototype has its own constant pool. Empty rows need no allocation.
    Indexed(Vec<Vec<Option<T>>>),
}

pub(super) struct Table<T> {
    lookup: Lookup<T>,
    reads: Cell<usize>,
}

fn name(constants: &[Constant], bx: usize) -> Result<&str> {
    match constants.get(bx) {
        Some(Constant::Str(name)) => Ok(name),
        _ => Err(Fault::Guest("invalid global name")),
    }
}

impl<T: Copy> Table<T> {
    fn build<'a>(
        mode: Dispatch,
        names: HashMap<String, T>,
        opcode: u32,
        protos: impl Iterator<Item = (&'a str, &'a [u32], &'a [Constant])>,
    ) -> Result<Self> {
        let mut rows = Vec::new();
        for (proto, code, constants) in protos {
            let mut row = Vec::new();
            for &word in code {
                if word >> 24 != opcode {
                    continue;
                }
                let bx = (word & 0xffff) as usize;
                let key = name(constants, bx)?;
                let target = *names
                    .get(key)
                    .ok_or_else(|| Fault::Boundary(format!("unbound global '{key}' in {proto}")))?;
                if mode == Dispatch::Indexed {
                    if row.is_empty() {
                        row.resize(constants.len(), None);
                    }
                    row[bx] = Some(target);
                }
            }
            if mode == Dispatch::Indexed {
                rows.push(row);
            }
        }
        let lookup = match mode {
            Dispatch::Named => Lookup::Named(names),
            Dispatch::Indexed => Lookup::Indexed(rows),
        };
        Ok(Self {
            lookup,
            reads: Cell::new(0),
        })
    }

    pub fn load(&self, proto: usize, bx: usize, constants: &[Constant]) -> Result<T> {
        self.reads.set(self.reads.get() + 1);
        match &self.lookup {
            Lookup::Named(names) => names.get(name(constants, bx)?).copied(),
            Lookup::Indexed(rows) => rows
                .get(proto)
                .and_then(|row| row.get(bx))
                .copied()
                .flatten(),
        }
        .ok_or(Fault::Guest("missing binding"))
    }

    pub fn counts(&self) -> (usize, usize) {
        match self.lookup {
            Lookup::Named(_) => (self.reads.get(), 0),
            Lookup::Indexed(_) => (0, self.reads.get()),
        }
    }
}

// Plan once, independently of guest arguments. Capture cells always need
// tagged slots, even for a parameter whose declared type is Int.
fn plan(p: &TypedProto) -> Option<Rc<Plan>> {
    Plan::new(p.register_types.iter().enumerate().map(|(reg, ty)| {
        if p.cells.contains(&(reg as u16)) {
            return None;
        }
        match ty
            .map(|i| &p.types[i as usize])
            .or_else(|| p.param_types.get(reg))
        {
            Some(Type::Int) => Some(Scalar::Int),
            Some(Type::Bool) => Some(Scalar::Bool),
            _ => None,
        }
    }))
}

impl Bindings {
    pub fn slots(&self, index: usize, count: u16) -> Slots {
        Slots::new(
            count as usize,
            self.plans.get(index).and_then(Option::as_ref),
        )
    }

    pub fn build(
        image: &Image,
        mode: Dispatch,
        storage: Storage,
        exports: HashMap<String, usize>,
    ) -> Result<Self> {
        let imports = Table::build(
            mode,
            exports,
            d::LOAD_G,
            image
                .caller
                .functions
                .iter()
                .map(|p| (p.name.as_str(), p.code.as_slice(), p.constants.as_slice())),
        )?;
        let mut names = HashMap::from([
            ("shared".to_owned(), Target::Global(SHARED)),
            ("saved".to_owned(), Target::Global(SAVED)),
        ]);
        for (index, p) in image.core.functions.iter().enumerate() {
            if names
                .insert(p.name.clone(), Target::Function(index))
                .is_some()
            {
                return Err(Fault::Boundary(format!(
                    "duplicate typed name '{}'",
                    p.name
                )));
            }
        }
        // The initializer occupies the last row, after all function indices.
        let typed = Table::build(
            mode,
            names,
            t::LOAD_G,
            image
                .core
                .functions
                .iter()
                .chain([&image.core.main])
                .map(|p| (p.name.as_str(), p.code.as_slice(), p.constants.as_slice())),
        )?;
        let plans = match storage {
            Storage::Uniform => Vec::new(),
            Storage::Specialized => image
                .core
                .functions
                .iter()
                .chain([&image.core.main])
                .map(|p| plan(p))
                .collect(),
        };
        Ok(Self {
            imports,
            typed,
            plans,
        })
    }
}
