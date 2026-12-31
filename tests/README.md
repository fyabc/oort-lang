# 测试

```
tests/
├── conftest.py          # 共享 fixture：run_source、run_file、compiler_factory
├── helpers.py           # get_compiler、示例/资产路径
├── assets/              # 固定的 .ort 源文件与期望 AST
├── unit/
│   ├── frontend/        # 词法、token 后处理、解析、AST、语义分析、Binding、诊断
│   ├── backend/         # HIR lowering、字节码编码/反汇编、VM 与差分测试
│   └── runtime/         # 解释器、函数/类/容器、模块加载、宿主边界、标准库、
│                        # 迭代器与扩展方法
├── property/            # hypothesis 属性测试（CI 用 --with hypothesis）
└── integration/         # CLI、REPL、全部示例程序
```

## 运行

```bash
uv run pytest tests/                  # 快速测试（默认排除 slow）
uv run pytest tests/ -m slow          # 仅 slow 测试（如 JSON showcase）
uv run pytest tests/unit              # 单元测试
uv run pytest tests/integration       # 集成测试
uv run pytest tests/ -k "collections" # 按名字筛选
```

耗时的端到端测试标记为 `pytest.mark.slow`，默认运行与 CI 快速任务会跳过；
CI 有独立的 `Slow tests` job。新增超过约 5 秒的测试时使用该标记。

## 源码库身份与动态 VM 基线

从仓库根目录运行。Rust CI 在构建 release CLI 后复验。缺少该程序时，依赖它的用例会跳过。

```bash
cargo build --manifest-path rust/Cargo.toml --locked --release --bin oort-vm
uv run --frozen python -m pytest -v tests/unit/backend/test_source_stdlib_identity.py tests/unit/backend/test_dynamic_vm_baseline.py
```

- [源码库身份试验](../docs/design/25-stdlib-layers.md#s0-链接试验)只在编译后的模块和导入边替换 ID。覆盖模块 ID 冲突、函数重名和两种链接路径。
- [动态 VM 基线](../docs/design/26-dynamic-vm.md#自动回归怎样判定结果)将手写语义预期与 Rust 当前限制分开记录。
  新增支持时去掉对应的 `rejection`，保留原始输出预期。拒绝地点或失败前副作用改变时先确认原因，勿批量重录。

## 源码库语义与方法查找

从仓库根目录运行下列两组测试。只安装 Python 依赖时，依赖 Rust 的项会明确跳过。
要验证全部六条执行路径，先构建上文的 release CLI，再按[进程内 Rust 边界](../docs/implementation/10-typed-backend.md#b3-进程内-rust-边界)构建 PyO3 扩展并设置 `PYTHONPATH`。

```bash
uv run --frozen python -m pytest -q tests/integration/test_source_library.py tests/integration/test_source_registry.py tests/integration/test_mixed_stdlib.py tests/integration/test_integer_math.py
uv run --frozen python -m pytest -q tests/unit/runtime/test_builtin_method_lookup.py tests/integration/test_string_methods.py
```

- [S1a](../docs/design/25-stdlib-layers.md#s1a-普通文件回归)将 `tests/assets/ratio.ort` 作为普通文件导入。
  每条路径核对 64 个结果。测试会分别指定跨方言后端，同时检查错误位置和失败前的输出。
- [S1b](../docs/design/25-stdlib-layers.md#s1b-来源解析与函数绑定)只在测试中登记包资源。交换同名文件和库的导入顺序，核对库内调用与别名，复验 Python 和 Rust 产物。
- [S1c](../docs/design/25-stdlib-layers.md#s1c-检查与交付)用包资源复跑六条路径，核对实际后端、错误位置、冷缓存与热缓存、只改库函数体后的重新链接和初始化顺序。
  Rust CLI 在仅含 bundle 的目录中运行。
- [S1d](../docs/design/29-mixed-stdlib.md#s1d-混合模块验证)用同一条测试登记组合宿主与源码，覆盖清单冲突、方言隔离、完整预检、失败后不发布、再导出及菱形依赖。
  同名文件、直接链接、bundle 和缓存回归同时运行纯源码与混合登记两种配置。
- [S1e](../docs/design/29-mixed-stdlib.md#s1e-整数函数交付)用正式 `std/math` 核对整数边界、大数、旧接口与加载契约。E3 分别核对两个方言的公开模块集合和跨方言示例。
- [M0](../docs/design/28-builtin-methods.md#m0-方法查找回归)区分三个字符串方法的当前缺失行为和长期兼容要求。
  新方法交付时只调整获准开放的缺失预期，保留同名用户扩展、导入歧义、绑定值和求值顺序的回归。
- [M1](../docs/design/28-builtin-methods.md#m1-验证-object-默认方法)在测试中启用 String 的 `startswith`，对照旧的扩展、模块函数和错误路径。
- [M2](../docs/design/28-builtin-methods.md#m2-验证-core-静态绑定)和 [M3](../docs/design/28-builtin-methods.md#m3-兼容性与交付)用公开的三个方法验证静态绑定、方法值逃逸、跨方言遮蔽、资源拒绝及独立产物。
  Rust CLI 和 PyO3 扩展可用时也验证独立链接和实际边界调用。`test_serialize.py` 检查动态产物版本，`test_repl.py` 检查会话隔离。

在 `uv` 缓存已有构建和运行依赖后，运行 `uv run --frozen --offline python scripts/check_source_package.py`。
CI 先构建并安装常规 wheel 来准备缓存。脚本在临时目录中从普通和测试用 sdist 分别重建 wheel，离线安装到独立环境，
从空目录以隔离模式启动，在安装包设为只读时验证导入结果。测试登记只写入临时副本。

## VM 差分模糊测试

从仓库根目录构建 Rust CLI。下面先复现 CI，再单独扩大切片和列表写入的样本量。

```bash
cargo build --manifest-path rust/Cargo.toml --locked --release --bin oort-vm
uv run --frozen --with hypothesis python -m tests.property.vm_fuzz --seed 20261226 --examples 6
uv run --frozen --with hypothesis python -m tests.property.vm_fuzz --rust-only --seed 81357 --examples 32
uv run --frozen --with hypothesis python -m tests.property.vm_fuzz --family slices --family write --seed 17 --examples 100
```

`--examples` 是每组的生成预算。[搜索脚本](property/vm_fuzz.py)按种子和组名分别初始化随机序列，关闭本地样例数据库。
Hypothesis 版本会影响生成和缩减过程，日志首行记录版本。换版本时优先用保存的源文件复现。

- [生成器与预期模型](property/vm_cases.py)限制表达式规模、列表长度和循环次数。动态与类型化路径都覆盖
  整数表达式、条件分支、浮点整除与取模、函数内除零。类型化路径另测 Unicode 和列表切片、
  别名写入、闭包排序、泛型与 ADT 匹配、越界读写、缺键、零步长和扩展切片长度不匹配。
- [比较逻辑](property/vm_oracle.py)对每份源码编译一次。模型在编译前从原始数据算出预期，
  Python 和 Rust 分别读取同一份动态字节码或 typed bundle，各自与预期比较。
  `--rust-only` 跳过两个 Python VM，仍使用 Python 前端。成功时比较标准输出与最终值的显示文本，失败时
  比较错误前的输出、预期错误类别和最内层行列。两个后端意外地同时成功或同时报错也算失败。
  编译拒绝、宿主异常、Rust 异常退出或超时都会使测试失败。
- 每组发现差异后，Hypothesis 在该组生成规则内缩小输入，保留同类差异。命令打印源码、
  预期、实测结果和回放参数。默认保存 `rust/target/fuzz/<组名>-<种子>.ort`
  和同名的 `.expected.json`（含源码副本和预期），可用 `--output`
  换目录。任一组失败时命令返回非零。将修复后的反例加入 `scripts/rust_vm_check.py`
  或相应的回归测试，避免依赖某个版本的随机序列。

例如，若 `write` 组在种子 17 下出现差异，可在修复并重新构建后运行以下命令。
回放只用于可信的、会终止的单文件程序。Python 参照 VM 在进程内执行，Rust 子进程限时 5 秒。

```bash
uv run --frozen --with hypothesis python -m tests.property.vm_fuzz --replay rust/target/fuzz/write-17.ort --rust-only
```

回放会核对源码与保存的副本。只有旧版单独的 `.ort` 时，省略 `--rust-only` 走双端对拍，
出错程序另传 `--expect` 和 `zero`、`index`、`key`、`step` 或 `length`。

[独立验证](property/test_rust_semantics.py)还检查五组多模块程序的手写预期，并在新进程
禁止导入 Python typed VM。构建 release CLI 后运行下列命令，`-m ""` 包含慢测试。
跨方言一项还需要可加载的 PyO3 扩展和 `OORT_CORE_VM=rust`。覆盖边界见
[退役条件](../docs/design/20-typed-vm-retirement.md)。

```bash
uv run --frozen --with hypothesis python -m pytest tests/property/test_rust_semantics.py -q -m ""
```

## 编写约定

- 需要执行一段 Oort 源码时，使用 `run_source` fixture：

  ```python
  def test_something(run_source):
      result = run_source("print(1 + 2)\n")
      assert result.stdout == "3\n"
      assert result.value == 3
  ```

- 需要执行一个 `.ort` 文件（尤其是多文件模块）时，使用 `run_file` fixture：

  ```python
  def test_module(run_file, tmp_path):
      result = run_file(tmp_path / "main.ort")
      assert result.stdout == "42\n"
  ```

- 需要构造编译器（例如测试错误路径）时，使用 `get_compiler("NOT_EXIST -t eval")`
  或参数列表 `get_compiler(["NOT_EXIST", "-t", "eval", "-I", str(path)])`。
  语法/语义错误通过 `SystemExit` 结束；运行期/导入错误通过 `CompilerError` 结束。
- 未实现特性的诊断放在 `unit/frontend/test_unsupported.py`，用参数化列表维护。
- [示例索引](../docs/examples.md)与 `NN_NN_` 编号入口一一对应。`integration/test_examples.py` 按方言和导入词法单元核对公开标准库路径，
  不把注释或字符串中的伪代码算成导入。导入检查只保证模块有入口，具体用法和输出仍需评审。
  将手写预期登记到 `EXPECTED_OUTPUTS`。计时和手写 JSON 解析器单独核对，辅助模块不加编号。
  Markdown 标题示例同时验证可选解析器缺失时的提示。跨方言示例在 Rust CI 也用 PyO3 执行。
- 测试文件按**被测子系统**命名，而不是按实现文件命名。

## REPL 测试

REPL 按层次测试，不依赖手动输入：

- **单元**：括号/换行后处理、`is_complete` 判断、`ReplSession` 状态迁移；
- **集成**：脚本化 transcript（多行、错误恢复、变量持久化、空行、输出格式）；
- **子进程**：用管道 stdin 启动真实 CLI，检查退出码、stdout/stderr 与 EOF；
- **PTY（可选）**：Ctrl-C/Ctrl-D、行编辑、历史与粘贴，跨平台成本较高；
- **人工冒烟**：终端显示、颜色与快捷键等无法稳定自动化的部分，
  使用 `private/repl-smoke.md`（该目录不公开）。

自动化测试放在本目录；`private/` 只放人工检查清单。
词法后处理与 REPL 重构设计见
[OP 0008](../docs/proposals/0008-lexer-postprocessing-and-repl.md)。

## 覆盖范围

| 领域 | 测试文件 |
|------|----------|
| 提案编号、正文状态、索引与站点导航 | `unit/test_proposal_index.py` |
| 词法 | `unit/frontend/test_lexer.py` |
| Token 后处理/完整性 | `unit/frontend/test_token_processor.py` |
| 解析与优先级 | `unit/frontend/test_parser.py` |
| AST 打印 | `unit/frontend/test_ast.py` |
| 名称解析/作用域 | `unit/frontend/test_semantic.py` |
| 方言分析器分发 | `unit/frontend/test_analyzer_dispatch.py` |
| `oort-core` 类型模型 | `unit/frontend/test_core_types.py` |
| `oort-core` 类型检查 | `unit/frontend/test_core_checker.py` |
| `oort-core` ADT 类型 | `unit/frontend/test_core_types.py` |
| 类型化 Binding / 作用域布局 | `unit/frontend/test_bindings.py` |
| 诊断配对/排序 | `unit/frontend/test_error_handler.py` |
| 未实现特性诊断 | `unit/frontend/test_unsupported.py` |
| VM/解释器错误差分 | `unit/backend/test_vm_error_diff.py` |
| 导入语法与 AST | `unit/frontend/test_imports.py` |
| 基础语句/增强赋值 | `unit/runtime/test_basic.py` |
| 控制流 | `unit/runtime/test_control_flow.py` |
| 声明与解包 | `unit/runtime/test_declarations.py` |
| 函数与闭包 | `unit/runtime/test_functions.py` |
| 匿名 lambda 参数 | `unit/runtime/test_anonymous_params.py` |
| DSL 声明、入口与名称解析 | `unit/frontend/test_dsl.py` |
| object 接收者分派、闭包逃逸、重入与异常恢复 | `unit/runtime/test_dsl_receivers.py` |
| 默认值/关键字/变长/块参数 | `unit/runtime/test_parameter_binding.py` |
| 解释器运行时隔离 | `unit/runtime/test_runtime_isolation.py` |
| `oort-core` 执行 | `unit/runtime/test_core_execution.py` |
| `oort-core` 模块导入 | `unit/runtime/test_core_modules.py` |
| `oort-core` ADT/match 执行 | `unit/runtime/test_core_adt_execution.py` |
| `oort-core` 函数值 | `unit/runtime/test_core_function_values.py` |
| 宿主投影/原生模式 | `unit/runtime/test_host_boundary.py` |
| 迭代器协议/流式 for | `unit/runtime/test_iterators.py` |
| 集合助手 | `unit/runtime/test_collection_builtins.py` |
| `path` 模块 | `unit/runtime/test_path_module.py` |
| `markdown` 与 `diff` 模块 | `unit/runtime/test_text_modules.py` |
| `json` 模块 | `unit/runtime/test_json_module.py` |
| `math` / `string` 模块 | `unit/runtime/test_math_string_modules.py` |
| `std/` 导入、文件隔离与缓存 | `unit/runtime/test_native_modules.py`、`unit/runtime/test_module_resolution.py` |
| `io` / `os` / `ord` / `chr` | `unit/runtime/test_io_os_modules.py` |
| `io.list_dir`、`io.create_tree`、并发创建与中断清理 | `unit/runtime/test_directory.py` |
| `io.stat`、只读快照、符号链接与无效路径 | `unit/runtime/test_file_info.py`、`unit/runtime/test_runtime_errors.py` |
| 操作失败、程序错误、导入和宿主故障分类 | `unit/runtime/test_runtime_errors.py` |
| `result.attempt` 保护范围、缓存重抛、上下文隔离与显示、字节码位置缺失 | `unit/runtime/test_result_module.py`、`unit/frontend/test_render.py`、`unit/backend/test_serialize.py` |
| `errors.application` 构造、原因链、枚举身份、不可变载荷和缓存命中 | `unit/runtime/test_errors_module.py` |
| object 预置模式、守卫、嵌套解包与可变载荷隔离 | `unit/runtime/test_object_patterns.py`、`unit/runtime/test_result_module.py` |
| 模块路径解析 | `unit/runtime/test_module_resolution.py` |
| 模块加载/缓存/循环 | `unit/runtime/test_modules.py` |
| 类与继承 | `unit/runtime/test_classes.py` |
| 运算符重载 | `unit/runtime/test_operators.py` |
| 相等性/键协议 | `unit/runtime/test_equality.py` |
| 扩展方法/扩展运算符 | `unit/runtime/test_extensions.py` |
| 容器与切片 | `unit/runtime/test_collections.py` |
| 内建函数 | `unit/runtime/test_builtins.py` |
| CLI | `integration/test_cli.py` |
| REPL | `integration/test_repl.py` |
| 示例程序 | `integration/test_examples.py` |
| JSON showcase | `integration/test_json_example.py` |
| 属性测试 | `property/test_properties.py`（`uv run --with hypothesis pytest tests/property`） |
