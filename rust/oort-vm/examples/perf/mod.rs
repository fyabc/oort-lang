//! Shared workloads. Keep the counting allocator out of the timing binary.
use oort_vm::{Module, Value};
use std::hint::black_box;
use std::path::Path;

fn classify(t: f64, r: f64) -> u64 {
    let a = if t < -3.0 {
        0
    } else if t < 10.0 {
        1
    } else if t < 18.0 {
        2
    } else {
        3
    };
    let b = if r < 0.2 {
        0
    } else if r < 0.5 {
        1
    } else if r < 1.0 {
        2
    } else {
        3
    };
    a * 4 + b
}

struct Adder(u64);
impl Adder {
    fn add(&self, x: u64) -> u64 {
        x + self.0
    }
}

fn descend(x: u64, depth: u64) -> u64 {
    if depth == 0 {
        x + 1
    } else {
        black_box(descend(x, depth - 1))
    }
}

fn native(n: u64, mut f: impl FnMut(u64) -> u64) -> u64 {
    // Prevent the optimizer from replacing the series by a closed form.
    (0..n).map(|i| f(black_box(i))).sum()
}

fn integer(v: Value) -> u64 {
    let Value::Int(i) = v else {
        panic!("expected Int")
    };
    i.try_into().unwrap()
}

pub fn run(mut measure: impl FnMut(&str, &mut dyn FnMut() -> u64)) {
    let mut args = std::env::args().skip(1);
    let path = args.next().expect("bundle directory");
    let n: u64 = args.next().expect("row count").parse().unwrap();
    assert!((1..=1_000_000).contains(&n));
    let load = |file| Module::load(&std::fs::read(Path::new(&path).join(file)).unwrap()).unwrap();
    let rules = load("rules.obc");
    let suite = load("throughput.obc");
    let mut scalar = rules.instantiate().unwrap();
    let mut vm = suite.instantiate().unwrap();
    let bind = |m: &Module, i: &oort_vm::Instance, name: &str| {
        let e = m.exports().iter().find(|e| e.name == name).unwrap();
        i.bind(name, &e.signature).unwrap()
    };
    let classify_fn = bind(&rules, &scalar, "classify");
    let ts: Vec<_> = (0..n).map(|i| (i * 37 % 160) as f64 / 4.0 - 10.0).collect();
    let rs: Vec<_> = (0..n).map(|i| (i * 13 % 121) as f64 / 100.0).collect();
    let rows: Vec<_> = ts
        .iter()
        .zip(&rs)
        .map(|(&t, &r)| [Value::Float(t), Value::Float(r)])
        .collect();
    let column = |v: &[f64]| Value::List(v.iter().copied().map(Value::Float).collect());
    let columns = [column(&ts), column(&rs)];
    measure("native.classify", &mut || {
        black_box(&ts)
            .iter()
            .zip(black_box(&rs))
            .map(|(&t, &r)| classify(t, r))
            .sum()
    });
    measure("vm.scalar", &mut || {
        rows.iter()
            .map(|row| integer(scalar.call(&classify_fn, row).unwrap()))
            .sum()
    });
    let constant = bind(&suite, &vm, "constant");
    measure("vm.constant", &mut || {
        rows.iter()
            .map(|row| integer(vm.call(&constant, row).unwrap()))
            .sum()
    });
    for name in ["ingest", "batch"] {
        let f = bind(&suite, &vm, name);
        measure(&format!("vm.{name}"), &mut || {
            integer(vm.call(&f, &columns).unwrap())
        });
    }
    let preload = bind(&suite, &vm, "preload");
    assert_eq!(vm.call(&preload, &columns).unwrap(), Value::Unit);
    for name in ["resident", "scan"] {
        let f = bind(&suite, &vm, name);
        measure(&format!("vm.{name}"), &mut || {
            integer(vm.call(&f, &[]).unwrap())
        });
    }

    measure("native.integers", &mut || native(n, |i| i + 1));
    measure("native.floats", &mut || {
        let mut i = 0.0;
        let mut total = 0.0;
        while i < n as f64 {
            total += black_box(i) + 1.0;
            i += 1.0;
        }
        total as u64
    });
    fn inc(x: u64) -> u64 {
        x + 1
    }
    measure("native.plain", &mut || native(n, inc));
    measure("native.recursive", &mut || {
        native(n, |i| descend(i, black_box(3)))
    });
    measure("native.closure", &mut || {
        let step = black_box(1);
        native(n, |i| i + step)
    });
    measure("native.method", &mut || {
        let a = Adder(black_box(1));
        native(n, |i| a.add(i))
    });
    measure("native.adt", &mut || {
        enum Item {
            Entry(u64),
        }
        native(n, |i| {
            let Item::Entry(x) = Item::Entry(i);
            x + 1
        })
    });
    for name in [
        "integers",
        "floats",
        "plain",
        "recursive",
        "closure",
        "method",
        "adt",
    ] {
        let f = bind(&suite, &vm, name);
        let arg = if name == "floats" {
            Value::Float(n as f64)
        } else {
            Value::Int(n.into())
        };
        let args = [arg];
        measure(
            &format!("vm.{name}"),
            &mut || match vm.call(&f, &args).unwrap() {
                Value::Float(x) => {
                    assert_eq!(x.fract(), 0.0);
                    x as u64
                }
                v => integer(v),
            },
        );
    }
}
