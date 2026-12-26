//! Physical frame storage. The collector only needs the tagged values and
//! their logical register numbers. It never interprets source types.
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
    // None is the physical Unit used for uninitialized and branch-result
    // registers. No integer bit pattern is reserved as a sentinel.
    scalars: Box<[Option<i64>]>,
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
                    (_, None) => Value::Unit,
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
                    s.scalars[i as usize] = match (kind, value) {
                        (_, Value::Unit) => None,
                        (Scalar::Int, Value::Int(n)) => Some(n),
                        (Scalar::Bool, Value::Bool(b)) => Some(i64::from(b)),
                        _ => return Err(Fault::Boundary(format!("wrong value for scalar R{reg}"))),
                    };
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
        self.tagged().iter().enumerate().filter_map(|(i, v)| {
            let Value::Ref(id) = v else { return None };
            let reg = match self {
                Self::Uniform(_) => i,
                Self::Split(s) => s.plan.registers[i] as usize,
            };
            Some((reg, *id))
        })
    }
}
