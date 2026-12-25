# 从源码到 Rust VM

第一次读代码时，选一个能说清预期的函数。这里选 `08_21` 的 `mutate` 和 `08_22` 的 `counter`。前者在列表里写入 9 再读出，后者在创建者返回后继续修改局部变量。先预测结果，再找出哪个阶段负责这项行为。

## 一张图选对入口

图中 `-t` 是 Python 命令行 `oort` 的目标。方言决定检查规则，目标决定接下来走哪条路径。方括号中的命令在该处输出中间结果并停止。

```text
.ort / -c
  │
  └─ Compiler._run_input → 选择方言 → 解析 → AST             [-t ast]
       │
       ├─ object → Pass1 ──────────────────────────┐
       └─ core   → 注入 prelude → Pass1 → 类型检查 ──┤           [-t types]
            ┌──────────────────────────────────────┘
            ↓ 各自完成分析后的 AST                           [-t astm]
            │
            ├─ 树遍历 AST → Python ASTInterpreter             -t eval
            │
            ├─ 动态 HIR                                    [-t hir]
            │    └─ 动态字节码                              [-t bc]
            │         └─ Python BytecodeVM                   -t vm（默认）
            │
            └─ 仅 core → 各模块 typed HIR                    [-t thir]
                 └─ 模块产物 → 链接 → TypedProgram          [-t tbc]
                      └─ Python TypedCodeVM                  -t tvm

从源码另行生成文件                 Rust CLI 读取 .obc
compile_obc.py          → kind 0 → 动态 Vm（支持子集）
compile_obc.py --bundle → kind 2 → TypedVm
```

- `core` 也能选 `vm` 或 `eval`。这时先检查类型，再沿共享动态路径执行。`-t tvm` 在 Python 进程中执行 typed 字节码，不启动 Rust CLI。
- `scripts/compile_obc.py` 的 `compile_file` 复用编译器组件，自己组织前端和写文件步骤。普通模式即使收到 core 源码也生成 kind 0。要在 Rust 上重跑本文的 typed 示例，应指定 `--bundle`。
- 动态模块导入 core 库时，还有一次**按导入边界**作出的选择，见下方调用图。交互会话的入口是 `ReplSession`，执行走树遍历解释器。

Python 文件以下相对于 `src/oort_lang/`。先查 `driver/compiler.py` 的 `Compiler._run_input`，再根据问题选一行往下读。

| 要查什么 | 入口与数据 | 对照 |
|---|---|---|
| 语法、名字或类型从何而来 | `semantics/analyzer.py` 的 `create_semantic_analyzer`、`semantics/core/checker.py`。比较 `ast` 与 `astm`，用 `-t types` 查 core 的推断过程 | [解析器](02-parser.md)与[类型检查器](09-core-typechecker.md) |
| 为什么默认运行和 typed 路径表现不同 | `runtime/interpreter.py`、`runtime/bytecode_vm.py`、`bytecode/typed_vm.py` 三个执行入口 | [动态执行规则](../spec/12-hir-bytecode-vm.md)和[支持矩阵](../spec/06-conformance.md) |
| 类型信息怎样进入指令 | `hir/typed_link.py` 收集模块，`hir/typed.py` 降为 typed HIR，`bytecode/typed_compile.py` 把操作编码到函数原型 | [Typed 字节码](../spec/14-typed-bytecode.md) |
| 为什么模块里有函数却找不到 | `bytecode/typed_artifact.py` 构建、复用和链接产物。比较逐模块 `thir` 与链接后的 `tbc` | [模块链接与根导出](10-typed-backend.md#从类型检查到模块链接) |

## Rust 从哪一行接手

下面的文件相对于 `rust/oort-vm/src/`。按输入选择一条横向路径，再沿纵向进入执行器。

```text
main.rs
  ├─ 单文件 → lib.rs · Program::from_bytes
  │             ├─ kind 0 → obc.rs · read_module ──────────────→ Code::Dynamic
  │             ├─ kind 1 → typed/decode.rs · read_typed_module ─┐
  │             └─ kind 2 → typed/decode.rs · read_linked_bundle ┤
  └─ --link → lib.rs · Program::link                             │
                 └─ read_typed_artifact → typed/link.rs ─────────┴→ Code::Typed

Program::disassemble → disasm.rs  （只读，不执行）
Program::run
  ├─ Code::Dynamic → vm.rs · Vm::run_main
  └─ Code::Typed   → typed/vm.rs · TypedVm::run_main
                       └─ execute_main → execute ⇄ call
```

`--link` 接受根模块和依赖的独立 typed artifact。`--bundle` 产生的是已链接结果。两条路可以交叉检查链接器。Rust CLI 把程序的 `print` 写到 stdout，把最终值和可选的 `--trace` 写到 stderr。

### 动态路径的最短练习

在仓库根目录构建一次 Rust CLI，从最短的 `print` 调用开始。以下命令分别验证默认 Python VM 和 Rust 动态 VM。

```bash
cargo build --manifest-path rust/Cargo.toml --locked --release
uv run --frozen oort examples/00_basic/00_00_hello_world.ort
uv run --frozen python scripts/compile_obc.py examples/00_basic/00_00_hello_world.ort -o rust/target/hello.obc
rust/target/release/oort-vm --trace rust/target/hello.obc
```

两条路径都打印 `Hello, world!`。Rust 最后另报 `value: null`，这是主函数的返回值。想知道为什么字符串和函数都进了寄存器，可依次看三处。

1. Python 的 `runtime/bytecode_vm.py` 从 `BytecodeVM.run` 进入 `_execute`。生成文件时，`compile_obc.py` 将动态 HIR 编成字节码，交给 `bytecode/serialize.py` 的 `write_obc` 写出。
2. Rust 在 `vm.rs` 的 `Vm::new` 把 `print` 登记为原生函数。`run_main` 选择是否追踪，`execute` 为本次调用创建 `Vec<Value>`。本例 `LOAD_G` 取函数，`LOAD_K` 取字符串，两条 `MOVE` 将二者排在相邻槽里。
3. 在 `CALL` 分支跟进 `invoke` 和 `call_native`，找到 `NativeFn::Print`。动态 `CALL` 用 C 表示参数个数，把结果写回 A。typed `CALL` 用 B 表示参数个数，把结果写到 C。解读操作数前先核对 kind。

**覆盖范围**。当前 Rust 动态 `execute` 会拒绝需要闭包 cell 的函数。下文的闭包练习走 Rust typed 路径。默认 Python VM 对某个样例执行成功，不能据此推断 Rust 动态 VM 也支持它。

### 沿一次 typed 调用阅读

| 停在哪 | 先问什么 | 代码里的答案 |
|---|---|---|
| `typed/mod.rs` 的 `TypedProto` | 如何知道函数需要多少槽？ | `register_count` 决定帧长度，`cells` 指出哪些槽要共享。指令、常量、参数与类型信息随原型传入 |
| `typed/vm.rs` 的 `call` | 一次调用从哪里拿实参？ | 普通函数按索引查原型，检查实参，从 `FramePool` 取得寄存器向量，逐个克隆值到参数槽。闭包还传入捕获环境 |
| `execute` 的指令循环 | 当前 PC 读写了谁？ | 对照 `typed/opcodes.rs`、反汇编和该 opcode 的分支。A、B、C 的意义由具体指令决定 |
| `typed/value.rs` 的 `TypedValue` | 克隆会不会复制列表内容？ | 列表和 cell 存在共享引用里。克隆值时沿用原来的共享对象。标量、函数索引和闭包有各自的表示 |
| `RET` 和 `FramePool::release` | 返回后还留下什么？ | 结果交给调用者，清除帧中的值并复用向量容量。闭包快照或其他别名仍可保留对象 |

这里的帧是每次调用使用的寄存器向量。当前 `call` 会递归进入 `execute`。统一帧管理、共享堆和非移动标记清扫属于 [Design 21](../design/21-shared-runtime.md) 的后续工作。

### 谁在调用 core 函数

```text
Python 执行 object（vm 或 eval）
  └─ ModuleLoader → execute_core_module → TypedBoundaryFunction._invoke
       ├─ B1 → Python TypedCodeVM
       └─ B3 → PyO3 · typed/embed/python.rs → Rust TypedVm

Rust 宿主
  └─ E1 → typed/embed.rs · Module::load → instantiate
           └─ Instance::bind → Instance::call → Rust TypedVm
```

`OORT_CORE_VM` 只控制上图中的 B1/B3 选择。`bytecode/typed_boundary.py` 的 `_rust_exports` 处理 `auto`、`python` 和 `rust`。定位跨界问题时分别强制两条路径，见[构建与验证命令](10-typed-backend.md#b3-进程内-rust-边界)。

当前 B1 对每个容器参数复制，B3 在 PyO3 转换时复制。E1 走自己的宿主值与实例归属检查，相关测试见 `typed/embed/tests.rs`。同一次 core 内部调用可以共享列表。[OP 0034](../proposals/0034-container-contracts.md) 将改变方言之间的容器行为，当前结果仍按 [Spec 07](../spec/07-modules.md#跨方言函数调用) 解读。

## 跟一条写入指令

在仓库根目录运行。已完成上面的动态练习时，可以跳过构建步骤。生成的 bundle 位于 `rust/target`。

```bash
cargo build --manifest-path rust/Cargo.toml --locked --release
uv run --frozen oort -t thir examples/08_core/08_21_typed_collection_surface.ort
uv run --frozen oort -t tvm examples/08_core/08_21_typed_collection_surface.ort
uv run --frozen python scripts/compile_obc.py --bundle examples/08_core/08_21_typed_collection_surface.ort -o rust/target/08_21.obc
rust/target/release/oort-vm --disasm rust/target/08_21.obc
rust/target/release/oort-vm --trace rust/target/08_21.obc
```

在 `mutate` 内找 `xs[0] = 9`。这次编译的关键位置如下。寄存器号和 PC 仅用于核对这一版输出，重新编译时先按函数和操作定位。

| 源码 | Typed HIR | Rust 指令与执行结果 |
|---|---|---|
| `var xs: List[Int] = [1, 2, 3]` | `BUILDLIST R3 (R0, R1, R2)`，存入 `slot4` | 三条 `MOVE` 排列输入，PC 6 的 `NEW_LIST` 创建列表，PC 7 存入 R4 |
| `xs[0] = 9` | 编号 8 为 `SET_ITEM R5[R6] = R7` | PC 11 通过 R5 修改列表，R6 为索引 0，R7 为新值 9 |
| `xs[0]` | 再读 `slot4` 到 R8，`GET_ITEM` 取值 | PC 12 从 R4 取出 `[9, 2, 3]`，PC 14 得到 9 |

先看 `typed/vm.rs` 中的 `LOAD_L`，再看 `SET_ITEM`。写入只通过 R5，下一次读取从 R4 开始。两处仍能看见同一修改，原因在于 `TypedValue::List` 持有同一个 `Rc<RefCell<Vec<TypedValue>>>`。仅凭写入前两处打印的内容相同，还无法判断对象身份。

若 HIR 正确而指令的下标或源寄存器不对，查 `typed_compile.py` 对 `SetItem` 的编码。若同一指令在两个 VM 上表现不同，对照 Python 的 `TypedOp.SET_ITEM` 和 Rust 的 `SET_ITEM`。复测入口为 `tests/integration/test_core_collections.py`。

## 跟一份逃逸的状态

换成 `08_22_typed_function_values.ort`。`counter` 先返回一个闭包，`use_counter` 再调用它三次。预测最后一行的第一个数，然后对照追踪。

```bash
uv run --frozen oort -t tbc examples/08_core/08_22_typed_function_values.ort
uv run --frozen python scripts/compile_obc.py --bundle examples/08_core/08_22_typed_function_values.ort -o rust/target/08_22.obc
rust/target/release/oort-vm --trace rust/target/08_22.obc
```

1. **编译时确定捕获**。`hir/lower.py` 生成 `LoadOuter` 和 `StoreOuter`。`compile_typed_module` 追溯创建者，`cell_slots` 算出 `counter` 的槽 1 需要共享。
2. **进入创建者**。`execute` 按 `proto.cells` 包装槽，`STORE_L` 把 0 写入 cell。`MK_CLOSURE` 保存寄存器快照。快照中的槽 1 和原槽持有同一份 cell。
3. **创建者返回**。`counter` 的帧已归还，`use_counter` 的局部变量 `c` 持有返回的闭包。之后的访问沿着下面这条路径进行。
4. **再次调用**。在 `typed/value.rs` 中，`closure_slot` 按深度和槽号找到快照里的值。每次执行 `LOAD_OUTER → ADD_I → STORE_OUTER` 后重新读出 `n`，三次返回 1、2、3。`use_counter` 返回 6。

```text
use_counter 的 c
  └─ TypedValue::Closure → TypedClosure
                            ├─ index       → lambda 的函数原型
                            └─ snapshot[1] → Cell → 0 → 1 → 2 → 3（先后值）
```

`--trace` 中调用方的 `CALL` 行带着执行结果，在被调用函数的 `RET` 之后输出。复测捕获、重新赋值与跨层访问时看 `tests/integration/test_core_function_values.py`。两个完整样例的 stdout 由 `tests/integration/test_examples.py` 中的 `EXPECTED_OUTPUTS` 校验，Rust 差分入口见[贡献指南](https://github.com/fyabc/oort-lang/blob/main/CONTRIBUTING.md#rust-vm-与跨方言调用)。
