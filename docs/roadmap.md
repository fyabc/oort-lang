# Oort 路线图

Oort 是用于学习编译原理与编程语言设计的玩具语言。Python 原型优先验证**语义**；
性能与工程化（字节码、LLVM、Rust）在语义稳定后再做。

设计约束（所有阶段适用）：

1. 特性正交，不写“类型特判”；
2. 未实现的语法显式报错，不保留半成品；
3. 元编程（宏、`comptime`）最后做；
4. 每个特性先有规范与测试，再有优化；
5. 方言是语义边界：共享骨架不承载方言策略，后端不为方言复制。

## 开发模型

开发与验收以**方言**为主轴，共享组件保持方言无关：

- **共享骨架**：词法/语法超集、AST、源码位置、诊断、模块加载、CLI/REPL、
  测试与基准设施。不为单个方言加特判。
- **方言切片**：对象模型、语义分析、特性门控、规范与测试。一个方言一个语义
  分析器，差异在语义分析阶段门控，不提前分叉文法。
- **共享后端**：树遍历解释器 → 统一 HIR → 字节码 VM。方言差异在进入 HIR 前
  消化；两个方言都先用树遍历解释器跑通 v1。

**方言 v1 的完成定义**：规范声明的特性全部可端到端运行，并有正向测试、拒绝
测试、示例与文档；不以“所有后端/优化完成”为标准。

## 阶段

### 阶段 0：共享骨架与动态核心（完成）

ANTLR 语法与 Pratt 表达式解析、AST、名称解析、树遍历解释器、函数/闭包/类/
继承/元类、容器、运算符重载、内建函数与 REPL。旧的寄存器字节码原型已移除
（[OP 0004](proposals/0004-bytecode-vm.md)）。

### 阶段 1：`oort-object` v1（P1 已完成，P2 打磨中）

把动态方言做成完整、可演示、可验收的产品。对象模型见
[OP 0007](proposals/0007-oort-object-object-model.md)。

已完成：

- 方言契约与按方言构造的 Pratt 表；
- 动态对象模型：开放字段袋、方法遮蔽检查；用户类默认身份相等/哈希
  （容器值/键协议见 OP 0016）；
- 运算符重载（用户类与内建类型共用方法表）；
- 统一值/键相等协议：容器相等与成员测试递归使用 Oort 值相等，Dict/Set
  使用键协议，宿主投影不再定义语言相等
  （[OP 0016](proposals/0016-equality-protocol.md)）；
- 表达式/表面语法清理（[OP 0009](proposals/0009-expression-and-surface-cleanup.md)）；
- 小型 lambda 匿名参数（[OP 0010](proposals/0010-token-responsibilities-and-anonymous-parameters.md)）；
- 完整参数绑定（[OP 0011](proposals/0011-parameter-binding.md)）；
- 模块与导入加载器、规范路径缓存、循环诊断与 `-I/--module-path`
  （[OP 0006](proposals/0006-modules-and-imports.md)）；
- 最小标准库：集合助手与 `math`/`string` 原生模块，以及宿主边界重构
  （[OP 0012](proposals/0012-standard-library.md)）；
- 用户对象迭代器协议：`__iter__` + `(value, valid)`，内置容器与用户
  迭代器统一分发（[OP 0013](proposals/0013-iterator-protocol.md)）；
- 扩展方法与扩展运算符：类外 `def C.f` / `def C.operator`，词法作用域、
  导入激活、调用点歧义、继承与 `super`
  （[OP 0014](proposals/0014-extension-methods.md)）；
- 文法去宿主化、token 后处理层与 REPL 分层重构
  （[OP 0008](proposals/0008-lexer-postprocessing-and-repl.md)）；
- 最小 I/O、命令行参数、退出码与 `string.ord/chr`
  （[OP 0015](proposals/0015-minimal-io-and-process.md)）。

P1 已完成。后续打磨（P2）：

- 字段初始化器语法糖；
- 覆盖率与基准回归持续维护。
- 已完成下标/缺失属性协议（[OP 0018](proposals/0018-subscript-and-missing-attribute-protocol.md)）。

### 阶段 2：`oort-core` v1（薄探针已完成，**当前主线**）

> 2026-11-22 战略转向：共享后端（阶段 3）已达 VM v1 门禁并切为默认，
> Python VM 微优化冻结；主线回到语义，聚焦本阶段的完整类型系统（OP 0005）。

已完成薄探针（[OP 0017](proposals/0017-oort-core-thin-probe.md)）：
`#lang oort-core`、Int/Float/Bool/String/Unit 与函数、独立类型检查器、同一
程序在动态/静态方言下的路由隔离。已完成同方言模块导入与导出接口：core→core 的
`import` / `from`、模块命名空间、再导出与编译期循环检测；另支持 [object 调用 core 导出函数](spec/07-modules.md#跨方言函数调用)，反向仍拒绝。
已完成单态 ADT 第一切片：`enum`、构造器、`match`、嵌套构造器模式、
`_`/绑定与顶层构造器穷尽性，端到端可执行。已完成函数类型、lambda 与
函数值/高阶函数。规范见 [spec 11](spec/11-core-probe.md)。

已完成 expected-type 分支传播：标注、赋值、返回、函数体与实参的期望类型
下推到 `if`/块/`match` 分支。已完成 Float/String 标量扩展、Int/Float 混合
算术与 `/`（固定返回 Float），以及 `List[T]`/`Set[T]`/`Dict[K, V]`/`Tuple[...]`
集合、下标/`len`、`while`/`for`。已完成静态类与固定槽：槽类型/初始化顺序、
确定赋值、`val` 只读与构造器检查。**已完成函数返回类型推断**（顶层 def +
lambda + 类方法，递归仍需标注，类方法按依赖序推断；算法见
[design 14](design/14-core-typechecking.md)）。**已完成泛型 ADT 增量 A/B/C**
（`enum E[T]`、类型应用、构造器实参推断、match 载荷代换、`[out T]`/`[in T]`
声明处变型、内建 `Option`/`Result`；类型参数擦除，后端零改动；设计与切片见
[OP 0022](proposals/0022-generic-adts.md)）。**已完成完整模式匹配语义切片**
（[OP 0023](proposals/0023-full-pattern-matching.md)：字面量/元组/或/守卫、
嵌套穷尽性 witness；决策树编译留作性能切片）。**已完成 ADT 结构相等、
key-safe ADT 键与静态类身份相等**（[OP 0024](proposals/0024-adt-and-slot-equality.md)）。
**已完成静态对象模型**（[OP 0025](proposals/0025-static-object-model.md)）：
增量 A 跨模块类型标注（类型导出与值导出分表；`from` 导入类同时带入构造器与
类类型；enum 类型名用 `m.E`）；增量 B 单继承（基类槽/方法继承、覆盖、`super`、
名义子类型与分支 LUB、继承槽确定赋值；函数参数逆变）。**已完成静态接口**
（[OP 0026](proposals/0026-static-interfaces.md)：纯静态方法契约、多接口实现、
接口继承；HIR/解释器过滤接口基项，`.obc` 不变）。标注检查后擦除，后端零
改动。后续：属性访问器、渐进类型/静态 IR 研究、决策树编译与跨方言 FFI 边界。

### 阶段 3：共享后端

前置：两个方言的 v1 对象模型稳定。HIR 与 32 位字节码编码/反汇编第一切片
已落地（线性寄存器指令、动态子集 lowering、集合/下标/切片/属性、`-t bc`/`-t vm`、
寄存器 VM、lambda/闭包、一等函数值、动态/静态类、模块导入、core 的
ADT/match 与完整参数绑定）。`examples/08_core` 与 `examples/` 已全部在 VM 下运行，包括循环内创建闭包、
元类/`super`、扩展方法与扩展运算符。**默认后端已切换为 VM**。
切换时 fib 和 loop 都达到了 2× 目标。`-t eval` 保留为回退，REPL 仍用 eval。最新数字见
[`benchmarks/RESULTS.md`](https://github.com/fyabc/oort-lang/blob/main/benchmarks/RESULTS.md)。
**Python VM 微优化已冻结**（调用点/属性缓存、帧内联降级为可选
学习练习 / Rust 设计输入）：玩具语言以语义为先，Python 宿主的性能天花板是
结构性的，真性能交给 Rust 后端（见下文「性能路线图」）。本阶段余下工作为
**收口**：HIR/字节码/VM 正式规范（默认后端已稳定，前置满足）、补齐剩余显式
拒绝项与差分覆盖。

### 阶段 4：`oort-systems` / `oort-meta` 与 DSL 开关（按需）

按 [OP 0002](proposals/0002-dsl-support.md) 先统一普通尾随调用，再验证两种方言
共用的接收者绑定、声明式词表和受限入口展开。独立 DSL 方言按需评估。
`oort-systems` 依赖内存模型与 ABI，`oort-meta` 依赖稳定的 AST、类型表示与模块边界。

### 阶段 5：标准库、共享运行时与 Rust 执行器

[源码标准库试验](design/25-stdlib-layers.md#s1c-检查与交付)已验证两种方言共享同一份源码。
[混合模块试验](design/29-mixed-stdlib.md#s1d-混合模块验证)已在隔离登记中验证两种来源的组合和完整模块预检。
[`std/math` 的整数函数](spec/08-stdlib.md#math)已在两种方言中开放，见[整数计算与跨方言示例](examples.md#怎样选择示例)。其他接口沿用[收录原则](proposals/0042-stdlib-scope.md)逐项评审。
两种方言已提供[三个 String 默认方法](spec/08-stdlib.md#string-默认方法)。core 静态绑定，object 保留用户扩展优先级和模块入口。

[函数重载、泛型与多重分派](proposals/0045-overload-dispatch.md)已采纳逐函数标记与模块内封闭重载组的设计，暂不实现。
先收集普通泛型、参数绑定和显式匹配无法妥善处理的用例，不影响首批整数函数和字符串方法的交付。

[Rust 动态 VM](design/26-dynamic-vm.md)继续补齐基础语义。共享宿主原语另行验证，
核对[实现分层](design/25-stdlib-layers.md)、[实例隔离与错误处理](design/21-shared-runtime.md)。

两条路径可以并行开发，默认切换分开评审。先满足 [Rust typed 接管条件](design/20-typed-vm-retirement.md)，
再验证动态执行器的模块、对象、混合调用、交互会话和分发。保留独立预期与可选对照，另行评估旧执行器退役。
本阶段不改变默认入口。性能与内存目标单独验证。

## 性能路线图（2026-11）

0.7.0 的[干净快照](https://github.com/fyabc/oort-lang/blob/main/benchmarks/RESULTS.md)
中，Python VM 相对树遍历解释器的 fib 加速达标，loop 略低于 2×，方法分派仍是弱项。
Python 宿主的指令分发是结构性天花板，微优化已冻结；Rust spike 已验证消费同一份
`.obc` 的可行性（fib(20) 5.23 ms，比 Python VM 快约 63×、仅慢 CPython 约 4×）。
性能路径分三段，逐段验收：

### A. Rust VM v2（后端主线）

沿用现有 `.obc` 和语言语义。默认执行器继续使用 `Rc`。

- [现有 typed VM 的回收验证](design/21-shared-runtime.md#84-哪些结论可以用于下一阶段)已覆盖独立实例中的引用环、长调用和宿主重入。后续缩小闭包保留的范围，按类型和指令扩展整程序对照。
- 在动态执行器中单独验证类与方法环，再验证多实例共用一座堆时的根隔离、跨方言别名与异常退出。是否切换默认执行器单独评审。
- 静态类型指导指令选择，寄存器优先使用通用槽。中期比较不可变大整数单独引用计数与紧凑 GC 句柄。
  只有实测表明槽宽是瓶颈，才评估 [单机器字的带标签值](design/24-vm-execution.md#62-实现顺序与取舍)。
- 比较[显式帧和递归执行](design/24-vm-execution.md#11-两种保存调用进度的方式)，评估用连续寄存器栈减少分配。
- 按实际负载评估属性和调用点的内联缓存、集合与字符串的原生操作。
- 用单一原生二进制与编译缓存降低启动开销。

**门禁**：fib/loop/methods 在 CPython 的 2× 以内，启动 < 50 ms。

### B. typed IR（与阶段 2 的类型系统研究合并）

把静态类型保留到 HIR/字节码（当前擦除边界见
[spec 12](spec/12-hir-bytecode-vm.md)）：用类型信息选择指令，支持泛型单态化和决策树模式匹配。
寄存器的物理布局另行评估，动态侧可按类型反馈特化内联缓存。研究草案、受限子集与里程碑见
[design 15](design/15-typed-ir.md)。

typed 后端已支持[泛型函数单态化](proposals/0033-generic-functions.md)、静态类、接口、单继承与方法分派、切片读写和带键排序。
[示例 08_25](examples.md) 组合演示实例字段、闭包与稳定排序。
依赖模块的顶层值初始化、跨方言对象和回调仍待设计。

**门禁**：`oort-core` 程序 ≤1× CPython，内存峰值不涨。

### C. 静态方言原生编译（远期）

typed IR → Cranelift（先）/ LLVM（后）：逃逸分析拆箱、自递归尾调用、常量折叠与
循环不变量提升。目标进入 Ruby/Lua 区间；动态方言 JIT 在这一步之后再评估。

三段均以语义不变为前提。Rust 后端与 Python VM 持续做差分测试，同时用独立模型和
手写预期验证可观察行为。移除 Python typed VM 前须满足[独立验证与迁移条件](design/20-typed-vm-retirement.md)。
详细执行清单与未合并工作维护在私有台账。

## 工作如何跟踪

- **语言变更**。先写提案，再同步规范与测试。参见[文档维护规则](https://github.com/fyabc/oort-lang/blob/main/CONTRIBUTING.md#文档维护规则)。
- **公开进度**：本文件保持高层阶段与目标；已完成项记录在
  [CHANGELOG](https://github.com/fyabc/oort-lang/blob/main/CHANGELOG.md)。
- **任务级事项**：GitHub issues + milestones。
- **日常决策与未合并工作**：维护在私有工作台账（不随仓库发布）。

当某个阶段全部完成时，其详细执行清单从私有台账归档，本文件只保留结果与
下一阶段的入口。
