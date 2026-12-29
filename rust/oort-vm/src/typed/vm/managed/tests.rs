use super::*;
use crate::typed::read_linked_bundle;
use crate::ExecutionStats;

mod globals;
mod lists;
mod nominal;
mod objects;
mod snapshots;
mod sorting;

fn load(name: &str) -> TResult<TypedModule> {
    let path = std::path::PathBuf::from(std::env::var_os("OORT_AUDIT_FIXTURES").unwrap());
    read_linked_bundle(&std::fs::read(path.join(name)).unwrap())
}

fn function(vm: &TypedVm, name: &str) -> usize {
    vm.functions
        .iter()
        .position(|p| p.proto.name == name)
        .unwrap()
}

fn integer(v: T) -> TResult<BigInt> {
    match v {
        T::Int(i) => Ok(i),
        _ => Err("expected integer".into()),
    }
}

fn invoke(vm: &mut TypedVm, name: &str, args: &[T]) -> TResult<T> {
    let index = function(vm, name);
    let result = vm.invoke(index, args, &mut ());
    if let Some(gc) = &vm.pool.gc {
        assert!(gc.store.roots.stack.is_empty());
    }
    assert!(vm.pool.frames.iter().all(Vec::is_empty));
    result
}

fn pin(vm: &mut TypedVm, value: &T) -> TResult<()> {
    vm.pool
        .gc
        .as_mut()
        .unwrap()
        .store
        .push(Scope::new(Kind::Host, "pinned", vec![root(value)]))
        .map_err(fault)
}

fn unpin(vm: &mut TypedVm) -> TResult<()> {
    vm.pool
        .gc
        .as_mut()
        .unwrap()
        .store
        .leave(Ok(V::Unit))
        .map_err(fault)?;
    empty(vm);
    Ok(())
}

fn stale(vm: &TypedVm, id: Id) {
    assert!(matches!(
        vm.pool.managed().store.heap.get(id),
        Err(Fault::Stale(_))
    ));
}

fn empty(vm: &TypedVm) {
    let s = &vm.pool.managed().store;
    assert!(s.roots.stack.is_empty());
    assert_eq!(s.heap.len(), 0);
    assert!(vm.pool.frames.iter().all(Vec::is_empty));
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn escaped_counter() -> TResult<()> {
    let m = load("closures.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let mut original = ExecutionStats::default();
    let mut managed = ExecutionStats::default();
    assert_eq!(integer(rc.execute_main(&mut original)?)?, 123.into());
    assert_eq!(integer(vm.execute_main(&mut managed)?)?, 123.into());
    assert_eq!(original, managed);
    empty(&vm);

    let c = vm.invoke(function(&vm, "counter"), &[], &mut ())?;
    let id = root(&c).id();
    let gc = vm.pool.gc.as_mut().unwrap();
    assert_eq!(gc.store.heap.len(), 2);
    gc.store
        .push(Scope::new(Kind::Host, "counter", vec![root(&c)]))
        .map_err(fault)?;
    for n in 1..=3 {
        let answer = call::<false>(
            &vm.functions,
            &vm.globals,
            &vm.adt_decls,
            &mut Run::new(&mut vm.pool, &mut ()),
            c.clone(),
            &[],
        )?;
        assert_eq!(integer(answer)?, n.into());
        assert_eq!(vm.pool.managed().store.heap.len(), 2);
    }
    let gc = vm.pool.gc.as_mut().unwrap();
    gc.store.leave(Ok(V::Unit)).map_err(fault)?;
    assert!(matches!(gc.store.heap.get(id), Err(Fault::Stale(_))));
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn parent_and_large_captures() -> TResult<()> {
    let m = load("closures.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let f = function(&vm, "nested");
    for n in [BigInt::from(7), BigInt::from(1) << 100usize] {
        let args = [T::Int(n.clone())];
        let expected = n + 1;
        assert_eq!(integer(rc.invoke(f, &args, &mut ())?)?, expected);
        assert_eq!(integer(vm.invoke(f, &args, &mut ())?)?, expected);
        empty(&vm);
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn unwind_and_retry() -> TResult<()> {
    let m = load("closures.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let f = function(&vm, "retry");
    let zero = [T::Int(0.into())];
    let expected = rc.invoke(f, &zero, &mut ()).err().unwrap();
    assert!(
        expected.contains("division or modulo by zero") && expected.contains("called from retry"),
        "{expected}"
    );
    for i in 0..10 {
        let err = vm.invoke(f, &zero, &mut ()).err().unwrap();
        assert_eq!(err, expected);
        empty(&vm);
        assert_eq!(vm.pool.managed().cycles_at_exit, 2 * i + 1);
        assert_eq!(
            integer(vm.invoke(f, &[T::Int(2.into())], &mut ())?)?,
            3.into()
        );
        empty(&vm);
    }
    assert_eq!(vm.pool.managed().cycles_at_exit, 20);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn missing_handoff() -> TResult<()> {
    let m = load("closures.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    vm.pool.gc.as_mut().unwrap().omit_return = true;
    let err = vm.execute_main(&mut ()).err().unwrap();
    assert!(err.contains("Stale("), "{err}");
    empty(&vm);
    vm.pool.gc.as_mut().unwrap().omit_return = false;
    assert_eq!(integer(vm.execute_main(&mut ())?)?, 123.into());
    empty(&vm);
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn reject_unsupported_code_and_foreign_arguments() -> TResult<()> {
    for (name, reason) in [
        ("unsupported.obc", "type"),
        ("native.obc", "instruction"),
        ("concat.obc", "instruction"),
    ] {
        let err = TypedVm::with_gc(&load(name)?).err().unwrap();
        assert!(
            err.contains(&format!("unsupported typed GC {reason}")) && err.contains("unused"),
            "{err}"
        );
    }

    let m = load("closures.obc")?;
    let mut vm = TypedVm::with_gc(&m)?;
    let mut other = TypedVm::with_gc(&m)?;
    let mut rc = TypedVm::create(&m, true);
    let counter = function(&vm, "counter");
    let apply = function(&vm, "apply");
    let plain = rc.invoke(counter, &[], &mut ())?;
    let foreign = other.invoke(counter, &[], &mut ())?;
    for (arg, reason) in [(plain, "unsupported argument"), (foreign, "Foreign(")] {
        let err = vm.invoke(apply, &[arg], &mut ()).err().unwrap();
        assert!(err.contains(reason), "{err}");
        empty(&vm);
    }
    let local = vm.invoke(counter, &[], &mut ())?;
    assert_eq!(
        integer(vm.invoke(apply, std::slice::from_ref(&local), &mut ())?)?,
        1.into()
    );
    // No persistent host root was installed for this argument.
    empty(&vm);
    let err = vm.invoke(apply, &[local], &mut ()).err().unwrap();
    assert!(err.contains("Stale("), "{err}");
    empty(&vm);
    assert_eq!(integer(vm.execute_main(&mut ())?)?, 123.into());
    empty(&vm);
    Ok(())
}

fn repeat(m: &TypedModule, managed: bool, cyclic: bool) -> TResult<()> {
    let mut vm = if managed {
        TypedVm::with_gc(m)?
    } else {
        TypedVm::create(m, true)
    };
    let f = function(&vm, "probe");
    let args = [T::Int(2.into())];
    let mut table = 0;
    for i in 0..1000 {
        assert_eq!(integer(vm.invoke(f, &args, &mut ())?)?, 2.into());
        if managed {
            empty(&vm);
            let gc = vm.pool.managed();
            assert_eq!(gc.cycles_at_exit, if cyclic { i + 1 } else { 0 });
            if i == 0 {
                table = gc.store.heap.table_bytes();
            }
            assert_eq!(gc.store.heap.table_bytes(), table);
        }
    }
    if managed {
        let gc = vm.pool.managed();
        assert_eq!(gc.store.reclaimed, 2000);
        eprintln!(
            "typed closure GC: cyclic={cyclic}, collections={}, reclaimed={}, table={table} B",
            gc.store.collections, gc.store.reclaimed
        );
    }
    Ok(())
}

#[test]
#[ignore = "run scripts/check_vm_roots.py"]
fn repeated_cycles() -> TResult<()> {
    #[cfg(feature = "gc-lab-heap")]
    eprintln!("typed test register: {} B", std::mem::size_of::<T>());
    for cyclic in [true, false] {
        let m = load(if cyclic { "cycle.obc" } else { "broken.obc" })?;
        for managed in [true, false] {
            // The script runs this allocator check single-threaded. Exclude
            // the decoded module but include creating and dropping the VM.
            #[cfg(feature = "gc-lab-heap")]
            let before = live();
            repeat(&m, managed, cyclic)?;
            #[cfg(feature = "gc-lab-heap")]
            {
                let retained = live() - before;
                eprintln!(
                    "typed closure: managed={managed}, cyclic={cyclic}, after drop={retained} B"
                );
                if managed || !cyclic {
                    assert_eq!(retained, 0);
                } else {
                    assert!(retained > 0);
                }
            }
        }
    }
    Ok(())
}

#[cfg(feature = "gc-lab-heap")]
fn live() -> isize {
    crate::typed::call_lab::counting::LIVE.load(std::sync::atomic::Ordering::Relaxed) as isize
}
