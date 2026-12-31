# 设计知识库索引

本目录整理了 Oort 语言的设计调研与决策记录。与 [语言规范](../spec/index.md)、
[提案](../proposals/README.md)、[实现笔记](../implementation/index.md) 的分工：

- **spec**：当前实现实际接受的语言行为；
- **proposals**：具体的变更提案、评审状态与保留的决策历史；
- **design**（本目录）：设计调研、备选方案与长期技术判断；
- **implementation**：编译器与运行时的现行实现、构建和调试方法。

[文档维护规则](https://github.com/fyabc/oort-lang/blob/main/CONTRIBUTING.md#文档维护规则)
说明哪些改动需要更新哪些页面。阅读 15 和 17～24 时，当前代码路径统一查
[类型化后端实现笔记](../implementation/10-typed-backend.md)。

| 文档 | 主题 |
|------|------|
| [01-runtime-value-representation.md](01-runtime-value-representation.md) | 运行时值表示、整数层级、Tagged Pointer |
| [02-bytecode-vm-design.md](02-bytecode-vm-design.md) | 字节码 ISA、VM 架构、寄存器分配、闭包模型与 JIT 的长期设计；当前实现以 [13](13-hir-design.md) 为准 |
| [03-type-system-design.md](03-type-system-design.md) | 渐进类型、泛型、类型检查器、方法重载 |
| [04-class-object-model.md](04-class-object-model.md) | 元类、类声明、属性查找、Mixin、`this`、扩展方法 |
| [05-macro-system-design.md](05-macro-system-design.md) | 语法宏、`comptime`、AST 元编程 |
| [06-language-syntax-design.md](06-language-syntax-design.md) | 形参语法、运算符重载、导入时机、迭代器协议 |
| [07-concurrency-abi-design.md](07-concurrency-abi-design.md) | 多线程、ABI、FFI |
| [08-performance-benchmarking.md](08-performance-benchmarking.md) | 性能基准测试方法论 |
| [09-version-naming.md](09-version-naming.md) | 天体命名版本号方案 |
| [10-category-theory-notes.md](10-category-theory-notes.md) | 范畴论在编译器中的应用笔记 |
| [11-latest-research-2025.md](11-latest-research-2025.md) | 2025–2026 年语言设计前沿调研 |
| [12-host-boundary.md](12-host-boundary.md) | 宿主边界、HostBridge、原生调用模式与 Rust 迁移 |
| [13-hir-design.md](13-hir-design.md) | 当前 HIR / 32 位字节码 / 寄存器 VM 实现参考；正式规范见 [spec 12](../spec/12-hir-bytecode-vm.md) |
| [14-core-typechecking.md](14-core-typechecking.md) | oort-core 已实现的双向检查与局部推断算法（含函数返回推断）；03 是远期目标 |
| [15-typed-ir.md](15-typed-ir.md) | 类型化 IR 研究：类型来源、typed HIR/字节码的备选方案、原型约束与演进记录 |
| [16-numeric-semantics.md](16-numeric-semantics.md) | 数值语义：Int 精度/溢出、Float 与混合比较、方言与后端一致性（草案） |
| [17-boundary-ffi.md](17-boundary-ffi.md) | 跨方言边界与 FFI：object→core 调用、值/守卫/blame、B1 与 B3 的选型、C FFI 预研 |
| [18-typed-adt.md](18-typed-adt.md) | typed ADT（S4）：名义类型、构造器、match、布局、泛型阶段与序列化取舍 |
| [19-typed-module-abi.md](19-typed-module-abi.md) | typed module ABI：artifact、export/import、符号重定位、loader 与 P1c 阶段记录 |
| [20-typed-vm-retirement.md](20-typed-vm-retirement.md) | Python typed VM 退役条件、独立语义验证与迁移顺序 |
| [21-shared-runtime.md](21-shared-runtime.md) | 统一运行时的总体架构、备选方案、引用环实测与原型进展 |
| [22-gc-roots-safepoints.md](22-gc-roots-safepoints.md) | GC 根与安全点、共享堆实验、回收暂停与真实执行路径的检查 |
| [23-dialect-interop.md](23-dialect-interop.md) | 动静方言互操作与类型安全，列表共享、读写检查、别名冲突与枚举身份 |
| [24-vm-execution.md](24-vm-execution.md) | VM 执行模型与数据表示，调用栈、闭包、函数查找与寄存器布局 |
| [25-stdlib-layers.md](25-stdlib-layers.md) | 标准库的实现分层与静态试验，宿主原语、源码库与跨方言调用 |
| [26-dynamic-vm.md](26-dynamic-vm.md) | Rust 动态 VM 的能力与接管条件，指令缺口、复现样例和副作用 |
| [27-stdlib-scope.md](27-stdlib-scope.md) | 标准库收录与方言边界的跨语言调研，七种语言的维护、导入与类型保证 |
| [28-builtin-methods.md](28-builtin-methods.md) | 内置类型的方法从哪里来，九种语言的成员、扩展和模块函数，以及 Oort 同名冲突复核 |
| [29-mixed-stdlib.md](29-mixed-stdlib.md) | 一个标准库模块如何组合多种实现，Python 双入口的演变、跨语言对照与三个整数函数的收录依据 |
| [30-overload-dispatch.md](30-overload-dispatch.md) | 同一个函数名怎样选择实现，重载、泛型、分派与多分支声明的比较及 Oort 现状复核 |

## 使用注意

本目录是**设计讨论**，不是规范。部分文档描述的是尚未实现或已放弃的方案：

1. HIR、字节码编码与寄存器 VM 第一切片已实现（13）；02 是长期设计目标，
   部分 opcode/架构尚未实现。
2. [宏系统设计](05-macro-system-design.md)区分受限声明式展开与通用用户宏。前者按
   [OP 0002](../proposals/0002-dsl-support.md) 先验证，通用宏和 `comptime` 留到后期。
3. 类型系统（03）描述的是目标设计；动态方言 `oort-object` 不检查类型，
   静态方言 `oort-core` 的已实现检查/推断算法见 [14](14-core-typechecking.md)。
4. 文档中的示例使用 Oort 注释语法 `#`；保留的 `//` 只出现在 TypeScript 等对比代码中。
5. 部分性能/社区调研数据有时效性，引用前请复核。
