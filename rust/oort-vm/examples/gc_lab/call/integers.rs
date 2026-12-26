//! Test-only representation. An Oort Int is either an immediate i64 or a
//! handle to a managed BigInt. Only the latter is visible to the collector.
use super::*;
use num_bigint::{BigInt, Sign};
use num_integer::Integer;
use num_traits::{ToPrimitive, Zero};
use std::borrow::Cow;
use Value::{Big, Bool};

pub(super) fn store(s: &mut Store, n: BigInt) -> Result<Value> {
    match n.to_i64() {
        Some(n) => Ok(Int(n)),
        None => Ok(Big(s.alloc(Object::Big(n))?)),
    }
}

pub(super) fn load(s: &Store, v: Value) -> Result<Cow<'_, BigInt>> {
    match v {
        Int(n) => Ok(Cow::Owned(n.into())),
        Big(id) => match s.heap.get(id)? {
            Object::Big(n) => Ok(Cow::Borrowed(n)),
            _ => Err(Fault::Guest("invalid big integer handle")),
        },
        _ => Err(Fault::Guest("expected Int")),
    }
}

pub(super) fn constant(s: &mut Store, c: &Constant) -> Result<Value> {
    match c {
        Constant::Int(n) => Ok(Int(*n)),
        Constant::BigInt(n) => store(s, n.as_ref().clone()),
        Constant::Null => Ok(Unit),
        _ => Err(Fault::Guest("unsupported lab constant")),
    }
}

// Match the typed VM's slice normalization. A plain subscript is checked
// separately and must never silently truncate or wrap.
pub(super) fn slice_bound(s: &Store, v: Value) -> Result<i64> {
    if let Int(n) = v {
        return Ok(n);
    }
    let n = load(s, v)?;
    Ok(if n.sign() == Sign::Minus {
        i64::MIN
    } else {
        i64::MAX
    })
}

// Operands remain in the caller's registers. Finish all borrows before
// allocating the result, even when it overwrites one of those registers.
pub(super) fn binary(s: &mut Store, op: u32, left: Value, right: Value) -> Result<Value> {
    if let (Int(x), Int(y)) = (left, right) {
        let small = match op {
            t::EQ_I => return Ok(Bool(x == y)),
            t::ADD_I => x.checked_add(y),
            t::SUB_I => x.checked_sub(y),
            t::MUL_I => x.checked_mul(y),
            t::FLOORDIV_I | t::MOD_I if y == 0 => {
                return Err(Fault::Guest("division or modulo by zero"))
            }
            // MIN / -1 needs promotion. Its remainder is exactly zero.
            t::FLOORDIV_I => x.checked_div(y).map(|_| Integer::div_floor(&x, &y)),
            t::MOD_I if y == -1 => Some(0),
            t::MOD_I => Some(x.mod_floor(&y)),
            _ => return Err(Fault::Guest("unsupported integer operation")),
        };
        if let Some(n) = small {
            return Ok(Int(n));
        }
    }
    let result = {
        let a = load(s, left)?;
        let b = load(s, right)?;
        let (x, y) = (a.as_ref(), b.as_ref());
        match op {
            t::EQ_I => return Ok(Bool(x == y)),
            t::ADD_I => x + y,
            t::SUB_I => x - y,
            t::MUL_I => x * y,
            t::FLOORDIV_I | t::MOD_I if y.is_zero() => {
                return Err(Fault::Guest("division or modulo by zero"))
            }
            t::FLOORDIV_I => x.div_floor(y),
            t::MOD_I => x.mod_floor(y),
            _ => return Err(Fault::Guest("unsupported integer operation")),
        }
    };
    store(s, result)
}

pub(super) fn signature_matches(p: &TypedProto) -> bool {
    use Type::{Bool, Int, List};
    let (args, result) = match p.name.as_str() {
        "add" | "sub" | "mul" | "quotient" | "remainder" => (vec![Int, Int], Int),
        "equal" => (vec![Int, Int], Bool),
        "literal" => (vec![], Int),
        "negate" | "powers" | "combine" => (vec![Int], Int),
        "boxed" => (vec![Int], List(Box::new(Int))),
        "firstAt" => (vec![List(Box::new(Int)), Int], Int),
        _ => return false,
    };
    p.param_types == args && p.ret_type == result
}
