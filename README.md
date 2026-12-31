# Oort Programming Language

[![CI](https://github.com/fyabc/oort-lang/actions/workflows/ci.yml/badge.svg)](https://github.com/fyabc/oort-lang/actions/workflows/ci.yml)
[![PyPI](https://img.shields.io/pypi/v/oort-lang.svg)](https://pypi.org/project/oort-lang/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

文档站点：<https://fyabc.github.io/oort-lang/>（规范、提案、设计与示例）

## 简介

Oort 是一门用于**编译原理与编程语言设计学习**的玩具语言。编译前端使用 Python。
实验性的 [Rust VM 库](docs/implementation/10-typed-backend.md#rust-宿主调用) 支持从宿主重复调用预编译的 Oort 函数。

Oort 的命名来自天文学中的“[奥尔特云](https://en.wikipedia.org/wiki/Oort_cloud)”，
相关工具链的命名也会使用天文学词汇。

从 0.7.0 升级请先阅读[迁移说明](CHANGELOG.md#从-070-迁移)。标准库导入现在必须带 `std/` 前缀，旧裸名可能加载同名项目文件。

## 当前状态

默认执行路径是共享 HIR 与 32 位字节码的**寄存器 VM**（`-t vm`，动态类型）；
`examples/` 全部示例都能在 VM 下运行。**`-t eval` 树遍历解释器**保留为回退
选项（REPL 仍用它）。语法前端（ANTLR + Pratt）解析的语言超集比运行时更大；
**未实现的特性会显式报错**，不会静默产生错误结果——VM 下部分构造在编译期
（HIR 降低）拒绝，解释器下在运行期拒绝。完整的实现/拒绝清单见
[规范：实现状态](docs/spec/06-conformance.md)。

开发以**方言垂直切片**为主轴：`oort-object` 动态方言的 v1 已完成；
`oort-core` 提供独立静态检查器和类型化后端。动态脚本可以
[调用 core 库的导出函数](docs/spec/07-modules.md#跨方言函数调用)，反向导入仍被拒绝。详见
[路线图](docs/roadmap.md) 与
[OP 0001 §5](docs/proposals/0001-feature-layers-and-dialects.md#5-开发模型共享骨架--方言垂直切片2026-11-18-已接受)。

### 已实现

- 类 C 语法；换行分隔语句，括号内可自由换行
- 整数/浮点/字符串/布尔/`null`
- List、Tuple、Dict、Set 字面量与下标、切片
- 一等函数、`do` lambda、闭包、尾随闭包调用；匿名参数 `do: $0 * 2`
- 默认参数、关键字实参、位置/关键字限定、`*args`、`**kwargs`、`&block`
- 迭代器协议：用户类实现 `__iter__` 返回 `(value, valid)` 闭包；内置容器与
  用户对象统一用于 `for ... in`
- `if` / `elif` / `else`、`while`、`for ... in`（含解包）、`break expr`
- `var` / `val`、多目标声明与元组解包、增强赋值（含 `//=`）
- 类、方法、类方法、多重继承（C3 MRO）、元类、`this` / `super`
- 扩展方法与扩展运算符：类外 `def C.f` / `def C.operator "+"(x)`，按词法
  作用域生效，导入激活，成员/字段/类内运算符优先
- 运算符重载：`def operator "+"(other)` 等方法，内建类型使用同一套调度；
  下标 `operator "[]"`/`"[]="` 与缺失属性 `on_missing`
- 行首 `.` 方法链续行；`Bool` 与 `Int` 语义分离
- 内建：`print`、`clock`、`type`、`len`、`range`、`str`、`repr`、
  `int`、`float`、`bool`；集合助手 `map`/`filter`/`sorted`/`zip`/`enumerate`
- 两种方言均可直接使用 [String 的 `startswith`、`endswith` 和 `find`](docs/spec/08-stdlib.md#string-默认方法)。object 的同名用户扩展优先。
- 标准库：[`std/math`](docs/spec/08-stdlib.md#math)（两种方言共享 `gcd`、`lcm`、`isqrt`，object 另有常量与数学函数）、`std/string`（切分/连接/大小写/查找/替换/
  `ord`/`chr`）、[`std/json`](docs/spec/08-stdlib.md#json)（JSON 编解码）、[`std/markdown`](docs/spec/08-stdlib.md#markdown)（可选的 Markdown 解析器）、[`std/diff`](docs/spec/08-stdlib.md#diff)（文本差异）、`std/io`（UTF-8 整文件读写、文件信息查询、目录列举与创建）、[`std/path`](docs/spec/08-stdlib.md#path)（路径解析与目录范围检查）、`std/result`（保护调用和结果匹配）、[`std/errors`](docs/spec/08-stdlib.md#errors)（应用异常值与原因链，支持[抛出与重抛](docs/spec/03-statements.md#抛出错误)和[带守卫的 `try/catch`](docs/spec/03-statements.md#按类别捕获错误)）、`std/option`（可选值匹配）与 `std/os`（参数、脚本路径、退出码）
- 模块：`import "./lib"`、`import "./lib" as l`、`from "./lib" import a, b as c`；
  规范路径缓存、循环诊断、`-I/--module-path` 搜索路径
- REPL（多行输入；Ctrl-C 取消输入或中断执行；Unix Ctrl-D、Windows Ctrl-Z+Enter、
  `exit` / `quit` 或管道 EOF 正常退出）
- `oort-core` 薄探针：`#lang oort-core`、Int/Float/Bool/String/Unit、List/Tuple/Dict/Set、循环、静态类/槽、泛型函数与返回类型推断、
  `if`/`return`、ADT（`enum`，单态与泛型 `enum E[T]`，含 `[out T]`/`[in T]`
  声明处变型）、内建 `Option`/`Result`、完整模式匹配（字面量/元组/或/守卫、
  嵌套穷尽性）、ADT 结构相等与静态类身份相等、函数类型/lambda/高阶函数、独立
  静态检查器；同方言模块导入与跨模块类型标注（`m.Type`、类导入带入类型、
  跨模块泛型 enum）；静态类单继承（槽/方法继承、覆盖、`super`、子类型赋值）
  与静态接口（多接口实现、接口继承）；
  `oort-object` 仍忽略标注。见 [规范](docs/spec/11-core-probe.md)

### 待实现（见 proposals）

- 静态对象模型扩展（属性访问器） — [OP 0005](docs/proposals/0005-type-system.md)
- 自定义运算符声明与优先级 — [OP 0002](docs/proposals/0002-dsl-support.md)
- 宏系统与 `comptime` — [设计笔记](docs/design/05-macro-system-design.md)
- VM 性能优化（调用点缓存等）与 LLVM 后端 — [OP 0004](docs/proposals/0004-bytecode-vm.md)
- 语言方言（core / object / systems） — [OP 0001](docs/proposals/0001-feature-layers-and-dialects.md)

## 样例

[示例索引](docs/examples.md)按主题列出可运行的程序。处理 JSON 可从
[标准库读写书单](./examples/05_stdlib/05_07_json.ort)入手，学习递归下降解析可看
[手写 JSON 解析与格式化 CLI](./examples/07_showcase/07_00_json.ort)。

## 文档

- [文档中心](docs/index.md)
- [语言规范](docs/spec/index.md) — 当前实现的行为
- [提案系统](docs/proposals/README.md) — 语言演进流程
- [实现笔记](docs/implementation/index.md)
- [设计知识库](docs/design/00-INDEX.md)
- [路线图](docs/roadmap.md)

## 安装与使用

### 从 PyPI 安装（推荐）

要求 Python 3.11+：

```bash
pip install oort-lang
oort --version
```

### 从源码使用 uv

```bash
git clone https://github.com/fyabc/oort-lang.git
cd oort-lang
pip install uv
uv sync

# 运行文件（默认用字节码 VM 执行）
oort test.ort

# 执行一行代码
oort -c "print(42)"

# 启动 REPL
oort

# 只打印 AST / 带元数据的 AST
oort test.ort -t ast
oort test.ort -t astm
oort test.ort -t bc       # 打印 HIR/字节码反汇编（动态子集）
oort test.ort -t eval     # 回退到树遍历解释器

# 解释 oort-core 的类型推断，不执行程序
oort --explain-types examples/08_core/08_24_generic_functions.ort

# 查看每个函数的寄存器占用，不执行程序
oort -t registers examples/02_collections/02_01_for_loop.ort

# 运行程序，另将实际编译的模块的寄存器报告写到 stderr
oort -t vm --explain-registers test.ort
```

动态 HIR 的虚拟编号可以超过 255。编译器把它们分配到实际槽位，调用和集合构造可以直接读取排好的连续输入。
每个函数的实际槽位与额外工作区合计不得超过 256 格。参见[怎样读寄存器报告](docs/implementation/11-execution-map.md#怎样读寄存器报告)。

### 可选 Rust 语法解析器

文件和 `-c` 默认用 Python 解析。源码用户可[构建独立的 Rust 解析器](CONTRIBUTING.md#可选-rust-语法解析器)，
用 `oort --parser rust test.ort` 试用。也可以设置环境变量 `OORT_PARSER=rust`，
供调用 Oort CLI 的工具继承。命令行选项优先，`--parser python` 可临时切回。

两个方言共用此选项。Python 仍负责分词和报错。遇到语法错误会用 Python 重新解析该模块，
解析进程不可用时会警告并回退。用 `-l DEBUG` 查看哪些模块实际用了 Rust。
REPL 继续用 Python。此选项与执行目标 `-t` 和跨方言调用的 `OORT_CORE_VM` 相互独立。

### 跨进程复用解析结果

默认关闭。在同一个可信目录下，Python 和 Rust 解析器可复用彼此生成的语法树。
第二次运行时，查看 stderr 里的 `AST cache` 命中次数。

```bash
oort --cache-dir .oort-cache test.ort
oort --cache-dir .oort-cache --cache-stats test.ort
oort --cache-dir .oort-cache --cache-clean
```

也可以设置环境变量 `OORT_CACHE_DIR`，让启动 Oort 的工具继承。用 `--no-cache` 临时关闭。
入口和导入的文件分别缓存。每次仍重新检查名称、类型和 DSL 声明，并执行模块。
缓存可能包含源码中的字符串和标识符，请勿提交或使用他人可写的目录。
详见[解析缓存](docs/implementation/02-parser.md#跨进程解析缓存)。

### 从源码使用 pip

```bash
git clone https://github.com/fyabc/oort-lang.git
cd oort-lang
pip install .

oort test.ort
```

### VSCode 语法高亮

仓库内置 `.ort` 高亮插件（TextMate，含文件图标，无需 Marketplace）：

```bash
cd editors/vscode
npm install
npm run package
code --install-extension oort-lang-0.1.0.vsix
```

安装后重载窗口即可生效。开发方式、scope 说明与已知限制见
[editors/vscode/README.md](editors/vscode/README.md)。

## 开发

```bash
uv sync --extra dev
pre-commit install

# 测试（默认排除 slow；完整运行用 -m slow）
uv run pytest tests/
uv run pytest tests/ -m slow

# 基准测试（结果见 benchmarks/RESULTS.md）
uv run pytest benchmarks/

# 代码质量
uv run ruff check src/ tests/ benchmarks/ scripts/
uv run ruff format src/ tests/ benchmarks/ scripts/
uv run mypy src/
```

### 重新生成语法

需要 Java（17+）。语法文件位于 `grammars/Oort.g4`：

```bash
uv sync --extra build-grammar
python scripts/build_grammar.py
```

## 目录结构

```
src/oort_lang/
├── source/           # 源文本、位置与输入抽象
├── diagnostics/      # 异常、错误报告与 ANTLR 错误监听
├── ast/              # AST 节点、visitor、Binding 与打印器
├── parser/           # 语法、Pratt 解析器与 AST 构建
│   └── grammar/      # ANTLR 生成的词法/语法分析器（勿手改）
├── semantics/        # 名字解析与语义检查
├── hir/              # 线性寄存器中间表示与 AST 降低
├── bytecode/         # 32 位字节码编码、编译与反汇编
├── runtime/          # 树遍历解释器、字节码 VM、对象模型、内建
└── driver/           # 编译器、REPL 与命令行入口
grammars/Oort.g4      # 语法定义
tests/                # 单元测试与集成测试
examples/             # 示例程序
editors/vscode/       # VSCode 语法高亮插件
docs/                 # 规范、提案、实现笔记、设计调研
benchmarks/           # 性能基线
```

## 相关工具

- [ANTLR 4](https://www.antlr.org/) — 词法与语法分析器生成
- [uv](https://docs.astral.sh/uv/) — 依赖与虚拟环境管理
- [ruff](https://docs.astral.sh/ruff/) / [mypy](https://mypy-lang.org/) — 代码质量

## 参与贡献

- [CONTRIBUTING.md](CONTRIBUTING.md) — 开发环境、测试、提案流程与[文档维护规则](CONTRIBUTING.md#文档维护规则)
- [CHANGELOG.md](CHANGELOG.md) — 变更记录
- [SECURITY.md](SECURITY.md) — 漏洞报告方式

语言变更请先阅读 [提案流程](docs/proposals/README.md)；未实现的功能会被显式拒绝，
不会静默产生错误结果。
