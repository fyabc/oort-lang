# 实现笔记

本目录记录 Oort 编译器的实现细节与设计取舍，面向想了解（或复刻）解释器实现的读者。

语言使用者请阅读 [语言规范](../spec/index.md)；语言演进提案见 [proposals](../proposals/README.md)；
更宏观的设计调研见 [design](../design/00-INDEX.md)。

| 文档 | 内容 |
|------|------|
| [11-execution-map.md](11-execution-map.md) | **从这里开始**。按执行入口定位代码，跟踪列表写入和闭包计数器 |
| [00-references.md](00-references.md) | 参考资料与阅读清单 |
| [01-syntax-design.md](01-syntax-design.md) | 语法设计：字面量、声明、函数、闭包 |
| [02-parser.md](02-parser.md) | ANTLR 词法/语法 + Pratt 表达式解析，错误报告 |
| [03-interpreter.md](03-interpreter.md) | 树遍历解释器、对象模型、作用域与内建函数 |
| [04-class-system.md](04-class-system.md) | 类、继承、元类、`this` / `super` |
| [05-stdlib.md](05-stdlib.md) | 宿主边界、集合助手、`math` / `string` 原生模块 |
| [06-iterators.md](06-iterators.md) | `__iter__` 协议、原生迭代器、流式 for |
| [07-extensions.md](07-extensions.md) | 扩展方法/运算符：分类、扩展表、查找、导入、`super` |
| [08-equality.md](08-equality.md) | 值相等、键协议、CONTEXT/VALUE 运算符与循环容器 |
| [09-core-typechecker.md](09-core-typechecker.md) | `oort-core` 薄探针：分析器分发、静态类型、检查器、模块边界 |
| [10-typed-backend.md](10-typed-backend.md) | typed HIR、模块链接、Rust 宿主示例、B3 构建与后端选择 |

## 当前实现边界

共享动态后端有两条执行路径：**寄存器 VM**（`oort -t vm`，文件与 `-c` 的默认后端）与
**树遍历解释器**（`oort -t eval`，回退选项；REPL 仍使用它）。两者对同一合法程序
必须产生相同的输出与返回值；对非法程序的拒绝时机可能不同。规范行为见
[spec 12：HIR、字节码与寄存器 VM](../spec/12-hir-bytecode-vm.md)，HIR 设计见
[design 13](../design/13-hir-design.md)。

- 语法前端解析的语言超集比运行时支持的更大；运行时未实现的功能会在语义分析阶段
  以 `UnsupportedSyntax` 显式报错，而不是静默产生错误结果（见
  [规范：未实现功能](../spec/06-conformance.md)）。VM 在 lowering/编译期拒绝的
  构造，解释器可能在运行期才拒绝，详见 spec 12「显式拒绝」。
- `oort-core` 经共享动态后端执行时擦除类型。另有保留类型的 typed HIR 和字节码路径。
  入口选择与跨方言导入见[类型化后端与跨方言调用](10-typed-backend.md)。
