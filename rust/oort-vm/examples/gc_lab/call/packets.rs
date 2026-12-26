//! The linked bundle has names and arities, but no constructor field types.
//! Only the two fixture declarations Packet[T] = Vacant | Packed(T) are known.
use super::super::value::adt_constructor;
use super::*;

fn packet(module: &TypedModule, origin: &str, arg: Type) -> Result<Type> {
    let mut matches = module
        .adt_decls
        .iter()
        .enumerate()
        .filter(|(_, d)| d.origin == origin && d.name == "Packet");
    let Some((id, decl)) = matches.next() else {
        return Err(Fault::Guest("missing Packet declaration"));
    };
    if matches.next().is_some()
        || !matches!(decl.constructors.as_slice(),
        [(empty,0), (full,1)] if empty == "Vacant" && full == "Packed")
    {
        return Err(Fault::Guest("ambiguous or unsupported Packet declaration"));
    }
    Ok(Type::Adt(id as u16, vec![arg]))
}

pub(super) fn signature_matches(module: &TypedModule, p: &TypedProto) -> Result<bool> {
    let ints = Type::List(Box::new(Type::Int));
    let strings = Type::List(Box::new(Type::String));
    let local = packet(module, "packets", ints.clone())?;
    let (args, result) = match p.name.as_str() {
        "pack" => (vec![ints], local),
        "vacantInts" | "fixedPacket" => (vec![], local),
        "vacantStrings" => (vec![], packet(module, "packets", strings)?),
        "fromOther" => (vec![ints.clone()], packet(module, "other", ints)?),
        "unpack" => (vec![local, ints.clone()], ints),
        "withOther" => (vec![local, strings], Type::Int),
        "roundtrip" => (vec![ints], Type::Int),
        _ => return Ok(false),
    };
    Ok(p.param_types == args && p.ret_type == result)
}

fn reg(p: &TypedProto, index: usize) -> Result<&Type> {
    p.register_types
        .get(index)
        .copied()
        .flatten()
        .and_then(|id| p.types.get(id as usize))
        .ok_or(Fault::Guest("missing ADT register type"))
}

pub(super) struct Constructor<'a> {
    ty: &'a Type,
    tag: u16,
    field: Option<&'a Type>,
}

// The operand is a flattened constructor symbol. The tag is local to its
// declaration. Never assume a fixed declaration number or prelude length.
pub(super) fn constructor<'a>(
    module: &TypedModule,
    p: &'a TypedProto,
    symbol: usize,
    dest: usize,
) -> Result<Constructor<'a>> {
    let (decl, tag, (_, arity)) =
        adt_constructor(&module.adt_decls, symbol as u16).map_err(Fault::Boundary)?;
    let ty = reg(p, dest)?;
    let Type::Adt(id, args) = ty else {
        return Err(Fault::Guest("expected ADT destination"));
    };
    if *id != decl || args.len() != 1 {
        return Err(Fault::Guest(
            "constructor and destination declaration disagree",
        ));
    }
    let field = match (tag, *arity) {
        (0, 0) => None,
        (1, 1) => Some(&args[0]),
        _ => return Err(Fault::Guest("unsupported Packet constructor")),
    };
    Ok(Constructor { ty, tag, field })
}

fn check_constructor(module: &TypedModule, p: &TypedProto, word: u32) -> Result<()> {
    let [_, a, b, c] = word.to_be_bytes().map(usize::from);
    let ctor = constructor(module, p, b, c)?;
    let Type::Adt(id, args) = ctor.ty else {
        unreachable!()
    };
    let origin = module.adt_decls[*id as usize].origin.as_str();
    if !matches!(origin, "packets" | "other")
        || packet(module, origin, args[0].clone())? != *ctor.ty
        || (ctor.field.is_some() && Some(reg(p, a)?) != ctor.field)
    {
        return Err(Fault::Guest("unsupported Packet constructor or field type"));
    }
    Ok(())
}

pub(super) fn preflight(module: &TypedModule, p: &TypedProto) -> Result<()> {
    for (pc, &word) in p.code.iter().enumerate() {
        if word >> 24 == t::NEW_ADT {
            check_constructor(module, p, word)
                .map_err(|error| site(error, &p.name, &p.filename, p.positions.get(pc)))?;
        }
    }
    Ok(())
}

impl Constructor<'_> {
    pub fn build(self, s: &mut Store, source: usize) -> Result<Value> {
        // The native slot publishes any fresh child view before allocating
        // the immutable shell. The shell then owns all payload edges.
        let payload = self.field.map(|_| s.read(source)).into_iter().collect();
        s.enter(Scope::new(Kind::Native, "packet", payload), |s| {
            if let Some(field) = self.field {
                let child = s.slots()[0];
                s.slots()[0] = contracts::protect(s, child, field, "Packed[0]")?;
            }
            let payload = s.slots().clone();
            Ok(Ref(s.alloc(Object::Adt {
                ty: Box::new(self.ty.clone()),
                tag: self.tag,
                payload,
            })?))
        })
    }
}

pub(super) fn project(
    s: &mut Store,
    value: Value,
    p: &TypedProto,
    source: usize,
    field: Option<usize>,
    dest: usize,
) -> Result<Value> {
    let Ref(id) = value else {
        return Err(Fault::Guest("expected Packet"));
    };
    let Object::Adt { ty, tag, payload } = s.heap.get(id)? else {
        return Err(Fault::Guest("expected Packet"));
    };
    let expected = reg(p, source)?;
    if ty.as_ref() != expected {
        return Err(Fault::Guest("ADT operand type mismatch"));
    }
    let Some(index) = field else {
        return Ok(Int(i64::from(*tag)));
    };
    let Type::Adt(_, args) = expected else {
        return Err(Fault::Guest("expected ADT type"));
    };
    if *tag != 1 || index != 0 || args.first() != Some(reg(p, dest)?) {
        return Err(Fault::Guest("invalid Packet field"));
    }
    let child = *payload
        .first()
        .ok_or(Fault::Guest("missing Packet payload"))?;
    contracts::protect(s, child, &args[0], "Packed[0]")
}
