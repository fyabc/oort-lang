# Oort 语言规范

本目录是 Oort 语言的**规范性文档**：描述当前实现实际接受的语法与语义。
与设计笔记、提案不同，规范中的内容应当与对应实现的行为一致；
任何偏离都应被视为 bug。

> 本页随源码更新。核对已发布版本时，请查看对应 Git 标签下的规范。
> [实现状态矩阵](06-conformance.md)汇总各方言和后端的支持范围、拒绝项与诊断。
>
> 缺省方言为 `oort-object`。静态方言见 [Spec 11](11-core-probe.md)，跨方言函数调用见
> [Spec 07](07-modules.md#跨方言函数调用)，两种字节码路径见下方第 12–14 章。
> 开发模型见 [OP 0001 §5](../proposals/0001-feature-layers-and-dialects.md#5-开发模型共享骨架--方言垂直切片2026-11-18-已接受)。

## 阅读顺序

| 文档 | 内容 |
|------|------|
| [01-lexical.md](01-lexical.md) | 源文件、词法、字面量、关键字、运算符表 |
| [02-expressions.md](02-expressions.md) | 表达式、容器、下标/切片、调用 |
| [03-statements.md](03-statements.md) | 声明、赋值、控制流 |
| [04-functions.md](04-functions.md) | 函数、lambda、闭包、尾随闭包 |
| [05-classes.md](05-classes.md) | 类、继承、元类、`this` / `super` |
| [07-modules.md](07-modules.md) | 模块身份、导入语法、路径解析、缓存与循环诊断 |
| [08-stdlib.md](08-stdlib.md) | 集合助手、`math` / `string` 原生模块 |
| [09-iterators.md](09-iterators.md) | `__iter__` 协议、流式 `for`、内置迭代器 |
| [10-extensions.md](10-extensions.md) | 扩展方法/运算符、作用域、导入、`super` |
| [11-core-probe.md](11-core-probe.md) | `oort-core` 薄探针：Int/Float/Bool/String、集合/循环、静态类/槽、单继承与静态接口、跨模块类型、泛型函数、Unit、单态/泛型 ADT、内建 `Option`/`Result`、完整模式匹配、拒绝清单 |
| [12-hir-bytecode-vm.md](12-hir-bytecode-vm.md) | 共享后端：HIR、32 位字节码编码、寄存器 VM 语义与调用约定、显式拒绝 |
| [13-bytecode-serialization.md](13-bytecode-serialization.md) | `.obc` 字节码文件格式：头/布局/tagged 常量池 |
| [14-typed-bytecode.md](14-typed-bytecode.md) | `.obc` kind=1 与 kind=2 的类型化字节码、模块、操作码、调用窗口与守卫 |
| [06-conformance.md](06-conformance.md) | 实现状态矩阵与诊断规则 |

## 术语

- **动态方言**：默认的 `oort-object`，不做类型检查。文件/`-c` 默认经寄存器 VM
  执行（`-t vm`，见 [12](12-hir-bytecode-vm.md)），`-t eval` 树遍历为回退。
- **静态方言**：`oort-core`，当前只实现薄探针子集；类型标注在 `oort-core` 中检查。
- **语义分析**：`Pass1Analyzer` 负责名称解析、作用域检查和显式拒绝未实现特性；
  `oort-core` 还运行独立的 `CoreTypeChecker`。
- **规范错误**：本规范列出的行为；测试套件（`tests/`）覆盖主要条目。
