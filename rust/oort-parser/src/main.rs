//! Parse one module per line. Only the Python frontend interprets diagnostics.
use antlr4rust::{
    common_token_stream::CommonTokenStream,
    error_listener::ErrorListener,
    errors::ANTLRError,
    int_stream::IntStream,
    parser::Parser,
    parser_rule_context::ParserRuleContext,
    recognizer::Recognizer,
    token::{CommonToken, Token, TOKEN_EOF},
    token_factory::{CommonTokenFactory, TokenFactory},
    tree::{ErrorNode, ParseTreeListener, TerminalNode, Tree},
    TokenSource,
};
use serde_json::{json, Value};
use std::{
    cell::Cell,
    io::{self, BufRead, Read, Write},
    rc::Rc,
};

// Generated from Oort.g4 by scripts/build_rust_parser.py, outside the VM workspace.
#[rustfmt::skip]
#[allow(clippy::all)]
#[path = "../target/generated/oortlistener.rs"]
mod oortlistener;
#[rustfmt::skip]
#[allow(clippy::all)]
#[path = "../target/generated/oortparser.rs"]
mod oortparser;
#[rustfmt::skip]
#[allow(clippy::all)]
#[path = "../target/generated/oortvisitor.rs"]
mod oortvisitor;

use oortlistener::OortListener;
use oortparser::*;

#[derive(Default)]
struct Trace {
    nodes: Vec<Value>,
    recovered: bool,
}
include!("../target/generated/observer.rs");

impl<'a> ParseTreeListener<'a, OortParserContextType> for Trace {
    fn visit_terminal(&mut self, node: &TerminalNode<'a, OortParserContextType>) {
        self.nodes.push(json!(node.symbol.get_token_index()))
    }
    fn visit_error_node(&mut self, _: &ErrorNode<'a, OortParserContextType>) {
        self.recovered = true;
    }
}

struct Errors(Rc<Cell<bool>>);
impl<'a, T: Recognizer<'a>> ErrorListener<'a, T> for Errors {
    fn syntax_error(
        &self,
        _: &T,
        _: Option<&<T::TF as TokenFactory<'a>>::Inner>,
        _: isize,
        _: isize,
        _: &str,
        _: Option<&ANTLRError>,
    ) {
        self.0.set(true);
    }
}

// Oort.g4 predicts on token types alone. Text, positions and the real source
// stream stay in Python. No error message derived from these placeholders escapes.
struct Replay(std::vec::IntoIter<i32>);
antlr4rust::tid! {Replay}
impl TokenSource<'static> for Replay {
    type TF = CommonTokenFactory;
    fn next_token(&mut self) -> Box<CommonToken<'static>> {
        Box::new(CommonToken {
            token_type: self.0.next().unwrap_or(TOKEN_EOF),
            channel: 0,
            start: 0,
            stop: 0,
            token_index: (-1).into(),
            line: 1,
            column: 0,
            text: "".into(),
            read_only: true,
        })
    }
    fn get_input_stream(&mut self) -> Option<&mut dyn IntStream> {
        None
    }
    fn get_source_name(&self) -> String {
        "module".into()
    }
    fn get_token_factory(&self) -> &'static CommonTokenFactory {
        &CommonTokenFactory
    }
    fn get_dfa_string(&self) -> String {
        String::new()
    }
}

fn parse(ids: Vec<i32>) -> Option<Vec<Value>> {
    let (&end, body) = ids.split_last()?;
    if end != TOKEN_EOF || body.iter().any(|id| !(1..=MAX_TOKEN).contains(id)) {
        return None;
    }
    let mut parser = OortParser::new(CommonTokenStream::new(Replay(ids.into_iter())));
    let errors = Rc::new(Cell::new(false));
    parser.remove_error_listeners();
    parser.add_error_listener(Box::new(Errors(errors.clone())));
    let tree = parser.startRule().ok()?;
    if errors.get() {
        return None;
    }
    let trace = OortTreeWalker::walk(Box::<Trace>::default(), tree.as_ref()).ok()?;
    (!trace.recovered).then_some(trace.nodes)
}

fn serve() -> io::Result<()> {
    let mut input = io::stdin().lock();
    let mut output = io::BufWriter::new(io::stdout().lock());
    let mut line = Vec::new();
    loop {
        line.clear();
        if input
            .by_ref()
            .take(256 * 1024)
            .read_until(b'\n', &mut line)?
            == 0
        {
            return Ok(());
        }
        if line.last() != Some(&b'\n') {
            return Err(io::ErrorKind::InvalidData.into());
        }
        let (grammar, seq, ids): (String, u64, Vec<i32>) = serde_json::from_slice(&line)?;
        let nodes = if grammar == GRAMMAR { parse(ids) } else { None };
        serde_json::to_writer(&mut output, &(GRAMMAR, seq, nodes))?;
        output.write_all(b"\n")?;
        output.flush()?;
    }
}

fn main() -> io::Result<()> {
    // Generated rule calls and tree walking both recurse on nested expressions.
    std::thread::Builder::new()
        .stack_size(32 * 1024 * 1024)
        .spawn(serve)?
        .join()
        .expect("parser thread failed")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_recovery_and_reuses_the_worker() {
        assert!(parse(vec![Oort_VAL, Oort_ASSIGN, TOKEN_EOF]).is_none());
        assert!(parse(vec![Oort_IDENTIFIER, TOKEN_EOF]).is_some());
        assert!(parse(vec![TOKEN_EOF]).is_some());
        assert!(parse(vec![TOKEN_EOF, TOKEN_EOF]).is_none());
        assert!(parse(vec![Oort_IDENTIFIER]).is_none());
    }
}
