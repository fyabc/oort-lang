# OP 0037: 标准库命名空间与模块来源

- **状态**：Implemented
- **作者**：Oort 设计讨论
- **创建日期**：2026-12-30
- **相关提案**：[OP 0006 模块](0006-modules-and-imports.md)、[OP 0012 标准库](0012-standard-library.md)、[OP 0015 文件与进程](0015-minimal-io-and-process.md)、[OP 0035 错误处理](0035-object-error-model.md)、[OP 0036 模式匹配](0036-object-adts.md)

## 1. 新增标准库模块会改变旧程序吗

假设项目有一个 `result.ort`，负责生成报告。0.7.0 的 `import "result"` 会找到它。
按原先的裸名优先规则，一旦运行时内置了同名模块，原程序就会改为加载标准库。
如果两个模块恰好都有调用方需要的名字，这种变化甚至不会报错。

决定给标准库分配独立的 `std/` 前缀。以后增加任何标准库模块，都不再占用普通文件的导入名。
第三方依赖别名的候选规则见 [OP 0040 草案](0040-package-management.md)，当前路径查找仍按 [Spec 07](../spec/07-modules.md) 执行。

```oort
import "std/io"
from "std/result" import attempt
import "./result" as report

val result = attempt do { io.read_file("draft.txt") }
report.show(result)
```

前缀解决模块来自哪里。当前作用域绑定什么名字，仍由末段、`as` 或选择性导入决定。
例如这里没有把模块绑定到 `result`，所以函数内也能用它作变量名。

## 2. 怎样确定模块来源

先看导入字符串，再做文件路径规范化。标准库路径只认小写 `std/`，其余各段采用小写 ASCII
字母、数字和下划线，首字符为字母。使用正斜杠，省略扩展名。标准库按完整名称精确查表。

| 写法 | 决定 |
| --- | --- |
| `std/math` | 只查标准库，默认绑定 `math` |
| `std/encoding/json` | 允许多段名称。没有登记就报未知标准库模块 |
| `std/`、`std//io`、`std/./io`、`std/../io`、`std/IO`、`std/io.ort`、`std\io` | 拒绝拼写，不折叠路径，不改查文件 |
| `./std/math`、`../std/math` | 相对当前模块查文件，即使文件位于名为 `std` 的目录 |
| `math`、`lib/math` | 按项目根、各个 `-I` 目录的顺序查找文件 |
| `std`、`pkg/x` | 沿用普通文件规则。没有聚合模块，也不预占第三方包前缀 |

未知模块、路径格式错误、方言不支持和缺少导出分别诊断。即使项目根或搜索目录有同名文件，
标准库查找失败也就地停止。两种执行器、DSL 入口解析、core 检查与 typed 依赖解析共用这项决定。
沿用 [OP 0006](0006-modules-and-imports.md) 的顶层导入、初始化、再导出和扩展激活规则。

## 3. 导入路径、运行时身份和类型声明

1. 标准库描述表记录公开路径、可用方言和加载方式。当前模块由宿主提供，以后可以用 Oort
   实现同一接口。调用方无需根据实现语言改变路径。这里没有开放宿主模块加载或 FFI。
2. 同一会话按完整标准库路径缓存模块。文件模块另按规范文件路径缓存。
   `std/math` 和 `./std/math` 必须能同时存在。typed 标准库参与链接时，模块 ID
   也要能区分这两种来源，避免同名文件和标准库共享符号或缓存条目。
3. object 和 core 使用相同路径，导入前检查方言。[标准库模块](../spec/08-stdlib.md#标准库模块)按导出限制可见方言，`std/math` 的三个整数函数可供两端使用。
   core 仍能直接使用已有的预置类型。新增标准库路径不自动授予 core 调用动态代码的能力。
4. 预置环境保持原状。`print`、`len` 等不需要导入。`std/result` 和 `std/option`
   提供的模式引用已有预置声明。导入别名不改变声明身份。当前不支持再导出模式。

## 4. 其他语言与替代方案

- [Nim 的虚拟目录](https://nim-lang.org/docs/manual.html#modules)用 `std/` 指定标准库，
  同时保留无前缀的用法。Oort 沿用现有的斜杠和末段绑定规则，要求显式写出前缀。
- [Dart 的 URI](https://dart.dev/language/libraries)和 [Odin 的库集合](https://odin-lang.org/docs/overview/)
  都能用冒号标明来源。采用 `std:io` 需要调整现有的默认绑定名推导，目前没有通用 URI 解析需求。
- [Node.js 的强制前缀](https://nodejs.org/api/modules.html#built-in-modules-with-mandatory-node-prefix)
  避免新增内置模块与已有包冲突。Oort 若保留四个旧裸名，仍会占用这些名字，还需要在缓存前统一别名。
  开发阶段选择一次迁移。
- [Rust 的预置环境](https://doc.rust-lang.org/std/prelude/v1/index.html)可以重新导出标准库中的类型和分支。
  Oort 保留预置环境与显式导入的分工，暂不扩大 object 的全局名称集合。

## 5. 迁移与验收

**破坏性变更**。将原来指向标准库的 `io`、`os`、`math`、`string` 以及开发版的 `result`
加上 `std/`。不提供旧名别名。裸名可能加载同名项目文件，迁移时须核对来源。
若原来通过 `std/x` 导入项目文件，改用相对路径或调整项目目录。
现有导入指令能存储新路径，无需改变二进制布局。旧字节码仍含原始导入字符串，更新源码后应重新编译。

- **S1** 在 [Spec 07](../spec/07-modules.md) 与 [Spec 08](../spec/08-stdlib.md) 固定路径规则。
  迁移仓库内的样例、测试和基准。对照同名文件、搜索路径、别名与选择性导入、会话缓存、
  非法路径、未知模块、DSL 入口和方言拒绝。核对 REPL 与字节码往返。
- **S2** 已验证应用的多模块迁移和输出。迁移期间独立保存旧版源码，核对通过后移除副本，历史对照可从版本库恢复。
- **ADT1** 已验证限定模式和按名导入的模式指向同一预置声明。保护调用与操作错误传播仍在 `std/result`。
- **F3c** 按 [OP 0035](0035-object-error-model.md#25-业务问题何时成为异常) 在 `std/errors` 提供应用异常构造。F4 的 `try`、`catch`、`throw` 和处理器类别由语言识别，无需导入。构造应用异常仍需标准库，`std/result` 的保护调用范围不变。
