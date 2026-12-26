//! Optional release-only comparison. Never use wall-clock times as a CI gate.
use super::*;
use Dispatch::{Indexed, Named};

fn call(vm: &mut Instance, depth: i64) -> Result<i64> {
    let Int(n) = vm.call("count", &[Int(std::hint::black_box(depth))])? else {
        return Err(Fault::Guest("expected integer result"));
    };
    Ok(n)
}

#[cfg(not(feature = "gc-lab-heap"))]
fn sample(image: &Image, mode: Dispatch, fresh: bool, depth: i64, repeats: i64) -> Result<f64> {
    let mut warm = image.with_dispatch(mode, false);
    for _ in 0..10 {
        assert_eq!(call(&mut warm, depth)?, depth);
    }
    let mut checksum = 0;
    let start = std::time::Instant::now();
    for _ in 0..repeats {
        checksum += if fresh {
            call(&mut image.with_dispatch(mode, false), depth)?
        } else {
            call(&mut warm, depth)?
        };
    }
    let elapsed = start.elapsed();
    assert_eq!(checksum, depth * repeats);
    assert_eq!(warm.store.collections, 0);
    assert_eq!(warm.store.heap.len(), 1);
    Ok(elapsed.as_secs_f64() * 1e9 / repeats as f64)
}

#[cfg(not(feature = "gc-lab-heap"))]
#[test]
#[ignore = "run scripts/check_vm_roots.py --dispatch-bench"]
fn dispatch() -> Result<()> {
    let image = Image::load()?;
    for (fresh, depth, repeats) in [(true, 0, 1500), (false, 0, 20000), (false, 32, 2000)] {
        let mut samples = [vec![], vec![]];
        for i in 0..10 {
            for j in [i % 2, 1 - i % 2] {
                samples[j].push(sample(&image, [Named, Indexed][j], fresh, depth, repeats)?);
            }
        }
        for (mode, mut row) in [Named, Indexed].into_iter().zip(samples) {
            row.sort_by(f64::total_cmp);
            let median = (row[4] + row[5]) / 2.0;
            eprintln!("{mode:?} fresh={fresh} n={depth} median={median:.1} ns/call");
        }
    }
    Ok(())
}

#[cfg(feature = "gc-lab-heap")]
#[test]
#[ignore = "run scripts/check_vm_roots.py --dispatch-bench"]
fn dispatch() -> Result<()> {
    use counting::{CALLS, LIVE, PEAK};
    use std::sync::atomic::Ordering::Relaxed;
    let image = Image::load()?;
    for mode in [Named, Indexed] {
        for (fresh, depth) in [(true, 0), (false, 0), (false, 32)] {
            let base = LIVE.load(Relaxed);
            let mut vm = None;
            if !fresh {
                let mut warm = image.with_dispatch(mode, false);
                for _ in 0..10 {
                    assert_eq!(call(&mut warm, depth)?, depth);
                }
                vm = Some(warm);
            }
            let before = LIVE.load(Relaxed);
            PEAK.store(before, Relaxed);
            CALLS.store(0, Relaxed);
            let vm = vm.get_or_insert_with(|| image.with_dispatch(mode, false));
            assert_eq!(call(vm, depth)?, depth);
            let allocations = CALLS.load(Relaxed);
            let peak = PEAK.load(Relaxed) - before;
            let live = LIVE.load(Relaxed) - base;
            let table = vm.store.heap.table_bytes();
            eprintln!("{mode:?} fresh={fresh} n={depth} allocations={allocations} peak_delta={peak} live={live} table={table} B");
        }
    }
    Ok(())
}
