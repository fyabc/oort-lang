//! The collector visits tagged values and the sparse large-integer roots.
//! Both report logical register numbers, without consulting source types.
use super::super::heap::Fault;
use super::{Id, Result, Value};
use std::rc::Rc;

#[derive(Clone, Copy)]
pub enum Scalar {
    Int,
    Bool,
}

#[derive(Clone, Copy)]
enum Location {
    Tagged(u16),
    Scalar(u16, Scalar),
}

pub struct Plan {
    locations: Box<[Location]>,
    // Physical tagged index -> logical register, for root diagnostics.
    registers: Box<[u16]>,
}

impl Plan {
    pub fn new(kinds: impl Iterator<Item = Option<Scalar>>) -> Option<Rc<Self>> {
        let mut registers = Vec::new();
        let mut locations = Vec::new();
        for (reg, kind) in kinds.enumerate() {
            let reg = u16::try_from(reg).expect("registers are bounded by u16 register_count");
            let tagged = registers.len() as u16;
            locations.push(match kind {
                Some(kind) => Location::Scalar(reg - tagged, kind),
                None => {
                    registers.push(reg);
                    Location::Tagged(tagged)
                }
            });
        }
        (locations.len() != registers.len()).then(|| {
            Rc::new(Self {
                locations: locations.into(),
                registers: registers.into(),
            })
        })
    }
}

// Keep the ordinary Vec header small. Count the extra box in measurements.
pub enum Slots {
    Uniform(Vec<Value>),
    Split(Box<Split>),
}

pub struct Split {
    plan: Rc<Plan>,
    tagged: Box<[Value]>,
    // None means Unit unless this logical register has a large integer.
    // No i64 bit pattern is reserved. Small-only frames allocate no extra buffer.
    scalars: Box<[Option<i64>]>,
    big: Vec<(usize, Id)>,
}

impl Slots {
    pub fn new(count: usize, plan: Option<&Rc<Plan>>) -> Self {
        let Some(plan) = plan else {
            return Self::Uniform(vec![Value::Unit; count]);
        };
        assert_eq!(count, plan.locations.len());
        let tagged = plan.registers.len();
        Self::Split(Box::new(Split {
            plan: Rc::clone(plan),
            tagged: vec![Value::Unit; tagged].into(),
            scalars: vec![None; count - tagged].into(),
            big: Vec::new(),
        }))
    }

    pub fn uniform_mut(&mut self) -> &mut Vec<Value> {
        match self {
            Self::Uniform(values) => values,
            Self::Split(_) => panic!("split registers require logical access"),
        }
    }

    pub fn len(&self) -> usize {
        match self {
            Self::Uniform(values) => values.len(),
            Self::Split(s) => s.plan.locations.len(),
        }
    }

    pub fn read(&self, reg: usize) -> Value {
        match self {
            Self::Uniform(values) => values[reg],
            Self::Split(s) => match s.plan.locations[reg] {
                Location::Tagged(i) => s.tagged[i as usize],
                Location::Scalar(i, kind) => match (kind, s.scalars[i as usize]) {
                    (_, None) => s
                        .big
                        .iter()
                        .find(|(r, _)| *r == reg)
                        .map_or(Value::Unit, |(_, id)| Value::Big(*id)),
                    (Scalar::Int, Some(n)) => Value::Int(n),
                    (Scalar::Bool, Some(n)) => Value::Bool(n != 0),
                },
            },
        }
    }

    pub fn write(&mut self, reg: usize, value: Value) -> Result<()> {
        match self {
            Self::Uniform(values) => values[reg] = value,
            Self::Split(s) => match s.plan.locations[reg] {
                Location::Tagged(i) => s.tagged[i as usize] = value,
                Location::Scalar(i, kind) => {
                    // Validate before changing either part of the register.
                    let small = match (kind, value) {
                        (Scalar::Int, Value::Big(_)) => None,
                        (_, Value::Unit) => None,
                        (Scalar::Int, Value::Int(n)) => Some(n),
                        (Scalar::Bool, Value::Bool(b)) => Some(i64::from(b)),
                        _ => return Err(Fault::Boundary(format!("wrong value for scalar R{reg}"))),
                    };
                    if let Some(pos) = s.big.iter().position(|(r, _)| *r == reg) {
                        s.big.swap_remove(pos);
                    }
                    if let Value::Big(id) = value {
                        s.big.push((reg, id));
                    }
                    s.scalars[i as usize] = small;
                }
            },
        }
        Ok(())
    }

    pub fn tagged(&self) -> &[Value] {
        match self {
            Self::Uniform(values) => values,
            Self::Split(s) => &s.tagged,
        }
    }

    pub fn references(&self) -> impl Iterator<Item = (usize, Id)> + '_ {
        let big: &[(usize, Id)] = match self {
            Self::Uniform(_) => &[],
            Self::Split(s) => &s.big,
        };
        self.tagged()
            .iter()
            .enumerate()
            .filter_map(|(i, v)| {
                let id = v.reference()?;
                let reg = match self {
                    Self::Uniform(_) => i,
                    Self::Split(s) => s.plan.registers[i] as usize,
                };
                Some((reg, id))
            })
            .chain(big.iter().copied())
    }
}
