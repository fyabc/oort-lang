//! Run via benchmarks/throughput.py. One timer per complete workload.
mod perf;
use std::hint::black_box;
use std::time::Instant;

fn main() {
    let repeat: usize = std::env::args()
        .nth(3)
        .expect("repeat count")
        .parse()
        .unwrap();
    perf::run(|case, run| {
        let expected = run();
        for _ in 0..repeat {
            let start = Instant::now();
            let result = black_box(run());
            let ns = start.elapsed().as_nanos();
            assert_eq!(result, expected, "{case}");
            println!("{case} {result} {ns}");
        }
    });
}
