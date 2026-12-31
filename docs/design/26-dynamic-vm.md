# Rust 动态 VM 的能力与接管条件

**状态（2026-12-31）**　DVM0 调研，以 `d8b8fc0` 为基线。下文区分原型实测、建议的实现顺序和默认切换条件。
`oort-object` 现行语义见[支持矩阵](../spec/06-conformance.md)，执行入口见[执行路径图](../implementation/11-execution-map.md)。

## 为什么要在执行前判断能否运行

```oort
print("before")
print([3])
```

Python 动态 VM 打印两行。Rust 动态 VM 先打印 `before`，随后在构造列表时拒绝指令 50。
此时换成 Python 从头运行，用户会看到两次 `before`。把第一次输出换成写文件，重复操作就可能破坏数据。

因此要分清两类失败。加载前可以检查格式、声明、已知的指令缺口和依赖。执行中才知道的类型、回调与系统错误须留在原执行器报告。
**任何用户代码开始运行后都不得自动换后端重试**。预检也不能为了探测能力先执行一次模块初始化。
这是默认切换前的要求，原型尚未满足。

## 哪些工作可以提前做

动态脚本和静态计算都要使用模块、对象和宿主能力。先把一条路径做完再看另一条，容易把静态签名、固定布局和无回调的假设带到动态侧。
反过来，要求静态执行器为所有操作支付动态派发成本，也会丢失编译期信息。

| 候选方案 | 可以直接利用的能力 | 风险与取舍 |
| --- | --- | --- |
| 长期由 Python 执行动态代码 | 完整对象模型和库，便于快速验证 | 混合程序仍依赖 Python 执行环境，独立嵌入受限 |
| 全部降到当前 typed 指令 | 复用现有链接器和部分执行逻辑 | 动态查找、运算符协议、开放对象和回调仍要单独表达。擦除或猜测类型会改变合法程序行为 |
| 两套独立 Rust 运行时 | 两边可独立交付 | 重复承担模块、资源、调用、异常和根管理，跨界更难保留身份 |
| 共享运行实例，保留两种指令解释 | 可分别演进派发和静态特化，在同一实例维护调用来源与能力 | 需要先明确实例归属、临时根和回调。首选这一方案，逐项验证共享范围 |

沿用 [Design 21](21-shared-runtime.md) 的分工。动态侧提前验证宿主接口与对象模型，
typed 侧先完成正式接管。允许动态侧先行开发和显式试用，两个默认切换分别评审。

## DVM0 指令盘点

Python 的 `src/oort_lang/bytecode/opcodes.py` 定义 67 个 `Op`，包括保留前缀。
Rust 的 `rust/oort-vm/src/vm.rs` 中，`execute` 的主分派显式列出其中 33 个，其余 34 个没有执行分支。
计数按操作码逐个展开并列模式。常量定义、反汇编、辅助运算函数和测试代码均不计入。
**有分支只说明能进入相应代码**，不保证参数形式、值类型、错误或对象协议已经覆盖。

| 领域 | 主分派已有分支 | 缺少的执行分支 |
| --- | --- | --- |
| 值与绑定 | `LOAD_K`、`LOAD_L`、`STORE_L`、`LOAD_G`、`STORE_G`、`DEF_FUN`、`MOVE` | `EXTEND`（保留前缀，Python 按空操作处理） |
| 数值与比较 | `ADD`、`SUB`、`MUL`、`DIV`、`FLOORDIV`、`MOD`、`EQ`、`NE`、`LT`、`LE`、`GT`、`GE`、`NEG`、`POS`、`INVERT`、`NOT` | `POW`、`SHL`、`SHR`、`BAND`、`BOR`、`BXOR`、`IN`、`NOT_IN`、`IS`、`IS_NOT` |
| 跳转与迭代 | `JUMP`、`JUMP_FALSE`、`JUMP_TRUE`、`OPEN_ITER`、`ITER_NEXT` | `UNPACK` |
| 调用与捕获 | `CALL`、`RET` | `CALL_KW`、`LOAD_OUTER`、`STORE_OUTER`、`MAKE_CLOSURE`、`FRESH` |
| 容器 | 无构造和下标分支 | `NEW_LIST`、`NEW_TUPLE`、`NEW_SET`、`NEW_DICT`、`GET_ITEM`、`SET_ITEM`、`BUILD_SLICE` |
| 对象与模块 | `BUILD_CLASS`、`GET_ATTR`、`SET_ATTR` | `SUPER`、`REGISTER_EXT`、`IMPORT` |
| 枚举和错误 | 无 | `BUILD_ENUM`、`MATCH`、`THROW`、`TRY`、`CATCH`、`CATCH_GUARD`、`RETHROW` |

另有四项限制不能靠数指令发现。

- `OPEN_ITER` 处理列表和字符串。原型会复制列表元素形成快照，需另查迭代期间的修改和用户迭代协议。
- 带闭包共享槽的函数、默认参数和部分参数种类在进入函数时就可能失败。只写 `CALL_KW` 仍缺参数绑定语义。
- `BUILD_CLASS` 明确拒绝继承与元类。它登记普通方法，不能据此认定描述符中的类方法、槽和运算符都已生效。
  要检查能加载但丢失语义的情况，优先补显式拒绝与反例。
- `Vm::new` 登记 `print`、`clock`、`range`。即使反汇编能显示 `IMPORT`，仍需模块解析、初始化和库实现。
  通过 `OORT_CORE_VM=rust` 调用某个静态函数时，动态调用方仍在 Python 进程内运行。

## 复查方法与样例

在仓库根目录构建 release CLI。把下表各例单独存成 `probe.ort`，依次运行。
文件导入例另在同目录放 `dep.ort`，内容为 `def twice(x) { x * 2 }`。
只使用本机编译、来源可信的字节码。每次确认编译成功，再执行本次生成的文件。

```sh
cargo build --locked --manifest-path rust/Cargo.toml --release --bin oort-vm
uv run --frozen python -m oort_lang --plain -t vm probe.ort
uv run --frozen python scripts/compile_obc.py probe.ort -o probe.obc
rust/target/release/oort-vm probe.obc
```

Windows x86-64，CPython 3.12，rustc 1.100.0。表内 `↵` 代表换行。每例都成功编译为动态 `kind=0`。
成功例的 Rust 程序输出符合预期，另在诊断流报告最终值。拒绝例的 Rust 进程退出码均为 1。

| 源码 | 手写预期，Python VM 已核对 | Rust 动态 VM 实测 |
| --- | --- | --- |
| `print(1 + 2)` | `3` | 通过 |
| `class A { def f() { 7 } }↵print(A().f())` | `7` | 通过 |
| `print([1, 2][0])` | `1` | `NEW_LIST`，50，尚未到下标操作 |
| `import "std/string"↵print(string.upper("ab"))` | `AB` | `IMPORT`，63 |
| `from "./dep" import twice↵print(twice(3))` | `6` | `IMPORT`，63 |
| `def inc(x = 3) { x + 1 }↵print(inc())` | `4` | 函数入口拒绝默认参数 |
| `def outer(x) { return do(y) { x + y } }↵print(outer(2)(5))` | `7` | 拒绝闭包共享槽 |
| `def inc(x) { x + 1 }↵print(inc(x = 5))` | `6` | `CALL_KW`，66 |
| `print("before")↵print([3])` | `before↵[3]` | 已输出首行，随后拒绝 50 |
| `#lang oort-core↵print(2 + 1)` | `3` | 预置声明触发 `BUILD_ENUM`，64 |

最后一例单独跟踪 core 擦除路径。它不能代表 Rust typed 执行器的结果，也不能用来要求动态方言新增语法。
### 自动回归怎样判定结果

在构建 release CLI 后运行下列命令。第一条覆盖上表，第二条另查已有的动态与 typed 差分。

```sh
uv run --frozen python -m pytest -v tests/unit/backend/test_dynamic_vm_baseline.py
uv run --frozen python scripts/rust_vm_check.py --diff-only
```

十例各有三项检查。前九例使用默认的 object 方言，最后一例明确选择 core 擦除。
Python 的 `eval`、`vm` 入口分别与手写输出、空诊断和成功退出对照。Rust 测试以动态 CLI 为唯一执行器，
没有构建时明确跳过。Rust CI 在构建后再运行这些测试。

1. **生成与解码**。在空目录写入入口和所需的 `dep.ort`。编译后用 Python 动态读取器验证产物种类和导入说明，
   再要求 Rust `--disasm` 能读取主函数，诊断流为空。反汇编通过只说明能读到程序。
2. **加载与初始化**。两个导入例当前在执行 `IMPORT` 时拒绝，尚未进入依赖加载或初始化。
   DVM4 接入后再增加缺失依赖、初始化失败和初始化次数的独立检查。
3. **执行**。成功时核对完整输出和最终值。未支持项必须以退出码 1、指定原因和位置拒绝。
   普通指令核对失败位置，函数入口核对调用帧。部分输出例还要求失败前仅打印一次 `before`。
   这里记录了原型的缺陷，后续改为预检时要把它改成无输出并验证拒绝阶段。

在 `a1e88e7` 上复验，Python 两个入口各通过十例。Rust 达到语言预期的有两例，另八例符合已知拒绝记录。
测试通过表示观察结果符合记录。若新实现能执行原先拒绝的程序，测试也会要求更新该项记录，再核对完整的手写预期。

## 接管条件

1. **可选择试用**。为公开支持的子集提供显式选择，标出未覆盖的语义。强制 Rust 时失败不得静默切回 Python。
   在触发用户副作用之前，拒绝静态可识别的未支持构造。
2. **可以评审默认切换**。按[规范](../spec/12-hir-bytecode-vm.md)核对返回值、标准输出、诊断与位置、失败前副作用、
   对象身份和模块初始化次数。用手写结果、独立模型和真实多模块项目交叉验证。分别覆盖 CLI、交互会话、混合调用与干净安装。
   先完成 typed 接管，另行决定 core 擦除路径的覆盖或替代方案。
3. **可以评审退役**。切换默认后仍保留可选对照。每个依赖 Python 动态 VM 的测试与工具都有替代判据，
   包括异常重试、循环引用、多实例隔离和长会话。验收后再决定是否移除。Python 前端、类型检查器和 AST 参照分别维护。

若预检漏掉已知缺口、输出被重复、同名模块串用、异常后会话状态受损，或者缺少可独立验证的预期，
保留原默认路径，先缩小试用范围。回退决定只对下一次尚未开始的运行生效。
相关条件见 [Python typed VM 退役](20-typed-vm-retirement.md)、[根与安全点](22-gc-roots-safepoints.md)和[跨方言契约](23-dialect-interop.md)。
