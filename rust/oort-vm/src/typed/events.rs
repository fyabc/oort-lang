//! Bounded JSON Lines for one typed run. Nothing here owns a guest value.

use std::any::Any;
use std::collections::HashMap;
use std::io::{self, BufWriter, Write};
use std::rc::Rc;

use serde_json::{json, Value as Json};

use super::stats::{ExecutionStats, Meter};
use super::value::{as_index, normalize_index, TypedClosure, TypedValue};
use super::{opcodes, TypedProto};

const MAX_BYTES: usize = 16 * 1024 * 1024;
const MAX_DEPTH: usize = 128;
const MAX_ARGS: usize = 16;

/// Holding a Weak keeps the address unique even after the value drops.
/// Only the small sequential ID leaves the recorder.
#[derive(Default)]
struct Ids(HashMap<usize, (usize, Box<dyn Any>)>);

impl Ids {
    fn id<T: ?Sized + 'static>(&mut self, object: &Rc<T>) -> usize {
        let key = Rc::as_ptr(object).cast::<()>() as usize;
        let next = self.0.len() + 1;
        self.0
            .entry(key)
            .or_insert_with(|| (next, Box::new(Rc::downgrade(object))))
            .0
    }

    // No recursion into containers, closure snapshots or parent chains.
    fn value(&mut self, value: &TypedValue) -> Json {
        use TypedValue::*;
        let (kind, id) = match value {
            List(v) => ("list", self.id(v)),
            Set(v) => ("set", self.id(v)),
            Dict(v) => ("dict", self.id(v)),
            Tuple(v) => ("tuple", self.id(v)),
            Iterator(v) => ("iterator", self.id(v)),
            Adt(v) => ("adt", self.id(v)),
            Object(v) => ("object", self.id(v)),
            Cell(v) => ("cell", self.id(v)),
            Closure(v) => ("closure", self.id(v)),
            #[cfg(any(test, feature = "typed-gc"))]
            GcCell(_) | GcClosure(_) | GcList(_) | GcIterator(_) | GcAdt(_) | GcObject(_)
            | GcBound(..) => {
                unreachable!("managed execution does not expose event recording")
            }
            Bound(v, index) => {
                return json!({"kind":"bound","receiver":self.id(v),"function":index})
            }
            Function(index) => return json!({"kind":"function","function":index}),
            Native(f) => return json!({"kind":"native","name":format!("{f:?}")}),
            Unit => return json!({"kind":"unit"}),
            Bool(v) => return json!({"kind":"bool","value":v}),
            Int(v) if v.bits() > 256 => {
                return json!({"kind":"int","bits":v.bits(),"truncated":true})
            }
            Int(v) => return json!({"kind":"int","value":v.to_string()}),
            Float(v) => return json!({"kind":"float","value":v.to_string()}),
            Str(v) => {
                return json!({"kind":"string","value":preview(v),"truncated":v.chars().nth(96).is_some()})
            }
        };
        json!({"kind":kind, "id":id})
    }
}

fn preview(text: &str) -> String {
    text.chars().take(96).collect()
}

struct Frame {
    id: u64,
    site: Json,
}

pub(crate) struct Events {
    writer: BufWriter<Box<dyn Write>>,
    limit: u64,
    seq: u64,
    written: usize,
    stopped: bool,
    error: Option<io::Error>,
    ids: Ids,
    frames: Vec<Frame>,
    failed: bool,
    pub stats: ExecutionStats,
}

impl Meter for Events {
    fn record(&mut self, update: impl FnOnce(&mut ExecutionStats)) {
        update(&mut self.stats)
    }

    fn observe(&mut self, event: impl FnOnce(&mut Events)) {
        if !self.stopped {
            event(self);
        }
    }
}

impl Events {
    pub fn new(writer: impl Write + 'static, limit: u64) -> Self {
        let mut log = Self {
            writer: BufWriter::new(Box::new(writer)),
            limit,
            seq: 0,
            written: 0,
            stopped: false,
            error: None,
            ids: Ids::default(),
            frames: Vec::new(),
            failed: false,
            stats: ExecutionStats::default(),
        };
        log.emit("start", json!({"backend":"rust-typed","limit":limit,"max_bytes":MAX_BYTES,"max_depth":MAX_DEPTH}));
        log
    }

    // One terminal marker is reserved outside the ordinary event budget.
    fn emit(&mut self, event: &str, mut row: Json) {
        if self.stopped {
            return;
        }
        if let Some(frame) = self.frames.last() {
            row["frame"] = json!(frame.id);
            row["site"] = frame.site.clone();
        }
        row["event"] = json!(event);
        row["v"] = json!(1);
        row["seq"] = json!(self.seq);
        let bytes = row.to_string();
        if self.seq >= self.limit && event != "end" {
            self.truncate("events");
        } else if self.written + bytes.len() + 1 > MAX_BYTES - 128 {
            self.truncate("bytes");
        } else {
            self.line(&bytes);
        }
    }

    fn truncate(&mut self, reason: &str) {
        let marker = json!({"v":1,"event":"truncated","seq":self.seq,"reason":reason});
        self.line(&marker.to_string());
        self.stopped = true;
    }

    fn line(&mut self, text: &str) {
        if let Err(e) = writeln!(self.writer, "{text}") {
            self.error = Some(e);
            self.stopped = true;
        }
        self.written += text.len() + 1;
        self.seq += 1;
    }

    pub fn finish(&mut self, ok: bool) -> io::Result<()> {
        self.emit("end", json!({"ok":ok}));
        if let Some(e) = self.error.take() {
            return Err(e);
        }
        self.writer.flush()
    }

    pub fn enter(
        &mut self,
        proto: &TypedProto,
        args: &[TypedValue],
        closure: Option<&Rc<TypedClosure>>,
    ) {
        if self.frames.len() >= MAX_DEPTH {
            self.truncate("depth");
            return;
        }
        let caller = self.frames.last().map(|f| f.id);
        let caller_pc = self.frames.last().map(|f| &f.site["pc"]).cloned();
        let closure = closure.map(|c| self.ids.id(c));
        let values: Vec<_> = args
            .iter()
            .take(MAX_ARGS)
            .map(|v| self.ids.value(v))
            .collect();
        // Frame IDs come from the same entry count as --stats, never the pool slot.
        self.frames.push(Frame {
            id: self.stats.frames,
            site: Json::Null,
        });
        self.emit(
            "call",
            json!({"caller":caller, "caller_pc":caller_pc,
            "function":proto.name,"file":proto.filename,"closure":closure,
            "args":values,"args_truncated":args.len()>MAX_ARGS}),
        );
    }

    pub fn step(&mut self, proto: &TypedProto, pc: usize, word: u32) {
        let pos = proto.positions.get(pc).filter(|p| p.line > 0);
        let op = word >> 24;
        self.frames.last_mut().unwrap().site = json!({"pc":pc,"op":opcodes::name(op),
            "line":pos.map(|p|p.line),"column":pos.filter(|p|p.column>=0).map(|p|i64::from(p.column)+1)});
        self.emit(
            "step",
            json!({"a":(word>>16)&255,"b":(word>>8)&255,"c":word&255,"bx":word&65535}),
        );
    }

    pub fn alloc(&mut self, v: &TypedValue, register: Option<usize>) {
        let mut row = json!({"object":self.ids.value(v),"register":register});
        if let TypedValue::Closure(c) = v {
            let cells: Vec<_> = c
                .snapshot
                .iter()
                .enumerate()
                .filter_map(|(slot, v)| {
                    if let TypedValue::Cell(cell) = v {
                        Some(json!({"slot":slot,"cell":self.ids.id(cell)}))
                    } else {
                        None
                    }
                })
                .take(MAX_ARGS + 1)
                .collect();
            row["cells_truncated"] = json!(cells.len() > MAX_ARGS);
            row["cells"] = json!(&cells[..cells.len().min(MAX_ARGS)]);
            row["parent"] = json!(c.parent.as_ref().map(|p| self.ids.id(p)));
        }
        self.emit("alloc", row);
    }

    pub fn cell(&mut self, event: &str, slot: &TypedValue, value: &TypedValue) {
        if let TypedValue::Cell(_) = slot {
            let row = json!({"object":self.ids.value(slot),"value":self.ids.value(value)});
            self.emit(event, row);
        }
    }

    pub fn item(
        &mut self,
        event: &str,
        container: &TypedValue,
        key: &TypedValue,
        value: &TypedValue,
    ) {
        let mut row = json!({"object":self.ids.value(container),"key":self.ids.value(key),
            "value":self.ids.value(value)});
        if let TypedValue::List(items) = container {
            let index = as_index(key).and_then(|i| normalize_index(i, items.borrow().len()));
            row["index"] = json!(index.ok());
        }
        self.emit(event, row);
    }

    pub fn slice(
        &mut self,
        container: &TypedValue,
        bounds: [Option<&TypedValue>; 3],
        replacement: Option<&TypedValue>,
        result: &TypedValue,
    ) {
        let range = bounds.map(|b| b.map(|v| self.ids.value(v)));
        let row = json!({"object":self.ids.value(container),"slice":range,
            "value":self.ids.value(replacement.unwrap_or(result))});
        self.emit(
            if replacement.is_some() {
                "write"
            } else {
                "read"
            },
            row,
        );
    }

    pub fn global(&mut self, event: &str, name: &str, value: &TypedValue) {
        let row = json!({"name":name,"value":self.ids.value(value)});
        self.emit(event, row);
    }

    pub fn native(&mut self, name: super::value::TypedNative, args: &[TypedValue]) {
        let values: Vec<_> = args
            .iter()
            .take(MAX_ARGS)
            .map(|v| self.ids.value(v))
            .collect();
        self.emit(
            "native",
            json!({"name":format!("{name:?}"),"args":values,"args_truncated":args.len()>MAX_ARGS}),
        );
    }

    pub fn returned(&mut self, value: &TypedValue) {
        let row = json!({"value":self.ids.value(value)});
        self.emit("return", row);
        self.frames.pop();
    }

    pub fn failed(&mut self, error: &str) {
        if self.failed {
            self.emit("unwind", json!({}));
        } else {
            self.emit(
                "error",
                json!({"message":preview(error),"truncated":error.chars().nth(96).is_some()}),
            );
            self.failed = true;
        }
        self.frames.pop();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn identity_does_not_keep_values_alive_or_recycle_ids() {
        let mut ids = Ids::default();
        let a = Rc::new(vec![7]);
        let weak = Rc::downgrade(&a);
        assert_eq!(ids.id(&a), ids.id(&Rc::clone(&a)));
        assert_eq!(Rc::strong_count(&a), 1);
        drop(a);
        assert!(weak.upgrade().is_none());
        for id in 2..100 {
            assert_eq!(ids.id(&Rc::new(vec![7])), id);
        }
    }

    #[test]
    fn values_are_shallow_and_previews_are_bounded() {
        let mut ids = Ids::default();
        let text = TypedValue::Str(Rc::from("星".repeat(100)));
        let preview = ids.value(&text);
        assert_eq!(preview["truncated"], true);
        assert_eq!(preview["value"], "星".repeat(96));
        let list = Rc::new(std::cell::RefCell::new(Vec::new()));
        let value = TypedValue::List(list.clone());
        list.borrow_mut().push(value.clone());
        assert_eq!(ids.value(&value), json!({"kind":"list", "id":1}));
        list.borrow_mut().clear();
    }

    #[test]
    fn reserves_room_for_a_terminal_marker() {
        let mut log = Events::new(io::sink(), 100);
        log.written = MAX_BYTES - 128;
        log.emit("step", json!({}));
        assert!(log.stopped);
        assert!(log.written <= MAX_BYTES);
        assert_eq!(log.seq, 2);
        log.finish(true).unwrap();
        assert_eq!(log.seq, 2);
    }

    #[test]
    fn writer_failure_is_reported() {
        struct Broken;
        impl Write for Broken {
            fn write(&mut self, _: &[u8]) -> io::Result<usize> {
                Err(io::Error::other("cannot write"))
            }
            fn flush(&mut self) -> io::Result<()> {
                Ok(())
            }
        }
        let mut log = Events::new(Broken, 100);
        assert_eq!(log.finish(true).unwrap_err().to_string(), "cannot write");
    }
}
