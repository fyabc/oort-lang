# 类型化后端与跨方言调用

排查问题时先确认入口。同一份 core 源码可以经过不同的运行时。
语言规则见 [Spec 07](../spec/07-modules.md#跨方言函数调用) 和 [Spec 11](../spec/11-core-probe.md)，
字节码约定见 [Spec 14](../spec/14-typed-bytecode.md)。

| 入口 | 执行路径 | 从哪里开始排查 |
|---|---|---|
| core 源码，`-t vm` / `-t eval` | 检查后擦除类型，使用共享字节码 VM 或树遍历解释器 | `driver/compiler.py` |
| core 源码，`-t thir` | 输出各模块链接前的 typed HIR | `hir/typed_link.py` |
| core 源码，`-t tbc` / `-t tvm` | 反汇编链接结果或用 Python typed VM 执行 | `Compiler._compile_typed_entry` |
| Rust CLI 或宿主 | 从编译产物开始，命令行运行整程序，宿主按签名绑定函数 | `rust/oort-vm/src/lib.rs` |
| object 脚本导入 core 库 | 动态侧调用绑定后的 core 函数，后端按 `OORT_CORE_VM` 选择 | `bytecode/typed_boundary.py` |

下文 Python 包内路径相对于 `src/oort_lang/`，命令从仓库根目录执行。

## 从类型检查到模块链接

1. **生成 typed HIR**。`hir/typed_link.py` 的 `load_typed_units` 按依赖顺序收集模块。
   `hir/typed.py` 读取检查器留下的类型信息，为同模块泛型调用生成具体实例。
   同一泛型函数以相同类型实参调用时可复用实例，内部名称包含模块标识，防止链接后同名函数相互遮蔽。
   遇到推断错误先查[类型检查器](09-core-typechecker.md)，实例生成的取舍见 [Design 15](../design/15-typed-ir.md)。
2. **编译和重定位**。`bytecode/typed_artifact.py` 的 `build_typed_artifacts` 为每个模块
   构建或读取缓存产物。`link_typed_artifacts` 校验依赖并合并声明，重映射函数和构造器编号。
   `encode_linked_bundle` 将链接结果编码到内存，`write_linked_bundle` 将相同字节写入文件。
   格式与符号设计见 [Design 19](../design/19-typed-module-abi.md)。
3. **保持 ADT 身份**。同名类型要区分声明模块和类型实参。Python 侧由 `adt_runtime_name`
   生成运行时名称，Rust 侧以重定位后的声明编号与实参标识类型。B3 把 Python 类型对象
   对应到 proto 的类型槽，再转换构造器和载荷。跨模块同名值误传时先检查 origin 与槽位映射。
   取舍见 [Design 18](../design/18-typed-adt.md)。
4. **执行根模块**。依赖模块提供可链接的定义，只有根模块保留入口 main。
   `build_typed_program_exports` 还返回根模块导出名，供动态侧绑定。
   Rust CLI 的 `--link` 可直接链接多份模块产物，与读取 Python 已链接的 bundle 分开验证。

## 运行时值表示

Python typed VM 使用装箱的 Oort 对象。Rust typed VM 的 `TypedValue` 直接存放布尔值、
浮点数和 `BigInt`，字符串与元组使用 `Rc`，列表、集合、字典及闭包共享的可变槽使用
`Rc` 与 `RefCell`。集合与字典目前用向量和线性查找。具体布局见
`rust/oort-vm/src/typed/value.rs`，它可以在不改变可观察语义的前提下调整。

### 枚举和类实例的相等比较

[指令 `EQ_ADT` 和 `NE_ADT`](../spec/14-typed-bytecode.md) 共用一次比较，`!=` 对结果取反。枚举先比较链接后的声明编号和完整类型实参，再比较构造器和各个字段。不同模块的同名枚举可以打印得完全一样，比较时仍能区分。类实例只比较是否是同一对象，包括它作为枚举字段的情况。

默认执行器的实现见 `typed/value.rs`。GC 执行器在 `typed/vm/managed/equality.rs` 直接读取堆里的字段，用待比较的值对逐步展开嵌套结构。两者都只在本次比较中记录已经访问的对象对，见[循环载荷的例子](../design/22-gc-roots-safepoints.md#133-比较相互引用的枚举和列表)。

## 用 GC 运行完整程序

启用 Cargo 特性 `typed-gc` 后，`Program::run_with_gc(policy, trace)` 可在独立堆上运行一份可信的 typed 程序。它沿用命令行的打印和报错格式，成功时返回最终值的显示文本。`Program::run` 和常规 `oort-vm` 仍使用 `Rc`。在仓库根目录复测枚举输出的命令如下。

```bash
uv run --frozen python scripts/compile_obc.py --bundle examples/08_core/08_03_adt_match.ort -o rust/target/shape.obc
cargo run --manifest-path rust/Cargo.toml --locked --features typed-gc --example gc_program -- stress rust/target/shape.obc
```

`stress` 在安全点强制收集，换成 `auto` 可按对象数自动回收。在文件名后加 `--trace` 查看指令。最后一行程序输出应为 `Circle(1)`，主函数的返回值另报 `value: null`。支持范围和失败案例见[完整程序对照](../design/22-gc-roots-safepoints.md#13-完整程序的输出返回值和异常)。

## Rust 宿主调用

`rust/oort-vm` 同时构建 `oort_vm` 库和 `oort-vm` 命令行工具。宿主可以直接链接
这个本地 crate，加载预编译的 oort-core 模块。调用时无需启动 Python 或创建子进程。
此处的宿主直接使用 Rust 值。动态方言入口仍在 Python 侧，使用下节的独立适配器。

在仓库根目录运行以下命令。样例从 Rust 传入 81 组阈值输入，并逐一验证十二个月的
4096 种开关组合，包括跨年、全开与全关。

```bash
cargo build --manifest-path rust/Cargo.toml --release
uv run --frozen python scripts/compile_obc.py --bundle rust/oort-vm/examples/rules.ort -o rust/target/rules.obc
cargo run --manifest-path rust/Cargo.toml --release --example embed -- rust/target/rules.obc
```

宿主可以先用 `module.exports()` 查看名称、签名和 ABI hash。下面的函数接受完整的
[v8 bundle](../design/19-typed-module-abi.md) 字节，按名称和预期签名绑定一次。

```rust
use oort_vm::{Module, Signature, Type, Value};

fn classify(bytes: &[u8]) -> Result<(), oort_vm::Error> {
    let module = Module::load(bytes)?;
    let mut instance = module.instantiate()?;
    let classify = instance.bind("classify", &Signature {
        params: vec![Type::Float, Type::Float],
        result: Type::Int,
    })?;
    for t in [15.0, 18.0] {
        let result = instance.call(&classify, &[Value::Float(t), Value::Float(0.7)])?;
        println!("{result:?}");
    }
    Ok(())
}
```

- **生命周期**。同一线程内共享只读代码。每个实例独立执行一次顶层初始化，失败时
  不返回实例。函数句柄只对绑定它的实例有效，释放实例后失效。默认使用 `Rc`，互相引用的闭包可能在实例销毁后仍占用内存。
- **值**。支持 Unit、Bool、任意精度 Int（`BigInt`）、Float、String，以及递归组合的
  List 和 Tuple。参数和结果按值复制。签名含其他类型时，绑定返回 `UnsupportedType`。
- **错误**。`ErrorKind` 区分加载、初始化、绑定、参数、执行和结果错误。嵌套参数
  错误带有 `arg[0][2]` 这类路径，能定位到函数时附源码位置。调用失败后可以继续调用，
  已执行的全局写入不会回滚。
- **适用范围**。仅加载可信编译产物。嵌入模式不提供 `print`，请让模块通过返回值交付结果。
  当前没有完整的字节码安全验证、执行预算或内存限额，Rust API 仍处于实验阶段。

### 由 Rust 宿主手动回收

启用 `oort-vm` 的 Cargo 特性 `typed-gc` 后，宿主可以在同一程序里分别创建两种实例。`module.instantiate()?` 沿用默认的 `Rc`。实验接口 `module.instantiate_with_gc()?` 为每个实例创建独立的非移动堆。以下片段使用[闭包样例](../design/21-shared-runtime.md#61-两个可复现的引用环)的 `probe`。

```rust
let mut vm = module.instantiate_with_gc()?;
let f = vm.bind("probe", &Signature {
    params: vec![Type::Int],
    result: Type::Int,
})?;
let result = vm.call(&f, &[Value::Int(2.into())])?;
assert_eq!(result, Value::Int(2.into()));
if let Some(stats) = vm.collect_garbage()? {
    println!("reclaimed {}, live {}", stats.reclaimed, stats.live);
}
```

- GC 实例在初始化前检查[整个模块](../design/22-gc-roots-safepoints.md#83-复测与范围)。不支持的类型、指令或原生函数会导致 `Initialize` 错误，执行中不会切换到 `Rc` 重试。
- GC 实例支持 `Int` 和元素类型递归满足这条规则的 `List`，允许零个参数。整数保持任意精度。其他签名（例如 `List[Bool]`）在绑定时返回 `UnsupportedType`。
- `collect_garbage()` 可以在初始化、调用成功或调用失败后执行。GC 实例返回本轮回收数和剩余活对象数，默认实例返回 `None`。使用 `instantiate_with_gc()` 时，长调用期间分配的对象要等返回后才能收集。销毁 GC 实例会释放整个堆。

用 `uv run --frozen python scripts/check_vm_roots.py --gc-host` 复测[初始化、重复调用、错误重试和销毁](../design/22-gc-roots-safepoints.md#9-rust-宿主手动回收)。CLI 和默认 PyO3 加载器不提供这个选项。

### 在长调用中自动回收

启用 `typed-gc` 后，也可以在实例化时传入 `GcPolicy`。策略从模块初始化开始生效。下面用 `pressure.ort` 的 `churn` 在一次调用中创建 20,000 个闭包环。

```rust
use oort_vm::GcPolicy;
use std::num::NonZeroUsize;

let mut vm = module.instantiate_with_gc_policy(GcPolicy::Automatic {
    min_objects: NonZeroUsize::new(64).unwrap(),
})?;
let f = vm.bind("churn", &Signature {
    params: vec![Type::Int],
    result: Type::Int,
})?;
assert_eq!(vm.call(&f, &[Value::Int(20_000.into())])?, Value::Int(40_000.into()));
let heap = vm.gc_heap_stats().unwrap();
println!("collections {}, peak {}", heap.collections, heap.peak_objects);
```

- `Automatic` 在分配下一个受管对象之前检查堆中已有多少个对象。收集后，下一次的阈值取存活对象数的两倍和 `min_objects` 中较大的值。64 是本例的实验参数，不能用它限制字节数或进程内存。
- `Manual` 等同于 `instantiate_with_gc()`。`Stress` 用于排查漏根，在受管分配和作用域交接时强制收集。三种模式都允许宿主主动调用 `collect_garbage()`。
- `gc_heap_stats()` 只读计数，默认 `Rc` 实例返回 `None`。`objects` 包括尚未清扫的垃圾，`peak_objects` 是实例创建以来的占用峰值。`collections`、`reclaimed` 分别累计收集次数和回收对象数。`table_bytes` 只计算槽表和空闲表容量，`next_collection` 只在自动模式下给出阈值。

仍只接受[手动模式](#由-rust-宿主手动回收)支持的模块和签名。对照结果和复测命令见 [Design 22 第 10 节](../design/22-gc-roots-safepoints.md#10-单次长调用中的自动回收)。

### 传入和取回嵌套列表

Rust 宿主用 `Type::List` 声明签名，用 `Value::List` 传值。手动、自动和强制回收都沿用按值复制的语义。下面调用 `rust/oort-vm/examples/gc_lab/typed/transfer.ort` 中的 `shuffle`。

```rust
let matrix = Type::List(Box::new(Type::List(Box::new(Type::Int))));
let f = vm.bind("shuffle", &Signature {
    params: vec![matrix.clone(), matrix.clone()],
    result: matrix,
})?;
let row = |n: i64| Value::List(vec![Value::Int(n.into())]);
let args = [
    Value::List(vec![row(2), Value::List(vec![])]),
    Value::List(vec![Value::List(vec![]), row(5)]),
];
let result = vm.call(&f, &args)?;
assert_eq!(result, Value::List(vec![row(5), row(3), Value::List(vec![]), row(3)]));
```

函数把第一个参数里的 2 改为 3。Rust 原来的 `args` 不变。即使 Oort 返回值中有两处引用同一行，Rust 拿到的两行也各有自己的副本，收集后可以继续使用。

若第二个参数的第二行里混入布尔值，`ErrorKind::Argument` 会指出具体下标，例如 `arg[1][1][1]`。此时还没调用函数。若函数已经执行，取回结果时才发现类型不符，错误为 `ErrorKind::Result`，已经发生的全局写入仍然有效。验证方法见 [Design 22 第 11 节](../design/22-gc-roots-safepoints.md#11-rust-宿主复制嵌套列表)。

### 统计一次宿主调用

把 `instance.call(&f, &args)` 换成 `instance.call_with_stats(&f, &args, &mut stats)`，其中
`stats` 用 `oort_vm::ExecutionStats::default()` 创建。每次调用开始时清零，出错后也能读取部分统计。
加载、顶层初始化和绑定在计数区间外。执行字段见[执行地图](11-execution-map.md#rust-typed-vm-执行统计)。

编译好上文的 `rules.obc` 后，用示例测一次 `windows` 调用。

```bash
cargo run --manifest-path rust/Cargo.toml --locked --release --example embed -- rust/target/rules.obc --stats
```

`input` 和 `output` 分方向记录 Rust 值转换。每访问一个值与预期类型的组合，`checks` 加一。
转换成功后 `copies` 加一，标量和容器本身各算一个值。两个长度为 12 的列表共 26 个输入值，
返回的三元组共 4 个输出值。如果列表第二个元素类型错误，输入检查已访问列表和两个元素，
只有第一个元素完成复制。类型守卫、内部寄存器赋值和 PyO3 适配器不属于这组计数。

## B3 进程内 Rust 边界

对象侧 `-t vm` 和 `-t eval` 共用同一个导入入口。Python 编译器把链接后的程序编码成
内存中的 v8 bundle，可选扩展 `_oort_boundary` 用 `Module::load` 校验导出表，
每个导入模块创建一个独立的 Rust typed VM。初始化成功后才把根模块导出绑定到动态环境。
每次调用都复用同一实例和已解析的函数，经过与 Rust 宿主相同的 VM 调用入口。

`runtime/modules.py` 识别跨方言导入，`driver/compiler.py` 使用 `allow_top_level=False`
加载库。`bytecode/typed_boundary.py` 的 `execute_core_module` 负责初始化和发布。
Python 路径在 `TypedBoundaryFunction` 内复制容器，Rust 路径在
`rust/oort-vm/src/typed/embed/python.rs` 转换时复制。两者共用 Python 侧参数与结果检查。

在仓库根目录构建扩展后分别强制选择两个后端。Linux 下可在子 shell 中运行，
避免把开发版扩展留在其他 Python 进程的搜索路径中。

```bash
(
  set -e
  uv run --frozen python scripts/build_rust_boundary.py
  export PYTHONPATH="$PWD/rust/target/python"
  OORT_CORE_VM=python uv run --frozen python -m pytest tests/integration/test_boundary.py -q
  OORT_CORE_VM=rust uv run --frozen python -m pytest tests/integration/test_boundary.py -q
)
```

Windows 下打开临时 PowerShell 会话。

```powershell
uv run --frozen python scripts/build_rust_boundary.py
$env:PYTHONPATH = (Resolve-Path rust/target/python).Path
$env:OORT_CORE_VM = "python"
uv run --frozen python -m pytest tests/integration/test_boundary.py -q
$env:OORT_CORE_VM = "rust"
uv run --frozen python -m pytest tests/integration/test_boundary.py -q
```

构建脚本用当前解释器配置 PyO3，在 `rust/target/python` 下生成带 Python ABI 标记的
`.so` 或 `.pyd`。更换 Python 版本或更新 Rust 代码后需重新构建。脚本为扩展单独启用
`pyo3/extension-module`。仅用 `--features python` 运行 Rust 测试时会链接当前解释器的共享库。
目前扩展仅供源码构建，常规 wheel 和 sdist 均不包含扩展，安装 Python 包无需 Rust。
`OORT_CORE_VM` 只影响 object 导入的 core 模块。

| 设置 | 行为 |
|---|---|
| `auto`（默认） | 优先使用 Rust。仅当解释器找不到 `_oort_boundary` 时选择 Python。扩展损坏或缺少依赖时报告错误 |
| `rust` | 强制使用扩展，缺失或加载失败时报告错误 |
| `python` | 强制使用 Python typed VM 作对照 |

- **守卫与复制**。Python 桩检查参数和返回值。适配器在转换时递归复制 List、Tuple、
  Set、Dict 和 ADT，任意精度 Int 保持精度。ADT 类型通过 proto 类型槽与前端的
  `adt_runtime_name` 对应，保留模块来源和泛型实参。对象侧只能持有并回传 ADT。
- **错误与输出**。参数错误指向动态调用点，core 执行错误按模块 id 和行列映射回源码。
  经 B3 调用的 core 函数使用 Python 输出流。Rust 的 `Module` 嵌入接口仍禁用内置 `print`。
  初始化或执行失败不会切换到另一个 VM 重试，避免重复副作用。
- **线程与释放**。PyO3 导出函数只能在创建它的线程调用和释放。Python 边界把实际函数保存在该线程的表中，
  动态环境只持有对应的标识。其他线程调用会失败。若解析器 I/O 线程触发循环回收，只把失效标识排入队列，
  创建线程在下次装载或调用 Rust 导出时清理。若没有后续调用，线程退出时释放余下的函数。
- **重入**。PyO3 适配器从读取参数到构造完返回值都拒绝再次调用同一实例的导出函数，
  报 `RuntimeError("reentrant core call")`。回调可以调用其他实例。外层调用成功或失败后
  原实例均可再次使用。见 [PyO3 边界转换与重入验证](../design/22-gc-roots-safepoints.md#65-pyo3-边界转换与重入)。
- **调用粒度**。原样返回浮点列表时，两个后端都逐项检查输入和输出。Python 可复用
  不可变的浮点对象，Rust 需要先拆出数值，再为结果逐项创建 Python 侧对象。
  频繁往返大列表可能比 Python 更慢。尽量在 core 内连续处理数据，只返回所需结果。
  在扩展可见的会话中运行 `uv run --frozen python benchmarks/boundary_run.py --b3 --check --repeat 5`
  可单独[复测边界开销](https://github.com/fyabc/oort-lang/blob/main/benchmarks/README.md#python-与-rust-的-object--core-调用)。

### PyO3 的 GC 实验入口

`uv run --frozen python scripts/build_rust_boundary.py --typed-gc` 把扩展放在
`rust/target/python-gc`，与常规扩展分开。即使加载这个版本，`OORT_CORE_VM=rust`
和扩展的 `load` 仍选择 `Rc`。以下两个内部接口只用于[验证回调期间的回收](../design/22-gc-roots-safepoints.md#12-pyo3-转换与重入时的实际回收)。

- `_load_gc(data)` 加载可信的链接包，返回导出函数字典。默认在安全点强制收集。
  传入正整数 `min_objects` 可改用自动回收。每次加载都会新建独立的堆。
  只允许导出参数和返回值为 `Int` 或嵌套整数列表的函数，在初始化之前检查签名。
  调用时传入由 Oort 对象组成的参数元组。`print` 只允许输出整数。
- `_gc_stats(function, collect=True)` 在导出函数所属的实例空闲时收集一次，
  返回当前对象数、累计收集次数和累计回收对象数。省略 `collect` 只读取统计。
