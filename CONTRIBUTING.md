# 为 Oort 做贡献

感谢你的帮助！Oort 是一个面向学习的语言项目，因此清晰度和明确的设计决策比功能数量更重要。

## 开发环境搭建

```bash
uv sync --extra dev
pre-commit install

uv run --frozen pytest tests/
uv run --frozen ruff check src tests benchmarks scripts
uv run --frozen ruff format --check src tests benchmarks scripts
uv run --frozen mypy src/
```

仅在从 `grammars/Oort.g4` 重新生成解析器时才需要 Java 17+：

```bash
uv sync --extra build-grammar
python scripts/build_grammar.py   # or: make build-grammar
```

不要手动编辑 `src/oort_lang/parser/grammar/` 中的文件；它们是由工具生成的。

文档站点使用 MkDocs Material 构建：

```bash
make docs-serve   # preview at http://127.0.0.1:8000/
make docs         # strict build, same as CI
```

## 各部分的位置

| 路径 | 内容 |
|------|------|
| `docs/spec/` | 规范性语言参考（必须与实现保持一致） |
| `docs/proposals/` | PEP/RFC 风格的设计提案 |
| `docs/design/` | 技术调研、方案比较与架构决策 |
| `docs/implementation/` | 编译器与运行时实现说明 |
| `mkdocs.yml` | 文档站点的导航与主题配置 |
| `src/oort_lang/source/` | 源文本、位置与输入抽象 |
| `src/oort_lang/diagnostics/` | 异常、错误处理器与 ANTLR 错误监听器 |
| `src/oort_lang/ast/` | AST 节点、visitor、类型化绑定与打印器 |
| `src/oort_lang/parser/` | 文法、Pratt 解析器与 AST 构建器 |
| `src/oort_lang/semantics/` | 名称解析与语义检查 |
| `src/oort_lang/hir/` | 线性寄存器中间表示与 AST 降低 |
| `src/oort_lang/bytecode/` | 32 位字节码编码、编译与反汇编 |
| `src/oort_lang/runtime/` | 树遍历解释器、字节码 VM 与对象模型 |
| `src/oort_lang/driver/` | 编译器、REPL 与 CLI 入口 |
| `tests/unit/`, `tests/integration/` | 单元测试、CLI/REPL/示例测试 |

### 结构同步清单

新增 `src/oort_lang/` 顶层包或测试子目录时，以下各处会漂移，需同步更新：

- `README.md` 的目录结构；
- 本文件「各部分的位置」表；
- `pyproject.toml` 的 `[tool.importlinter]` layers（必要时补 `ignore_imports` 边）；
- `tests/README.md` 的覆盖范围表。

## 语言变更规则

1. **先提交提案**：任何非平凡的改动（新语法、语义、类型系统变更）都需要先提交提案。复制 `docs/proposals/0000-template.md`。
2. **不要半成品功能。** 如果某个构造已被解析但尚未实现，必须在
   `src/oort_lang/semantics/pass1.py` 中以 `UnsupportedSyntax` 拒绝，并列入
   `docs/spec/06-conformance.md`。
3. **同步更新规范与测试。** 只有当 `docs/spec/` 和 `tests/` 都反映了该功能时，功能才算完成。
4. **保持功能正交。** 避免针对特定类型或语法的特例；优先使用显式、可组合的机制。
5. **不要添加元编程捷径**（宏、`comptime`、隐藏的代码生成），除非运行时语义已经稳定。

## 文档维护规则

先判断改动影响了谁。语言使用者查规范，评审者查提案与方案取舍，维护者查实现笔记。
同一事实只在负责它的文档中展开，其他位置用链接指向该处。

### 各类信息以哪里为准

| 读者的问题 | 主文档 | 维护边界 |
|---|---|---|
| 当前程序应该如何执行？ | [Spec](docs/spec/index.md) | 按方言写语法、语义、错误和可观察行为。字节码契约也在这里 |
| 哪个方言或后端可用？ | [Spec 06 支持矩阵](docs/spec/06-conformance.md) | 汇总已实现与明确拒绝的范围，细节链接到专题规范 |
| 这项变更解决什么问题，决定采用什么规则？ | [OP 正文与索引](docs/proposals/README.md) | 正文记录动机、决策范围、替代方案与状态。索引用于检索，状态与正文同步 |
| 为什么选择这种架构？ | [Design](docs/design/00-INDEX.md) | 保存调研、权衡和技术决策。标明假设、未选方案与历史快照 |
| 代码现在怎样工作？ | [Implementation](docs/implementation/index.md) | 记录入口、控制流、数据结构和调试方法，随实现更新 |
| 性能怎么测，结果如何？ | [基准说明](benchmarks/README.md)与[结果](benchmarks/RESULTS.md) | 给出复现命令、比较口径和结果所对应的版本 |
| 下一阶段做什么，已发布什么？ | [路线图](docs/roadmap.md)与[变更记录](CHANGELOG.md) | 前者列方向与目标，后者按版本记录交付。任务拆分见 issue，日常决策和未合并进展留在私人台账 |

OP 编号标识一项提案，Design 和 Spec 各自按主题编号。B3、B6 等标识实施阶段。
一个阶段可以落实多份提案，一份提案也可分阶段交付。查已发布行为时先选对应版本的标签，
再读该版本的规范。若规范、代码、测试互相矛盾，先复现并核对已采纳的决定。
实现偏离契约时修复代码，文档遗漏已通过验收的行为时补文档，有意改变契约时走提案流程。

### 设计文档的写作原则

把读者设想成有编程基础、想理解设计取舍，但还不熟悉这部分源码的开发者。
介绍 Rust 实现时，也要让没有写过 Rust 的读者能跟上主要思路。

- **先讲问题，再讲实现**。从一段尽量短的 Oort 程序、一次调用或一个失败案例开始。
  说明读者会看到什么、为什么值得研究，再介绍指令和内部数据结构。
- **保留必要的术语**。第一次使用时用普通语言解释它解决什么问题，随后统一用词。
  例如“函数返回时，调用者可能还没收到结果。VM 先把结果登记为临时 GC 根，
  让回收器在这段时间里仍能找到它。”读者理解风险后，再说明目标寄存器和帧池的交接顺序。
- **把取舍写清楚**。在相同条件下比较方案，说明选择依据、代价和仍未验证的部分。
  分清已经发布的行为、希望达到的目标和原型实际验证过的范围。
- **让实验可以复查**。正文先说结论和关键证据。复现命令、源码入口、测量环境、
  样本版本和详细表格放在相应小节或附录。比较数字时说清基线、单位和统计方法。
- **按读者的问题组织文档**。同一实验涉及多个主题时，把各项结论放到相应专题，
  用链接串起相关证据。拆分或改标题时同步检查目录、导航、正文链接和章节锚点。

篇幅较长的设计可以按“问题与示例 → 备选方案 → 实现要点 → 实验结果 → 结论与限制”
展开。短文可以合并小节，优先保证读者能找到问题、依据和结论。

### 按改动选择文档

表中“同步”指本次改动要核对并更新受影响的内容。已有页面准确时无需重复改写。

| 改动 | 同步 | 按需补充 |
|---|---|---|
| 新语法、语义或类型规则 | OP、专题 Spec、正例与拒绝测试，支持范围变化时更新 Spec 06 | 设计取舍、实现笔记、示例 |
| 新增执行后端或调用路径 | 实现入口、启用方式、与已有后端的行为对照测试 | 有新契约时走 OP 与 Spec，支持范围有差异时更新 Spec 06，重大选型记入 Design |
| 性能优化 | 可复现的基准与语义回归测试 | 记录有后续影响的设计取舍和实现变化 |
| 内部重构 | 回归测试、受影响的实现说明与链接 | 目录变更核对上方结构同步清单 |
| 修复实现偏离规范的错误 | 引用相关规范，补充回归测试 | 更新过期的限制说明，面向用户的修复记入变更记录 |
| 技术预研 | 在 Design 记录问题、证据、备选方案与结论 | 可复用的实验放入 benchmarks，形成具体变更后再提 OP |

### 从提案到归档

1. **提出**。先检索已有 OP。按[提案流程](docs/proposals/README.md#流程)创建或更新正文，
   在同一次改动中同步索引。新增文档页加入 `mkdocs.yml`，从相应目录索引链接。
2. **分批实现**。把已交付的行为写入规范并加测试，明确尚未支持的范围。
   部分实现时保留当前评审状态，括注已完成的范围。代码合入和提案获批是两个独立事件。
3. **收口**。约定范围已有实现、规范和测试后，正文和索引一起改为 `Implemented`。
   保留原始动机及当时的备选方案，把旧前提标明为历史背景。重要决策按日期追加到
   提案索引的决策记录，后续变更链接原决定。驳回或撤回的提案也保留编号和理由。
4. **验证**。核对正文、索引、导航和链接，运行受影响的测试及下方文档检查。
   发布时按[发布流程](docs/releasing.md)更新版本记录。

例如，**B3** 为 [OP 0028](docs/proposals/0028-object-core-boundary.md) 的单向导入增加 Rust 执行路径。
[Spec 07](docs/spec/07-modules.md) 规定可传递的值和错误位置，[Design 17](docs/design/17-boundary-ffi.md)
比较后端方案，[实现笔记](docs/implementation/10-typed-backend.md) 说明如何启用和验证。
同一调用规则沿用原 OP，分别用两个后端跑 `tests/integration/test_boundary.py`。

**泛型函数**则改变了语言。用 [OP 0033](docs/proposals/0033-generic-functions.md) 核对设计范围，
在 [Spec 11](docs/spec/11-core-probe.md#泛型函数) 写明推断与拒绝规则，在 Spec 06 标明后端差异，
用 `tests/integration/test_core_generic_functions.py` 验证。B6a 和 B6b 共用一个提案编号。

```bash
uv run --frozen python -m pytest tests/unit/test_proposal_index.py -q
npx --yes markdownlint-cli2@0.18.1 "README.md" "CONTRIBUTING.md" "docs/**/*.md" "benchmarks/README.md" "tests/README.md"
uv run --frozen --with "mkdocs-material>=9.6" mkdocs build --strict
```

## 测试

- 在 `tests/unit/` 下为你所改动的子系统添加或扩展测试。
- CLI/REPL/示例行为应放在 `tests/integration/`。
- 新增或修改公开标准库、内置函数、内置类型方法时，检查[示例索引](docs/examples.md)。每个公开模块至少有一处可运行的导入和典型用法。
  内置函数和方法按使用场景组织，优先补充已有示例。仅由测试注入的候选 API 留在 `tests/`。
- 新入口按 `NN_NN_主题.ort` 命名，在 `docs/examples.md` 登记，配套模块不带编号。示例默认应能独立运行，避免写入用户文件或依赖本机路径。
  在 `tests/integration/test_examples.py` 登记预期输出，验证 eval 和 vm。耗时初始化可单列测试。适用时复验 typed 或跨方言后端。
  可选依赖需写明运行办法并测试缺失时的行为。
- 耗时超过几秒的测试应使用 `@pytest.mark.slow`；
  它们被排除在默认运行之外，由 CI 的 slow 任务执行。
- 核心代码应保持在 CI 覆盖率阈值（87%）以上。

## 质量门禁

`make check` 运行 lint、格式化、mypy、导入边界和测试。以下可选门禁在 `quality` CI 任务中或通过 `make quality` 运行：

| 门禁 | 工具 | 命令 |
|------|------|------|
| 安全 | bandit | `make security` |
| 依赖 CVE | pip-audit | `make audit` |
| 依赖卫生 | deptry | `make deps` |
| 死代码 | vulture | `make dead-code` |
| 属性测试 | hypothesis | `make property` |
| Markdown | markdownlint-cli2 | `make markdown` |

Mutmut/`cosmic-ray` 变异测试是偶尔进行的本地检查，而不是每次推送的门禁；
在修改解释器核心时，针对 `src/oort_lang/runtime` 运行它。

### 可选 Rust 语法解析器

源码试用需要 JDK 17+、稳定版 Rust 和社区 [antlr4rust v0.6.0 生成器](https://github.com/antlr4rust/antlr4/releases/tag/v0.6.0)。
下载该版本的 `antlr4-4.13.3-SNAPSHOT-complete.jar`，把下面的路径换成本机文件。
普通 Python 安装和 Rust VM 的构建都不需要这一步。

```bash
uv run --frozen python scripts/build_rust_parser.py --jar /path/to/antlr4-4.13.3-SNAPSHOT-complete.jar
uv run --frozen oort --parser rust -l DEBUG -c "print(1 + 2 * 3)"
```

脚本先校验生成器的 SHA-256，再从同一份 `grammars/Oort.g4` 生成 Rust 代码，
核对词元编号和 ANTLR 预测表，并为每种语法节点生成记录子节点和标签的监听器。
生成物只放在独立的 `rust/oort-parser/target` 下。改文法时先照常更新 Python 生成文件，再重跑构建脚本。
更新生成器时检查标签写入所用的 `unsafe` 代码、监听器字段和错误恢复差异。

源码运行时会查找 `rust/oort-parser/target/release/oort-parser`（Windows 加 `.exe`）。
也可将 `OORT_PARSER_BIN` 设为受信任的可执行文件绝对路径。Python 包不附带二进制文件。
程序不会自动下载工具或搜索当前目录。子进程协议和 Python 生成文件的指纹必须匹配。

每次运行只启动一个解析进程，入口和导入模块共用。Python 处理换行、括号和行尾续接，
只发送词元类别。Rust 按顺序返回语法树节点及其在词元表中的位置。
Python 用原始词元还原语法树，继续执行现有 AST 构造、运算符优先级处理和语义分析。
这里依赖文法只按词元类别做判断。若增加读取文本或位置的语义谓词，必须重新评估协议。

- 词法出错、括号不完整或超过 50,000 个词元（含 EOF）时直接走 Python。
  Rust 报语法错误时丢弃恢复树，由 Python 从头处理该模块。只解析两次，不重复执行。
- 单模块通信超时（10 秒）、回复超过 16 MiB、版本不匹配、进程缺失或异常退出时，
  本次运行余下的模块改用 Python。下次运行可重新尝试。上述限制只控制可选加速路径。

在构建后设置 `OORT_PARSER=rust`，运行
`uv run --frozen python -m pytest tests/unit/frontend tests/integration/test_cli.py -q`。
测试会逐个核对样例的语法树、源码范围及标签，并验证成功路径没有悄悄回退。
独立 crate 可在 `rust/oort-parser` 下运行 `cargo test --locked`。

### Rust VM 与跨方言调用

改动字节码、链接器或 VM 时，按 [CI 的 `rust` 任务](.github/workflows/ci.yml)复查。
该任务使用 Ubuntu、稳定版 Rust 和 CPython 3.13。先检查格式，再对默认配置和
`python` 特性分别执行 Clippy、单测和文档测试。Cargo 构建与测试使用 `--locked`。

在仓库根目录可单独复现 release 差分。脚本对照 Python 和 Rust 的动态与类型化执行结果，
并检查模块链接、错误位置、指令跟踪与反汇编。

```bash
cargo build --manifest-path rust/Cargo.toml --locked --release --bin oort-vm
uv run --frozen python scripts/rust_vm_check.py --diff-only
```

CI 还会运行 `uv run --frozen python scripts/check_vm_roots.py`，用临时编译的字节码检查[真实执行路径的根登记](docs/design/22-gc-roots-safepoints.md#6-真实字节码的根登记检查)。
CI 另加 `--gc-host` 在非测试构建中验证 [Rust 宿主手动回收](docs/design/22-gc-roots-safepoints.md#9-rust-宿主手动回收)、[长调用中的自动回收](docs/design/22-gc-roots-safepoints.md#10-单次长调用中的自动回收)和[嵌套列表转换](docs/design/22-gc-roots-safepoints.md#11-rust-宿主复制嵌套列表)。
加 `--typed-gc` 可单独运行 [typed VM 的强制回收测试](docs/design/22-gc-roots-safepoints.md#8-在现有-typed-vm-中回收闭包环)并测量实例销毁后的残留。
加 `--calls-only` 可单独验证[跨方言调用](docs/design/23-dialect-interop.md#5-如何复验)、
[调用中的对象生命周期](docs/design/22-gc-roots-safepoints.md#7-跨方言调用中的对象生命周期)和
[执行方案对照](docs/design/24-vm-execution.md#4-复现实验)。
`uv run --frozen python scripts/check_gc_programs.py` 核对 [GC 下完整程序的输出、返回值和异常](docs/design/22-gc-roots-safepoints.md#13-完整程序的输出返回值和异常)，加 `--release` 可复测优化构建。
`uv run --frozen python scripts/check_python_roots.py` 在 Rust 测试进程内启动 CPython，检查 [PyO3 转换与重入时的根登记](docs/design/22-gc-roots-safepoints.md#65-pyo3-边界转换与重入)和[实际回收](docs/design/22-gc-roots-safepoints.md#12-pyo3-转换与重入时的实际回收)。
随后运行[差分模糊测试](tests/README.md#vm-差分模糊测试)。
发现差异时先回放缩小后的源码，再把回归用例加入固定测试集。

CI 还会运行 [Rust 宿主示例](docs/implementation/10-typed-backend.md#rust-宿主调用)，
构建 [PyO3 扩展](docs/implementation/10-typed-backend.md#b3-进程内-rust-边界)，
在扩展可见时分别强制选择 Python 和 Rust 运行同一组集成测试。
[边界计时](benchmarks/README.md#python-与-rust-的-object--core-调用)留在本机单独执行。

## 提交与拉取请求

- 使用约定式提交前缀（`feat:`、`fix:`、`docs:`、`test:` 等）。
- 每个提交保持聚焦；避免将重构与行为变更混在一起。
- 在 PR 描述中说明改动了什么、为什么改、适用的提案/规范章节，以及如何测试。
- CI 必须在 Linux 和 Windows 上通过。

## 报告缺陷

请附上最小的 `.ort` 复现程序、你运行的命令以及完整的诊断输出。安全问题请参阅 [SECURITY.md](SECURITY.md)。
