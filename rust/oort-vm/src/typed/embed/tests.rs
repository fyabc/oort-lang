use super::*;
use crate::obc::{Constant, SourcePos};
use crate::typed::{opcodes::*, TypedProto};

// A minimal linked program, independent of Python or external fixture files.
// main sets count = 10. step(n) stores count + 10 // n and returns it.
fn proto(name: &str, code: Vec<u32>) -> Rc<TypedProto> {
    let is_main = name == "<main>";
    Rc::new(TypedProto {
        name: name.into(),
        is_main,
        filename: "counter".into(),
        positions: vec![SourcePos { line: 7, column: 2 }; code.len()],
        param_types: if is_main { vec![] } else { vec![Type::Int] },
        ret_type: Type::Int,
        register_count: 4,
        types: vec![Type::Int],
        register_types: vec![Some(0); 4],
        cells: vec![],
        constants: vec![Constant::Int(10), Constant::Str(Rc::from("count"))],
        code,
    })
}

fn counter(fail: bool) -> Module {
    let init = if fail {
        vec![LOAD_G << 24 | 1, RET << 24]
    } else {
        vec![LOAD_K << 24, STORE_G << 24 | 1, RET << 24]
    };
    let step = proto(
        "step",
        vec![
            LOAD_K << 24 | 1 << 16,
            FLOORDIV_I << 24 | 2 << 16 | 1 << 8,
            LOAD_G << 24 | 3 << 16 | 1,
            ADD_I << 24 | 2 << 16 | 2 << 8 | 3,
            STORE_G << 24 | 2 << 16 | 1,
            RET << 24 | 2 << 16,
        ],
    );
    let code = TypedModule {
        main: proto("<main>", init),
        functions: vec![step, proto("dependency", vec![RET << 24])],
        adt_decls: vec![],
    };
    Module::from_decoded(
        code,
        decode::Interface {
            module_id: "counter".into(),
            exports: vec![(0, 42)],
        },
    )
}

fn signature() -> Signature {
    Signature {
        params: vec![Type::Int],
        result: Type::Int,
    }
}
fn int(n: i32) -> Value {
    Value::Int(n.into())
}

#[test]
fn handles_are_instance_local_and_do_not_keep_instances_alive() {
    let module = counter(false);
    let mut a = module.instantiate().unwrap();
    let mut b = module.instantiate().unwrap();
    drop(module);
    let f = a.bind("step", &signature()).unwrap();
    let g = b.bind("step", &signature()).unwrap();
    assert_eq!(a.call(&f, &[int(2)]).unwrap(), int(15));
    assert_eq!(a.call(&f, &[int(1)]).unwrap(), int(25));
    assert_eq!(
        b.call(&f, &[int(2)]).unwrap_err().kind,
        ErrorKind::WrongInstance
    );
    assert_eq!(b.call(&g, &[int(2)]).unwrap(), int(15));
    drop(a);
    assert!(f.owner.upgrade().is_none());
    assert_eq!(b.call(&f, &[]).unwrap_err().kind, ErrorKind::WrongInstance);
}

#[test]
fn failures_preserve_diagnostics_and_subsequent_calls_work() {
    let module = counter(false);
    let mut i = module.instantiate().unwrap();
    assert_eq!(
        i.bind("dependency", &signature()).unwrap_err().kind,
        ErrorKind::MissingExport
    );
    let mismatch = Signature {
        params: vec![Type::Float],
        result: Type::Int,
    };
    let error = i.bind("step", &mismatch).unwrap_err();
    assert_eq!(error.kind, ErrorKind::Signature);
    assert!(error.to_string().contains("counter:7:3"));
    let f = i.bind("step", &signature()).unwrap();
    assert_eq!(i.call(&f, &[]).unwrap_err().kind, ErrorKind::Argument);
    let e = i.call(&f, &[Value::Bool(true)]).unwrap_err();
    assert!(e.message.contains("arg[0]"));
    let e = i.call(&f, &[int(0)]).unwrap_err();
    assert_eq!(e.kind, ErrorKind::Runtime);
    assert_eq!(e.function, "step");
    assert!(e.message.contains("counter:7:3: error: division"));
    assert_eq!(i.call(&f, &[int(5)]).unwrap(), int(12));
}

#[test]
fn failed_initialization_never_publishes_state() {
    let module = counter(true);
    for _ in 0..2 {
        let error = module.instantiate().err().unwrap();
        assert_eq!(error.kind, ErrorKind::Initialize);
        assert!(error.message.contains("count"));
    }
}

#[test]
fn copies_are_deep_and_integers_are_lossless() {
    let number = BigInt::from(1) << 200usize;
    let value = Value::Tuple(vec![
        Value::List(vec![Value::Int(number.clone())]),
        Value::String("星".into()),
    ]);
    let ty = Type::Tuple(vec![Type::List(Box::new(Type::Int)), Type::String]);
    let guest = copy_in(&value, &ty).unwrap();
    let back = copy_out(&guest, &ty).unwrap();
    let TypedValue::Tuple(items) = &guest else {
        panic!()
    };
    let TypedValue::List(numbers) = &items[0] else {
        panic!()
    };
    numbers.borrow_mut().clear();
    assert_eq!(value, back);
    assert_ne!(copy_out(&guest, &ty).unwrap(), back);
    assert!(copy_in(
        &value,
        &Type::Tuple(vec![Type::List(Box::new(Type::Bool)), Type::String])
    )
    .err()
    .unwrap()
    .starts_with("[0][0]"));
    assert!(!Type::List(Box::new(Type::Object)).is_host_type());
}

#[test]
fn invalid_headers_fail_at_load_time() {
    for invalid in [
        b"".as_slice(),
        b"OBC\x02\x07",
        b"OBC\x02\x09",
        b"OBC\x02\x08\x02\x00",
        b"OBC\x01\x0e",
    ] {
        assert_eq!(Module::load(invalid).err().unwrap().kind, ErrorKind::Load);
    }
}
