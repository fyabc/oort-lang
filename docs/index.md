# Oort 语言文档

Oort 得名于**奥尔特云**——太阳系最外缘那层包裹着一切的冰质云团。它遥远、
安静，却承载着无数尚未被命名的彗星与可能性。这正是我们对这门语言的期待：
边界可以很远，但核心必须清晰、稳定、可理解。

Oort 以“显式优于隐式、正交优于特例、先语义后性能”为准则：`oort-object`
动态方言的 v1 已完成，`oort-core` 已支持静态检查与类型化字节码，之后向完整静态方言与
共享后端演进。项目中的工具链也会延续天文学词汇的命名传统——你已经能在
左上角的轨道与彗星里看到它。

欢迎从[开始使用](getting-started.md)或[示例](examples.md)进入；想了解语言
当前确切行为，请直接阅读[语言规范](spec/index.md)。

## 快速入门

- [开始使用](getting-started.md) — 从 PyPI 或源码安装 Oort 并运行第一个程序
- [PyPI](https://pypi.org/project/oort-lang/) — `pip install oort-lang`
- [示例代码](examples.md) — 通过示例学习 Oort 语法
- [VSCode 插件](https://github.com/fyabc/oort-lang/tree/main/editors/vscode) —
  `.ort` 语法高亮与本地安装

## 语言规范

**规范**描述当前实现实际接受的行为，是语言使用者的主要参考：

- [规范索引](spec/index.md)
- [词法结构](spec/01-lexical.md) — 字面量、关键字、运算符表
- [表达式](spec/02-expressions.md) — 运算符、容器、下标与切片、调用
- [语句](spec/03-statements.md) — 声明、赋值、控制流
- [函数](spec/04-functions.md) — `def`、lambda、闭包、尾随闭包
- [类](spec/05-classes.md) — 继承、元类、`this` / `super`
- [模块与导入](spec/07-modules.md) — 路径解析、缓存、循环诊断
- [标准库](spec/08-stdlib.md) — 集合助手、`math` / `string`
- [迭代器协议](spec/09-iterators.md) — `__iter__`、流式 `for`
- [扩展方法与运算符](spec/10-extensions.md) — `def C.f`、作用域、导入、`super`
- [`oort-core` 薄探针](spec/11-core-probe.md) — Int/Float/Bool/String/Unit、集合与循环、泛型函数、静态类/槽、单继承与静态接口、跨模块类型、单态/泛型 ADT、内建 `Option`/`Result`、完整模式匹配、静态检查与拒绝清单
- [实现状态矩阵](spec/06-conformance.md) — 已实现 / 被拒绝 / 计划中的特性

## 提案与文档维护

- [提案索引与流程](proposals/README.md)集中列出全部 OP、评审状态与决策记录。
  例如[跨方言调用](proposals/0028-object-core-boundary.md)和[泛型函数](proposals/0033-generic-functions.md)。
- [贡献指南中的文档维护规则](https://github.com/fyabc/oort-lang/blob/main/CONTRIBUTING.md#文档维护规则)
  说明各类文档的职责、按改动选择更新范围的方法，以及如何同步提案状态、规范和测试。

## 实现与设计

- [实现笔记](implementation/index.md) — 编译器、运行时、类型化后端与跨方言调用
- [设计知识库](design/00-INDEX.md) — 调研与备选方案（非规范）
- [路线图](roadmap.md) — 里程碑与当前状态

## 开发

- [测试指南](https://github.com/fyabc/oort-lang/blob/main/tests/README.md) —
  单元测试与集成测试的使用方式
- [基准测试](https://github.com/fyabc/oort-lang/blob/main/benchmarks/README.md) —
  运行方式、统计规则与 profiling
- [基准结果](https://github.com/fyabc/oort-lang/blob/main/benchmarks/RESULTS.md) —
  当前基线、VM/解释器对比与跨语言参考
