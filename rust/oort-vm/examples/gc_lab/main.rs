//! GC protocol experiment. Run with --json for the full root and edge tables.
mod cases;
#[cfg(feature = "gc-lab-heap")]
#[path = "../counting/mod.rs"]
mod counting;
#[path = "../../src/gc/mod.rs"]
mod gc;
mod measure;
use gc::{heap, roots, store};
#[cfg(test)]
mod tests;

use heap::{Fault, Result};
use oort_vm::Type;
use roots::Value::{Int, Unit};
use serde_json::{json, Value as Json};
use store::Store;

fn experiment() -> Result<Json> {
    // Stop before sweeping so the snapshot can show unreachable cycles too.
    let mut s = Store::new(false);
    cases::class(&mut s)?;
    cases::factory(&mut s, true)?;
    let before = s.snapshot()?;
    assert_eq!(s.collect(Unit)?, 2);
    let live = s.snapshot()?;
    s.roots.globals.clear();
    assert_eq!(s.collect(Unit)?, 2);
    let empty = s.snapshot()?;

    let mut s = Store::new(true);
    let mut paused = Json::Null;
    let rows = cases::nested(&mut s, false, |s| {
        paused = s.snapshot()?;
        Ok(())
    })?;
    assert_eq!(cases::read_rows(&s, rows.id())?, [Int(1), Int(2), Int(3)]);
    assert_eq!(
        cases::nested(&mut s, true, |_| Ok(())),
        Err(Fault::Guest("division by zero"))
    );
    assert!(s.roots.stack.is_empty());
    assert_eq!(s.heap.len(), 0);
    assert_eq!(cases::iterate(&mut s)?, [Int(3), Int(1), Int(2)]);
    assert_eq!(cases::counter(&mut s)?, [1, 2, 3]);
    assert_eq!(s.heap.len(), 0);
    Ok(json!({"cycles":[before,live,empty],"nested":paused,"finished":s.snapshot()?}))
}

fn main() -> Result<()> {
    let arg = std::env::args().nth(1);
    if arg.as_deref() == Some("--layouts") {
        println!("{}", measure::layouts::run()?);
        return Ok(());
    }
    if arg.as_deref() == Some("--measure") {
        println!("{}", measure::run()?);
        return Ok(());
    }
    let data = experiment()?;
    if arg.as_deref() == Some("--json") {
        println!("{}", serde_json::to_string_pretty(&data).unwrap());
        return Ok(());
    }
    println!("Cycles (global Box retained, then released)");
    for snap in data["cycles"].as_array().unwrap() {
        println!(
            "  GC {}    {} objects    {} reclaimed so far",
            snap["collections"],
            snap["objects"].as_array().unwrap().len(),
            snap["reclaimed"]
        );
        for node in snap["objects"].as_array().unwrap() {
            println!(
                "    {} {}    {}",
                node["kind"].as_str().unwrap(),
                node["id"].as_str().unwrap(),
                node["path"].as_str().unwrap_or("unreachable")
            );
        }
    }
    println!("Nested sorted (inside identity, second outer key)");
    for node in data["nested"]["objects"].as_array().unwrap() {
        println!(
            "  {}    {}",
            node["kind"].as_str().unwrap(),
            node["path"].as_str().unwrap()
        );
    }
    println!("Verified sorted [1, 2, 3], error unwind, iterator [3, 1, 2], counter [1, 2, 3]");
    println!(
        "Stress    {} collections    {} reclaimed    0 remaining",
        data["finished"]["collections"], data["finished"]["reclaimed"]
    );
    Ok(())
}
