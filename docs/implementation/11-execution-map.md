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
            │    └─ 动态字节码                              [-t bc / registers]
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

## 怎样读寄存器报告

用一个字典构造观察函数的寄存器开销。下列命令只编译，不会调用 `table`。

```bash
oort -t registers -c 'def table() { {: "a": 1, "b": 2 :} }'
```

找到 `table` 一行。两个键和两个值各占一格，字典结果占一格，所以 HIR 需要 5 格。
构造字典时，编译器再把两对键值复制到 4 个连续位置。因此函数需要
`9/256 slots = HIR 5 + workspace 4`。同一函数中的调用和集合构造共用这段工作区，取最大值。

- `requests` 统计生成 HIR 时申请了几次寄存器。参数包括方法的隐式接收者，
  局部变量按绑定计数，同名遮蔽会另占一格。其余申请计作临时值。
- `HIR peak` 表示为 HIR 保留的槽位峰值。`reused` 是复用旧槽的次数，等于 `requests` 减去
  `HIR peak`。这几个数都不能告诉我们某一时刻还有多少值会被后续指令使用。
- 两个 `peak at` 分别标出 HIR 达到峰值的申请和工作区需求最大的指令。指令名沿用 HIR，
  例如 `BuildDict` 对应反汇编中的 `NEW_DICT`。没有额外工作区时只显示 HIR 峰值位置。

例如在无参函数里用 `var xs = []` 开头，写 63 行 `xs = xs + ["x"]`，最后返回 `len(xs)`。
虽然 `requests=257`，其中 252 次可以复用旧槽。函数只需给 `xs` 留 1 格，给临时值留 4 格，
再给调用留 2 格，总计 7 格。再加一行同样的拼接，申请次数增加 4，实际占用不变。

遇到 `HIR register limit`，先看哪次申请需要新槽 `R256`。例如依次声明 256 个局部变量，
即使初始化都只用同一个临时槽，最后一个绑定仍然没有位置。
遇到 `Bytecode register limit`，则看工作区的来源。64 对键值需要 129 格 HIR 和
128 格工作区，单次构造就会超限。缩短其他函数无法释放当前函数的槽位。

分配记录来自 `hir/lower.py`。动态编译与报告共用 `bytecode/registers.py` 的工作区计算。
报告只描述编译时的布局，不写入字节码文件，也不测量运行时内存。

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

[GC 完整程序示例](10-typed-backend.md#用-gc-运行完整程序)从 `examples/gc_program.rs` 调用 `Program::run_with_gc`，预检后也进入 `TypedVm::run_main`。若枚举能匹配却显示不对，检查 `typed/vm/managed/output.rs` 如何把声明编号、构造器编号和字段还原为显示值。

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

这里的帧是每次调用使用的寄存器向量。当前 `call` 会递归进入 `execute`。实验性的 [Rust 宿主接口](10-typed-backend.md#由-rust-宿主手动回收)可以在调用之间手动收集，也可以[在分配前自动收集](10-typed-backend.md#在长调用中自动回收)。统一帧管理和跨方言共享堆属于 [Design 21](../design/21-shared-runtime.md) 的后续工作。
空闲帧回到 `FramePool` 后寄存器已清空。要找回调期间仍需保留的调用者和排序快照，见 [GC 根枚举与安全点](../design/22-gc-roots-safepoints.md)。

### 谁在调用 core 函数

```text
Python 执行 object（vm 或 eval）
  └─ ModuleLoader → execute_core_module → TypedBoundaryFunction._invoke
       ├─ B1 → Python TypedCodeVM
       └─ B3 → PyO3 · typed/embed/python.rs → Rust TypedVm

Rust 宿主
  └─ E1 → typed/embed.rs · Module::load → instantiate / instantiate_with_gc / instantiate_with_gc_policy
           └─ Instance::bind → Instance::call → Rust TypedVm
```

`OORT_CORE_VM` 只控制上图中的 B1/B3 选择。`bytecode/typed_boundary.py` 的 `_rust_exports` 处理 `auto`、`python` 和 `rust`。定位跨界问题时分别强制两条路径，见[构建与验证命令](10-typed-backend.md#b3-进程内-rust-边界)。

当前 B1 对每个容器参数复制，B3 在 PyO3 转换时复制。E1 走自己的宿主值与实例归属检查，相关测试见 `typed/embed/tests.rs`。同一次 core 内部调用可以共享列表。[OP 0034](../proposals/0034-container-contracts.md) 将改变方言之间的容器行为，当前结果仍按 [Spec 07](../spec/07-modules.md#跨方言函数调用) 解读。

启用 GC 时，Rust 宿主从 `typed/embed.rs` 的 `call_inner` 进入[嵌套列表转换](10-typed-backend.md#传入和取回嵌套列表)。[PyO3 实验入口](10-typed-backend.md#pyo3-的-gc-实验入口)从 `typed/embed/python/managed.rs` 进入。两者共用 `typed/vm/managed/host.rs` 的 `transfer`，由它保存临时根并在调用结束时清理。

## Rust typed VM 执行统计

先用 `--stats` 看整次运行，再加 `--trace` 看具体指令。以下命令在仓库根目录运行。

```bash
cargo build --manifest-path rust/Cargo.toml --locked --release
uv run --frozen python scripts/compile_obc.py --bundle examples/08_core/08_22_typed_function_values.ort -o rust/target/08_22.obc
rust/target/release/oort-vm --stats rust/target/08_22.obc
```

`--stats` 适用于 typed 单模块、已链接的 bundle 和 `--link`。程序输出仍在 stdout，统计写到 stderr。执行失败时保留出错前的累计值和原错误。加载或链接失败尚未进入执行阶段，没有统计。动态字节码和 `--disasm` 不能使用此开关。

| 字段 | 怎么数 |
|---|---|
| `instructions` | 每次派发一条字节码加一，包括跳转、返回和报错的指令。循环中的同一个位置可以计多次 |
| `calls`、`closure_calls` | 每次进入字节码函数加一，排除 `<main>`。闭包调用是其中的子集。绑定方法转发只算一次 |
| `native_calls` | 进入 `print`、`len`、`sorted` 或内部对象辅助函数的次数。原生函数没有字节码帧。`sorted` 调用用户提供的键函数会另计入 `calls` |
| `frames`、`max_depth` | 累计取得的帧数和同时活跃的帧数峰值。CLI 的 `<main>` 占第一帧，深度为 1。Rust 宿主直接调用时导出函数是第一帧 |
| `frame_reuses` | 从帧池取到旧寄存器向量的次数。旧向量仍可能扩容 |
| `allocations` | 执行期间新建的列表、元组、集合、字典、ADT 实例、对象、迭代器、闭包和 cell。别名和共享引用的克隆不增加计数。列表切片读取会新建列表，切片赋值不增加列表数 |
| `boundary` | [Rust 宿主调用](10-typed-backend.md#rust-宿主调用)的输入与输出检查和复制。CLI 直接运行的程序没有经过该接口，四项均为零 |

**手算一个小程序**。`scripts/rust_vm_check.py` 的 `stats_check` 用 `def add(a: Int, b: Int) -> Int { a + b }` 和 `print(add(2, 3))` 做对照。当前编译器生成的主函数执行 13 条指令，`add` 执行两次加载、一次加法和一次返回，共 17 条。`calls=1`、`native_calls=1`，最深时 `<main>` 和 `add` 同时活跃，`max_depth=2`。成功时可按 `--trace` 的指令行数复核。出错的指令可能没有对应的完成记录。

**读闭包样例**。只看 `use_counter` 及其内部调用，`counter()` 构建一份捕获环境和一个 cell。后面三次 `c()` 使用同一份状态。这段共进入五次字节码函数，包括 `use_counter` 自己。工厂返回后帧可复用，闭包仍能访问 cell。上方命令运行的是整个 `08_22`，还包括其他函数、循环捕获和嵌套调用。

统计的是逻辑对象的创建次数。字符串、整数内部存储、临时向量、宿主转换、打印和返回值格式化不在 `allocations` 中。观察分配字节数和峰值时另用 `typed_heap`。对象是否仍存活、两次访问是否指向同一对象，不能靠累计次数判断。

**源码入口**。`Program::run_with_stats` 接收 `&mut ExecutionStats`。`typed/vm.rs` 中的 `Run` 在一次执行期间借用帧池和计数器，递归调用及原生回调共享统计。`typed/stats.rs` 定义各个字段。普通 `run` 和 `call` 走空的 `Meter` 实现，编译器可在优化时消去记录操作。计数不依赖逐条格式化 trace。

## Rust typed VM 结构化追踪

要判断两次访问是否指向同一个对象，可以把事件写入独立的 JSON Lines 文件。下面这段 PowerShell 在仓库根目录运行，选出 `08_21` 中 `mutate` 的读写事件。

```powershell
cargo build --manifest-path rust/Cargo.toml --locked --release --bin oort-vm
uv run --frozen python scripts/compile_obc.py --bundle examples/08_core/08_21_typed_collection_surface.ort -o rust/target/08_21.obc
$log = "rust/target/08_21-$([guid]::NewGuid()).jsonl"
rust/target/release/oort-vm --trace-jsonl $log --stats rust/target/08_21.obc
$events = Get-Content -Encoding utf8 $log | ForEach-Object { $_ | ConvertFrom-Json }
$frames = ($events | Where-Object function -eq 'mutate').frame
$events | Where-Object { $_.frame -in $frames -and $_.event -in 'read','write' } |
    Select-Object seq, frame, event, index, object, value, site
```

`--trace-jsonl PATH` 只创建新文件，已有文件会被保留并报错。路径所在目录必须存在。可与 `--trace`、`--stats`、`--link` 一起使用，动态字节码和 `--disasm` 不支持。追踪默认关闭。文件可能含源码路径、实参和运行时值，分享前请检查内容。

### 怎样跟踪一次写入

1. 找 `call` 的 `function`、`file` 和 `frame`。`file` 来自字节码的源码表，可能是模块名。按 `caller` 和 `caller_pc` 回到调用点。主入口也产生一条 `call`，其 `caller` 为 `null`。
2. 看 `args` 中的引用。`{"kind":"list","id":1}` 表示本次运行中编号为 1 的列表。参数中两次出现同一个编号表示共享。两个内容相同的列表也能有不同编号。
3. 按 `seq` 找到 `write`，再找对同一 `object.id` 的 `read`。列表单项访问用 `index` 表示规范化后的下标，`key` 保留原值。还要检查中间是否又有写入或切片修改。`site` 给出当前字节码的 `pc`、`op` 和从 1 开始的行列号。缺少对应信息时为 `null`。
4. 闭包的 `alloc` 记录快照内的 `cells` 和父闭包 `parent`。通过 `call.closure` 可以找出多次调用，比较各帧读写的 cell 编号。快照里可能有未被函数使用的槽，实际访问以 `read` 和 `write` 为准。

### 第一版事件格式

每行一个 JSON 对象。`v=1`，`seq` 从 0 递增。以下字段用于调试，尚未承诺跨版本兼容。

| 事件 | 记录时机与关键字段 |
|---|---|
| `start`、`end` | 开始时记录后端和限制，正常结束或运行时失败时记录 `ok` |
| `call`、`return`、`native` | 字节码帧的进入和正常返回，原生函数只记录派发。帧池复用时分配新的帧号 |
| `step` | 指令执行前记录位置和原始操作数 `a`、`b`、`c`、`bx`。具体操作数含义由指令决定，部分字段表示立即数或索引。文本 `--trace` 则在指令完成时输出 |
| `alloc` | 新建的逻辑对象及目标寄存器。帧入口创建 cell 时还没有指令位置，原生辅助函数内部创建对象时寄存器可以为空 |
| `read`、`write` | 成功的下标、切片、对象字段和捕获槽访问。切片的 `slice` 按起点、终点、步长排列。赋值时 `value` 是写入值或替换列表的引用 |
| `global_read`、`global_write` | 读取或写入顶层值，记录名称和值 |
| `error`、`unwind` | 最内层失败指令记录错误，沿调用栈退出的上层帧分别记录展开 |
| `truncated` | 达到限制后替代 `end` 成为最后一条记录。文件没有结束标记时，应按不完整追踪处理 |

`--trace-limit N` 限制普通记录数，默认 100,000 条，包含 `start`，另留一条结束标记。文件上限 16 MiB，最多追踪 128 层字节码帧。到达限制后 VM 继续执行，不再写事件。参数和快照内的 cell 最多各列 16 个。字符串和错误消息预览最多 96 个字符，整数超过 256 位时只记录位数，省略的内容带有截断标记。整数和浮点数的值用字符串表示，引用通过编号表示，不递归展开容器。

`typed/events.rs` 用 `Weak` 登记已观察的共享对象。值可以正常析构，弱引用保留分配的控制块，防止地址复用导致误认。追踪会消耗额外内存。编号只在同一次执行内比较。事件中没有完整的堆快照、对象回收记录或逐寄存器历史，不能据此判断某个对象是否仍然存活。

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
