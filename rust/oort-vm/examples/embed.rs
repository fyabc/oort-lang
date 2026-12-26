//! Usage: cargo run --release --example embed -- rules.obc [--bench | --stats]
//! Compile rules.ort with scripts/compile_obc.py --bundle first.
use oort_vm::{ErrorKind, ExecutionStats, Module, Signature, Type, Value};
use std::hint::black_box;
use std::time::Instant;

fn classify_signature() -> Signature {
    Signature {
        params: vec![Type::Float, Type::Float],
        result: Type::Int,
    }
}

fn windows_signature() -> Signature {
    Signature {
        params: vec![
            Type::List(Box::new(Type::Bool)),
            Type::List(Box::new(Type::Float)),
        ],
        result: Type::Tuple(vec![Type::Float, Type::Float, Type::Int]),
    }
}

const DAYS: [f64; 12] = [31., 28., 31., 30., 31., 30., 31., 31., 30., 31., 30., 31.];

fn inputs(mask: u32) -> [Value; 2] {
    [
        Value::List((0..12).map(|i| Value::Bool(mask & (1 << i) != 0)).collect()),
        Value::List(DAYS.into_iter().map(Value::Float).collect()),
    ]
}

fn check(module: &Module) -> Result<(), oort_vm::Error> {
    let mut instance = module.instantiate()?;
    let classify = instance.bind("classify", &classify_signature())?;
    let windows = instance.bind("windows", &windows_signature())?;
    let points = |bounds: [f64; 3]| bounds.into_iter().flat_map(|x| [x - 1e-6, x, x + 1e-6]);
    for t in points([-3., 10., 18.]) {
        for r in points([0.2, 0.5, 1.]) {
            let a = [-3., 10., 18.].partition_point(|x| *x <= t);
            let b = [0.2, 0.5, 1.].partition_point(|x| *x <= r);
            let actual = instance.call(&classify, &[Value::Float(t), Value::Float(r)])?;
            assert_eq!(actual, Value::Int((4 * a + b).into()));
        }
    }
    // Check the error path before reusing the same instance and handle.
    let mut bad = inputs(0);
    bad[1] = Value::List(vec![Value::Float(1.), Value::Bool(false)]);
    let error = instance.call(&windows, &bad).unwrap_err();
    assert_eq!(error.kind, ErrorKind::Argument);
    assert!(error.message.contains("arg[1][1]"));
    for mask in 0..4096u32 {
        let days: f64 = DAYS
            .iter()
            .enumerate()
            .filter(|(i, _)| mask & (1 << i) != 0)
            .map(|(_, n)| n)
            .sum();
        let rotated = ((mask << 1) | (mask >> 11)) & 4095;
        let count = if mask == 4095 {
            1
        } else {
            (mask & !rotated).count_ones()
        };
        let result = instance.call(&windows, &inputs(mask))?;
        assert_eq!(
            result,
            Value::Tuple(vec![
                Value::Float(days / 365.),
                Value::Float(days),
                Value::Int(count.into())
            ]),
            "mask {mask}"
        );
    }
    Ok(())
}

// Exclude compilation, I/O, process startup and input construction. Measure
// only the operation; release each result after stopping its timer.
fn measure<T>(name: &str, n: u32, mut op: impl FnMut() -> T) {
    let mut elapsed = std::time::Duration::ZERO;
    for _ in 0..n {
        let start = Instant::now();
        let result = black_box(op());
        elapsed += start.elapsed();
        drop(result);
    }
    println!("{name} {}", elapsed.as_nanos() as f64 / n as f64);
}

fn bench(bytes: &[u8], module: &Module) -> Result<(), oort_vm::Error> {
    let sig = classify_signature();
    let args = [Value::Float(15.), Value::Float(0.7)];
    let mut instance = module.instantiate()?;
    let f = instance.bind("classify", &sig)?;
    let windows = instance.bind("windows", &windows_signature())?;
    let floats = Type::List(Box::new(Type::Float));
    let echo = instance.bind(
        "echo",
        &Signature {
            params: vec![floats.clone()],
            result: floats,
        },
    )?;
    measure("load", 500, || Module::load(black_box(bytes)).unwrap());
    measure("initialize", 1000, || module.instantiate().unwrap());
    measure("bind", 5000, || {
        instance.bind("classify", black_box(&sig)).unwrap()
    });
    let mut first = std::time::Duration::ZERO;
    for _ in 0..1000 {
        let mut fresh = module.instantiate()?;
        let handle = fresh.bind("classify", &sig)?;
        let start = Instant::now();
        let result = fresh.call(&handle, &args)?;
        first += start.elapsed();
        assert_eq!(result, Value::Int(10.into()));
    }
    println!("first {}", first.as_nanos() as f64 / 1000.);
    instance.call(&f, &args)?;
    measure("hot", 20000, || {
        instance.call(&f, black_box(&args)).unwrap()
    });
    let period = inputs(0xabc);
    measure("windows_12", 3000, || {
        instance.call(&windows, &period).unwrap()
    });
    for (name, n) in [("echo_empty", 0), ("echo_12", 12), ("echo_1024", 1024)] {
        let data = [Value::List(vec![Value::Float(1.0); n])];
        assert_eq!(instance.call(&echo, &data)?, data[0]);
        measure(name, 3000, || {
            instance.call(&echo, black_box(&data)).unwrap()
        });
    }
    Ok(())
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut args = std::env::args().skip(1);
    let bytes = std::fs::read(args.next().ok_or("expected path to rules.obc")?)?;
    let module = Module::load(&bytes)?;
    check(&module)?;
    match args.next().as_deref() {
        Some("--stats") => {
            let mut instance = module.instantiate()?;
            let windows = instance.bind("windows", &windows_signature())?;
            let mut stats = ExecutionStats::default();
            let args = inputs(0b1011);
            let value = instance.call_with_stats(&windows, &args, &mut stats)?;
            assert_eq!(value, instance.call(&windows, &args)?);
            // Each list counts once plus twelve children. The result is a triple.
            assert_eq!((stats.input.checks, stats.input.copies), (26, 26));
            assert_eq!((stats.output.checks, stats.output.copies), (4, 4));
            eprintln!("{stats}");
        }
        Some("--bench") => bench(&bytes, &module)?,
        _ => println!(
            "{}: 81 classifications, 4096 circular windows OK",
            module.id()
        ),
    }
    Ok(())
}
