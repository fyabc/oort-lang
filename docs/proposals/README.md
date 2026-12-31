# Oort 提案（Oort Proposals）

本目录采用类似 Python PEP / Rust RFC 的流程，管理语言、语义与工具链的
**非平凡变更**。目标是避免 C++ 式“特性层层打补丁”：

- 每个特性在实现前先写清楚动机、边界与替代方案；
- 特性之间保持正交，不允许“特例 + 隐式例外”；
- 元编程类特性（宏、编译期计算）排在使用期语义稳定之后。

## 状态

| 状态 | 含义 |
|------|------|
| Draft | 讨论中，尚未定稿 |
| Proposed | 已提交，等待实现/评审 |
| Accepted | 已接受，正在或等待实现 |
| Implemented | 已实现，并由 [语言规范](../spec/index.md) 与测试覆盖 |
| Rejected | 不采纳（保留记录，避免重复讨论） |
| Withdrawn | 作者撤回 |

## 提案列表

| 编号 | 标题 | 状态 |
|------|------|------|
| [0001](0001-feature-layers-and-dialects.md) | 特性分层与语言方言（防止 C++ 化） | Accepted |
| [0002](0002-dsl-support.md) | 嵌入式 DSL 支持 | Accepted（部分实现，L2 共享前端） |
| [0003](0003-grammar-cleanup.md) | 文法清理与语义收紧 | Implemented |
| [0004](0004-bytecode-vm.md) | 字节码虚拟机（重新实现） | Implemented |
| [0005](0005-type-system.md) | 类型系统、泛型、ADT 与模式匹配 | Accepted（部分实现） |
| [0006](0006-modules-and-imports.md) | 模块与导入系统 | Implemented |
| [0007](0007-oort-object-object-model.md) | `oort-object` 动态对象模型 | Implemented |
| [0008](0008-lexer-postprocessing-and-repl.md) | 词法后处理层与 REPL 重构 | Implemented |
| [0009](0009-expression-and-surface-cleanup.md) | 表达式语义与语法表面积清理 | Implemented |
| [0010](0010-token-responsibilities-and-anonymous-parameters.md) | Token 职责与匿名 lambda 参数 | Implemented |
| [0011](0011-parameter-binding.md) | 参数绑定：默认值、关键字实参与变长参数 | Implemented |
| [0012](0012-standard-library.md) | 最小标准库与宿主边界 | Implemented |
| [0013](0013-iterator-protocol.md) | 迭代器协议（`__iter__` + `(value, valid)`） | Implemented |
| [0014](0014-extension-methods.md) | 扩展方法与扩展运算符（`def C.f`） | Implemented |
| [0015](0015-minimal-io-and-process.md) | 最小 I/O、命令行参数与退出码 | Implemented |
| [0016](0016-equality-protocol.md) | 统一相等性协议（值相等 / 键相等） | Implemented |
| [0017](0017-oort-core-thin-probe.md) | `oort-core` 薄探针（Int/Float/Bool/String/Unit/函数） | Implemented |
| [0018](0018-subscript-and-missing-attribute-protocol.md) | 下标与缺失属性协议（`operator "[]"`/`"[]="`、`on_missing`） | Implemented |
| [0019](0019-hir-vm-parameter-binding.md) | 参数绑定进入 HIR/VM（默认值、关键字、变长、块参数） | Implemented |
| [0020](0020-diagnostic-quality.md) | 诊断消息质量（词法分类、定界符诊断，效仿 Python） | Implemented |
| [0021](0021-float-integer-part.md) | 浮点字面量要求整数部分（禁止 `.5`） | Implemented |
| [0022](0022-generic-adts.md) | 泛型 ADT 与内建 `Option`/`Result` | Implemented |
| [0023](0023-full-pattern-matching.md) | 完整模式匹配（字面量/元组/或/守卫/嵌套穷尽性） | Implemented（决策树待做） |
| [0024](0024-adt-and-slot-equality.md) | ADT 相等与槽对象相等 | Implemented |
| [0025](0025-static-object-model.md) | 静态对象模型：单继承与跨模块类型标注 | Implemented |
| [0026](0026-static-interfaces.md) | 静态接口：显式契约、多接口实现与接口继承 | Implemented |
| [0027](0027-typed-modules.md) | `oort-core` typed modules 与模块 ABI | Implemented（`import type` 未来项） |
| [0028](0028-object-core-boundary.md) | object → core 跨方言边界 | Implemented（单向函数调用，B1 / B3） |
| [0029](0029-numeric-semantics.md) | Int / Float 数值语义 | Accepted（D1–D6 已定） |
| [0030](0030-compilation-cache.md) | 编译缓存（未检查 AST、typed 产物、依赖失效与清理） | Proposed（S1–S4 已实现） |
| [0031](0031-core-collection-surface.md) | `oort-core` 集合表面（成员、下标写入、切片、集合代数、子集比较） | Implemented |
| [0032](0032-core-ordering-and-sorting.md) | `oort-core` 可排序契约、List 拼接/字典序与 `sorted` | Implemented（C5a–C5d） |
| [0033](0033-generic-functions.md) | `oort-core` 泛型函数、类型实参推断与单态化 | Implemented（B6a / B6b） |
| [0034](0034-container-contracts.md) | 两种方言共享可变容器的类型契约 | Accepted（部分实现，core 集合不变型） |
| [0035](0035-object-error-model.md) | 异常传播、显式捕获与跨方言 Result | Accepted（部分实现，F0～F4e） |
| [0036](0036-object-adts.md) | object 的代数数据类型与模式匹配 | Accepted（部分实现，ADT1 预置模式与 ADT2a 守卫） |
| [0037](0037-stdlib-namespace.md) | 标准库命名空间与模块来源 | Implemented |
| [0038](0038-file-metadata.md) | 文件元数据与只读 FileInfo | Implemented |
| [0039](0039-caller-location.md) | 调用者源码位置与位置值 | Draft（暂缓） |
| [0040](0040-package-management.md) | 工程依赖、包管理与源码分发 | Draft（暂缓实现） |
| [0041](0041-source-stdlib.md) | 用 Oort 源码提供标准库模块 | Implemented |
| [0042](0042-stdlib-scope.md) | 标准库范围、组织与演进原则 | Draft |
| [0043](0043-builtin-methods.md) | 内置类型成员与标准库扩展方法 | Implemented |
| [0044](0044-mixed-stdlib.md) | 混合实现的标准库模块与首批整数函数 | Implemented |
| [0045](0045-overload-dispatch.md) | 函数重载、泛型与多重分派 | Accepted |

## 流程

1. 复制 [0000-template.md](0000-template.md)，分配下一个编号。
2. 在提案中写清：动机、设计、语义边界、与现有特性的正交性、替代方案、
   向后兼容与测试计划。
3. 同步正文状态、本页索引和 `mkdocs.yml` 导航。部分实现时保留评审状态并注明已交付的范围。
   各类改动的更新清单见[文档维护规则](https://github.com/fyabc/oort-lang/blob/main/CONTRIBUTING.md#文档维护规则)。
4. 实现时：
   - 同步更新 `docs/spec/`；
   - 增加或修改 `tests/`；
   - 若提案改变了未实现特性的拒绝清单，更新
     [06-conformance.md](../spec/06-conformance.md)。
5. 约定范围已有实现、规范和测试后，同步把正文和索引改为 `Implemented`。
   索引反映当前状态，下方决策记录保留当时的状态和理由。

## 决策记录

| 日期 | 决策 | 提案 |
|------|------|------|
| 2026-11-18 | 文法清理：`USER_OP` 去掉 `.`/`:`/`@`，删除死 token，`elif`/`else` 对称化 | [OP 0003](0003-grammar-cleanup.md)（Implemented） |
| 2026-11-18 | 移除不成熟的寄存器字节码原型；重新实现需满足显式失败与端到端测试等前置条件 | [OP 0004](0004-bytecode-vm.md) |
| 2026-11-18 | 类型参数采用声明处变型：`[out T: Bound]` / `[in T: Bound]`，上界用 `T: Bound` | [OP 0005 §3.1](0005-type-system.md#31-类型参数语法与变型已接受) |
| 2026-11-18 | 运算符方法统一用 `def operator "<sym>"` 字符串命名；内建类型与用户类共用 `OortType.operators` 调度；`!=`/`!in` 默认取反 | [OP 0002 §3](0002-dsl-support.md#3-运算符声明) |
| 2026-11-18 | 采用“共享骨架 + 方言垂直切片 + 共享后端”的开发模型；先完成 `oort-object` v1，再以薄 `oort-core` 探针验证隔离 | [OP 0001 §5](0001-feature-layers-and-dialects.md#5-开发模型共享骨架--方言垂直切片2026-11-18-已接受) |
| 2026-11-18 | `oort-object` 使用开放字段袋、拒绝类体 `var`/`val`、禁止实例字段遮蔽类方法；槽归入 `oort-core` 静态对象模型 | [OP 0007](0007-oort-object-object-model.md)（Implemented） |
| 2026-11-18 | `oort-object` v1 对象模型实现完成：方法遮蔽检查覆盖类方法、缺失属性诊断、身份相等/哈希 | [OP 0007](0007-oort-object-object-model.md)（Implemented） |
| 2026-11-18 | `Oort.g4` 去除宿主语言动作，换行/括号交给 token 后处理层；REPL 重构为 `ReplSession` 并补分层测试 | [OP 0008](0008-lexer-postprocessing-and-repl.md)（Implemented） |
| 2026-11-18 | `#lang` 按首行预处理识别（该行对词法器仍是注释），非首行/未知/未实现方言显式报错；`DialectConfig` 提供特性门控与 Pratt 表工厂 | [OP 0001 §3](0001-feature-layers-and-dialects.md#3-模块级方言控制) |
| 2026-11-18 | 位运算高于比较；比较非结合；`Bool` 不再 `<: Int` | [OP 0009](0009-expression-and-surface-cleanup.md)（Implemented） |
| 2026-11-18 | 移除标识符 `!` 后缀；所有形参列表必须带括号；关闭隐式中缀；拒绝 `def C.f` / `class A.B` / 显式 `super(...)` | [OP 0009](0009-expression-and-surface-cleanup.md)（Implemented） |
| 2026-11-18 | 支持 `break expr`、行首 `.` 续行、`//=`；Dict/Set 使用 Oort 字面量显示 | [OP 0009](0009-expression-and-surface-cleanup.md)（Implemented） |
| 2026-11-18 | 固定 token 职责：`:` 标签/体、`=` 绑定/命名实参、`->` 返回类型、`=>` 延迟/映射 | [OP 0010](0010-token-responsibilities-and-anonymous-parameters.md)（Implemented） |
| 2026-11-18 | 实现匿名 lambda 参数 `$0` / `$1`；仅允许无显式参数列表的 lambda | [OP 0010](0010-token-responsibilities-and-anonymous-parameters.md)（Implemented） |
| 2026-11-19 | 参数绑定：默认值调用时求值；`*args` 用 Tuple；`**kwargs` 用 Dict；尾随块与 `block = ...`；位置限定名可被 `**kwargs` 捕获 | [OP 0011](0011-parameter-binding.md)（Implemented） |
| 2026-11-19 | 模块系统：顶层-only import（提升执行）、规范路径缓存、首版禁止循环、默认全公开；只导入 `.ort`，宿主模块留待 FFI；新增 `-I/--module-path` | [OP 0006](0006-modules-and-imports.md)（Implemented） |
| 2026-11-20 | 标准库：集合助手为全局内建、急切返回 List、集合优先回调顺序；`sorted` 稳定并使用 Oort `<`；`math`/`string` 为封闭原生模块；`HostBridge`/HOST-VALUE-CONTEXT 宿主边界 | [OP 0012](0012-standard-library.md)（Implemented） |
| 2026-11-20 | 迭代器：`__iter__()` 返回可调用迭代器，步进返回 `(value, valid)`；valid 为严格 Bool；内置容器实现同一协议，`for` 流式拉取 | [OP 0013](0013-iterator-protocol.md)（Implemented） |
| 2026-11-20 | 扩展：`def C.f` / `def C.operator` 按词法作用域生效，成员/字段/类内运算符优先；作用域分层后按 MRO 具体度；导入直接激活、调用点歧义；扩展内允许 `super`（只查类成员） | [OP 0014](0014-extension-methods.md)（Implemented） |
| 2026-11-20 | 真实程序支持：`io.read_file/write_file`（UTF-8 整文件，失败为运行时错误）；`os.args`（仅用户参数）、`os.script`、`os.exit`；`string.ord/chr` | [OP 0015](0015-minimal-io-and-process.md)（Implemented） |
| 2026-11-20 | 相等性：值 `==` 递归容器；Bool/Int 全层严格；Dict/Set 使用独立键相等/哈希（Ruby `eql?` 模型）；移除相等/成员/集合代数的 HOST 投影 | [OP 0016](0016-equality-protocol.md)（Implemented） |
| 2026-11-20 | `oort-core` 初版薄探针：Int/Bool/Unit/函数、标注必填、独立检查器；`/`/`**` 因可能产生 Float 而拒绝；跨方言导入显式拒绝 | [OP 0017](0017-oort-core-thin-probe.md)（Implemented） |
| 2026-11-20 | core 同方言模块导入：`import` / `from`、模块命名空间只读、导出顶层名字与再导出、编译期循环检测；仍拒绝 object↔core 与 native 导入 | [OP 0017](0017-oort-core-thin-probe.md)（Implemented） |
| 2026-11-21 | core 单态 ADT 第一切片：模块顶层 `enum`、构造器、`match`、`_`/绑定/嵌套构造器模式、顶层构造器穷尽性；泛型 ADT、`Option[T]`/`Result[T,E]`、字面量/守卫/或模式与嵌套穷尽性留后 | [OP 0017](0017-oort-core-thin-probe.md)（Implemented） |
| 2026-11-21 | core 函数类型与函数值：`(Int, Bool) -> Int` 注解、显式参数 lambda、函数值/高阶函数；匿名/泛型/默认值 lambda 拒绝；expected-type 下推到 if/块/match 与实参 | [OP 0017](0017-oort-core-thin-probe.md)（Implemented） |
| 2026-11-23 | object→core 导入由 B1 边界支持；core→object 仍拒绝；边界规范见 OP 0028 | [OP 0028](0028-object-core-boundary.md)（Proposed） |
| 2026-11-23 | Int 任意精度、Float binary64、混合比较精确、Float 显示对齐 Python；Rust i64 仅为 spike | [OP 0029](0029-numeric-semantics.md)（Accepted） |
| 2026-11-23 | typed core 模块进入 module artifact/loader 设计；P1a/P1b 先以编译期 linker 过渡 | [OP 0027](0027-typed-modules.md)（Draft） |
| 2026-11-23 | P1c-1：kind=1 module artifact + Python loader；`-t tvm` 走模块链接；artifact 的 ADT origin/位置表使用 module_id，不写宿主路径 | [OP 0027](0027-typed-modules.md)（Draft） |
| 2026-11-24 | P1c-2/3：v8 构造器表与导入构造器、导出/导入 ABI hash（含 namespace 模块哈希）、B1 多模块、kind=2 linked bundle、`--cache-dir` 缓存、Rust `--link` 原生 loader | [OP 0027](0027-typed-modules.md)（Draft） |
| 2026-11-24 | 编译缓存采用内容寻址 + 版本目录 + 依赖接口哈希；短期项目内 opt-in，长期接口/代码分离与共享缓存 | [OP 0030](0030-compilation-cache.md)（Proposed） |
| 2026-11-24 | OP 0031 C1–C4：core 支持 `in`/`!in`、List/Dict 下标写入、List/Tuple/String 切片读、Set 代数；kind=1 v7 / artifact v9 / bundle v2 | [OP 0031](0031-core-collection-surface.md)（Implemented） |
| 2026-11-25 | OP 0031 C7 + OP 0032 C5：Set 子集比较；List `+`、字典序与 `sorted`，可排序集合初始为 Int/Float/String；kind=1 v10 / artifact v12 / bundle v5 | [OP 0032](0032-core-ordering-and-sorting.md)（Implemented） |
| 2026-11-26 | B5 typed 顶层声明：入口模块 `val`/`var` 全局（`STORE_G`=98）与链式调用；依赖模块/B1 边界仍拒绝；kind=1 v11 / artifact v13 / bundle v6 | [design 15](../design/15-typed-ir.md) §B5 |
| 2026-11-28 | OP 0033 泛型函数：类型参数声明/实参推断（复用构造器 `ForallType`/`unify`）；动态路径擦除、typed 路径单态化（`<generic:...>` 实例）；上界/变型/默认值仍拒绝 | [OP 0033](0033-generic-functions.md)（Implemented） |
| 2026-11-24 | P1 收尾：移除 HIR 合并 linker，`-t thir` 改逐模块输出；enum 类型名仍不能 `from` 导入，显式 `import type` 留待后续 | [OP 0027](0027-typed-modules.md)（Implemented） |
| 2026-11-23 | Dict 插入顺序仅作为实现特性，不是语言保证；Set 顺序未定义 | [spec 09](../spec/09-iterators.md) |
| 2026-12-25 | B7/B8 静态类与接口接入 typed 后端，增加步长切片、List 切片赋值和稳定键排序。单模块 v14 / artifact v15 / bundle v7 | [design 15](../design/15-typed-ir.md) |
| 2026-12-25 | 核对 object → core 的单向函数调用范围，B1 与 B3 遵守同一语言契约。反向调用、类和 C FFI 仍在范围外 | [OP 0028](0028-object-core-boundary.md)（Implemented），[Spec 07](../spec/07-modules.md#跨方言函数调用) |
| 2026-12-26 | 固定类型容器与受检视图共同保留别名，同次调用冲突在入栈前拒绝，可写集合不变型。实施后替换 OP 0028 的容器复制规则 | [OP 0034](0034-container-contracts.md)（Accepted），[OP 0028](0028-object-core-boundary.md) |
| 2026-12-30 | 采纳声明式 DSL 词表与层内严格绑定，普通函数沿用词法解析。L0 实现 core 普通尾随 lambda，L1 设计逐方法标记与入口导入 | [OP 0002](0002-dsl-support.md)（Accepted，部分实现），[Design 05](../design/05-macro-system-design.md) |
| 2026-12-30 | 两种方言长期共享 `try/catch`。只有显式指定 `Fault` 或相应子类才能捕获程序缺陷与契约错误。处理器绑定完整错误值，守卫严格要求 `Bool`。单独的 `throw` 原样重抛。Fault 可保存、再抛或作为显式原因 | [OP 0035](0035-object-error-model.md)（Accepted，问号调用仍为候选） |
| 2026-12-30 | object 枚举字段允许省略标注，动态匹配不要求兜底，未命中产生 `MatchFault`。直接构造泛型 ADT 必须显式标注完整类型 | [OP 0036](0036-object-adts.md)（Accepted，ADT1 承接 OP 0035 的 F2） |
| 2026-12-30 | 标准库统一使用 `std/`，旧裸名恢复文件查找。调整 [OP 0006](0006-modules-and-imports.md)、[OP 0012](0012-standard-library.md) 和 [OP 0015](0015-minimal-io-and-process.md) 的导入规则 | [OP 0037](0037-stdlib-namespace.md)（Implemented） |
| 2026-12-30 | `std/io` 增加只读文件快照，查询失败复用保护调用。空路径与内嵌 NUL 统一报告 `io.invalid_path` | [OP 0038](0038-file-metadata.md)（Accepted） |
| 2026-12-31 | Oort 管理代码依赖、模块身份和通用分发机制。应用库自行定义作品结构、数据格式和启用规则。清单与命令仍待评审 | [OP 0040](0040-package-management.md)（Draft） |
| 2026-12-31 | 提议按标准库路径分发静态 Oort 源码，供两种方言导入。首个接口、模块身份和产物依赖仍待评审 | [OP 0041](0041-source-stdlib.md)（Draft） |
| 2026-12-31 | 提交源码库首版范围评审。随工具链交付资源，区分模块来源和函数绑定，先验证静态链接与动态源码调用 | [OP 0041](0041-source-stdlib.md)（Proposed） |
| 2026-12-31 | 源码模块机制与具体 API 分开评审。整数舍入保留为测试样例，不登记 `std/integer` | [OP 0041](0041-source-stdlib.md)（Proposed） |
| 2026-12-31 | 提议两种方言共用标准库目录，按导出评审可用性。保留现有模块，先评估静态字符串搜索和前后缀判断 | [OP 0042](0042-stdlib-scope.md)（Draft） |
| 2026-12-31 | 收录和调用形式分开评审。提议三个 String 方法默认可见，保留 object 用户扩展优先级和模块入口，暂不开放 core 模块导入 | [OP 0042](0042-stdlib-scope.md)、[OP 0043](0043-builtin-methods.md)（Draft） |
| 2026-12-31 | 采纳源码模块机制和默认扩展的查找顺序，先以测试登记项验证。实际 API 与交付另行验收 | [OP 0041](0041-source-stdlib.md)、[OP 0043](0043-builtin-methods.md)（Accepted） |
| 2026-12-31 | 提议同一标准库路径按导出组合宿主和源码，分别评审 `std/math` 的 `gcd`、`lcm` 与 `isqrt` | [OP 0044](0044-mixed-stdlib.md)（Draft） |
| 2026-12-31 | 采纳按当前方言完整预检混合模块，首批交付二元 `gcd`、`lcm` 和返回 `Option[Int]` 的 `isqrt` | [OP 0044](0044-mixed-stdlib.md)（Accepted） |
| 2026-12-31 | 采纳每个参与函数单独标记 `@[overload]`，重载组限于定义模块。core 静态选择，object 仅对导入组按实际标量类型选择。保留普通定义和泛型规则，暂不实现 | [OP 0045](0045-overload-dispatch.md)（Accepted） |
| 2026-12-31 | 两种方言默认提供三个 String 方法。动态旧产物保留原有查找规则，静态产物内嵌闭包 | [OP 0043](0043-builtin-methods.md)（Implemented） |

## 设计原则（所有提案必须满足）

- **正交性**：特性可自由组合，不为特定类型/场景写特判。
- **显式优于隐式**：隐式行为（自动转换、隐式捕获、隐式本地化）必须可关闭或有明确理由。
- **拒绝半成品**：未实现的语法要么移除，要么在语义分析阶段显式报错。
- **先语义后性能**：动态语义稳定前不引入字节码/JIT 复杂度。
- **元编程最后**：宏与编译期计算依赖稳定的 AST、作用域与类型模型。
| 2026-11-21 | 下标协议 `operator "[]"`/`"[]="`；缺失属性只读 fallback `on_missing`；不引入 dunder 魔术名与写钩子 | [OP 0018](0018-subscript-and-missing-attribute-protocol.md)（Implemented） |
| 2026-11-21 | 参数绑定进入 HIR/VM：共享绑定核心、默认值 proto（按闭包缓存）、`CALL_KW`、`SignatureSpec`；移除运行时 arity | [OP 0019](0019-hir-vm-parameter-binding.md)（Implemented） |
| 2026-11-22 | 诊断消息分类：词法错误（未终止字符串/非法字符带码点）与定界符错误（`'(' was never closed` / `Unmatched ']'`）指向根因；方法论对齐 Python 3.10+ | [OP 0020](0020-diagnostic-quality.md)（Implemented） |
| 2026-11-22 | `PointFloat` 收紧为 `Digit+ '.' Digit+`：禁止前导点浮点 `.5`（与既有 `1.` 禁用对称），解析期附 did-you-mean 提示 | [OP 0021](0021-float-integer-part.md)（Implemented） |
