# 模块与导入

> 本页描述当前实现的模块系统，对应
> [OP 0006](../proposals/0006-modules-and-imports.md) 和 [OP 0037](../proposals/0037-stdlib-namespace.md)。
> 支持 `.ort` 文件与登记的标准库模块。`oort-core`
> 的同方言导入/接口见 [11-core-probe.md](11-core-probe.md)。

## 模块身份

- 标准库按完整的 `std/…` 路径在当前会话内缓存，别名和选择性导入共享同一模块。
- 一个 `.ort` 文件是一个模块。文件缓存和标准库缓存相互独立。
- 模块名由文件路径决定，模块内容不需要（也不能）声明模块名。
- 同一个文件在一次运行中只编译、初始化一次；重复导入得到同一个模块对象。
- 缓存键是解析后的规范路径。`./a`、`./sub/../a.ort` 等写法指向同一文件时
  共享缓存。

## 语法

```oort
import "./lib"                  # 绑定到 lib（文件名去掉 .ort）
import "./lib" as l             # 绑定到 l
from "./lib" import a, b as c   # 绑定 a 与 c
```

- `import` 只能出现在**模块顶层**。函数、块、类体中的 `import` 报
  `Imports are only allowed at module top level.`。
- 顶层 `import` 会被提升到模块最前执行：所有导入先按源码顺序完成解析与
  初始化，然后才执行其余顶层语句（与 ES 模块、Go 的依赖初始化顺序一致）。
- `import "<spec>"` 的默认绑定名是路径最后一段去掉 `.ort`。若该名字不是
  合法标识符，必须使用 `as` 给出别名。
- 所有顶层名字默认公开；导入进模块的名字也留在模块命名空间中，因此会
  自动再导出。

### 导入 DSL 入口

`oort-object` 可以按名导入另一个 object 模块直接声明的[入口](04-functions.md#dsl-接收者块)。

```oort
from "./出版" import @书 as @手册
@手册("文集") do { 书名("文集") }
```

源名和别名都带 `@`。入口与普通值分开绑定，工厂、类和组名不会成为调用方的普通名字。
省略别名时沿用原入口名。同一入口允许多个别名，同一别名不能对应不同入口。
普通模块导入不带入入口，入口也不自动再导出。导入顺序、初始化次数和扩展激活规则与普通导入相同。
core 暂只支持本模块入口，跨方言入口导入也会被拒绝。

### 扩展方法的导入

扩展不是普通名字，导入规则单独定义：

- `import "m"` 与 `from "m" import x` 都会激活模块 `m` **顶层定义**的扩展
  方法与扩展运算符。
- 只激活 `m` 本地定义的扩展；`m` 自己导入的扩展不会传递式再导出。
- 扩展不是模块属性，不参与 `from "m" import ...`，也不出现在模块命名空间中。
- 同一作用域导入多个模块时，同类型同名的候选在使用点报歧义；详见
  [扩展方法](10-extensions.md#导入)。

## 路径解析

设入口文件所在目录为**项目根**（字符串输入与 REPL 使用当前工作目录）。

| 写法 | 解析方式 |
|------|----------|
| `./x`、`../x` | 相对**当前模块**所在目录 |
| `std/x` | 仅查[标准库](08-stdlib.md)，不搜索项目根或 `-I` 目录 |
| `x`、`lib/x` | 依次在项目根、`--module-path` 目录中查找 |
| `x.ort` | 保留扩展名；省略扩展名时自动补 `.ort` |

规则细节：

- 裸模块名不会在当前导入者目录中隐式查找；需要导入者相对路径时显式写
  `./` 或 `../`。
- 在规范化文件路径之前识别 `std/`。标准库路径只用正斜杠，后续每段须符合
  `[a-z][a-z0-9_]*`。禁止空段、点段、扩展名和反斜杠。未知名称、拼写格式错误或
  当前方言不支持时直接报错，不会尝试同名文件。
- `import "std/math"` 默认绑定 `math`。`import "math"` 在项目根和搜索目录查文件。
  `import "./std/math"` 相对当前模块查文件。`std` 本身仍是普通文件名。
- 其他扩展名（如 `x.py`）会被拒绝：模块路径只接受 `.ort` 或省略扩展名。
- 目录模块（`pkg/`、`pkg/__init__.ort`）尚未支持，命中目录会报错。
- OS 绝对路径（`C:\...`、`/...`）尚未支持；用 `./`、`../` 或
  `--module-path` 指定位置。
- 找不到文件模块时，诊断会列出所有尝试过的路径。

CLI 可以用可重复的 `-I/--module-path DIR` 增加搜索目录：

```bash
oort --module-path ./libs main.ort
```

`--module-path` 是正式名称；Oort 的 `-I` 与 Python 的 `-I`（isolated mode）
含义不同。

## 初始化与缓存

- 导入是**急切**的。`oort-object` 入口在初始化任何模块前，先沿顶层导入解析直接和间接依赖，
  编译所需文件并为跨方言调用链接 core 模块。找不到模块、源码检查失败或指定的 core 执行器不可用时，先报告错误。
- 预检不执行模块顶层语句。成功后仍按导入顺序初始化依赖。同一模块里的其余顶层语句在导入完成后执行。
  初始化或调用时才发生的运行错误不会撤销之前的输出。
- 每个已加载模块只初始化一次；模块对象是命名空间的只读视图：
  `lib.x` 读取当前值，但 `lib.x = ...` 会被拒绝（native 对象不可写）。
- 内建名字不是模块属性：`lib.print` 不存在。
- 模块级变量可以重新赋值；模块顶层也允许重复 `var` 声明（与入口模块的
  顶层规则一致）。
- 循环导入在首版被禁止：`Circular import detected: main.ort -> a.ort -> main.ort.`。
  含入口文件参与的环同样会报告。

## 方言

- 每个模块独立解析首行 `#lang`。被导入模块可以是显式的
  `#lang oort-object`，也可以省略（缺省即 `oort-object`）。
- `oort-core` 模块可以导入其他 `oort-core` 模块；导出接口由静态检查器
  读取，支持 `import "m"` / `from "m" import ...` 与再导出。详见
  [11-core-probe.md](11-core-probe.md)。
- `oort-object` 可以导入 `oort-core` 的导出函数，反向导入被拒绝。
- 现有的 [`std/` 模块](08-stdlib.md#原生标准库模块)仅支持 `oort-object`。core 的预置类型仍可直接使用。
- `std/result`、`std/option` 的[模式名](08-stdlib.md#result)只在本模块的模式中有效。
  支持模块别名和选择性导入别名，不产生可调用或可再导出的值。

### 跨方言函数调用

动态模块可以使用 `from "./lib" import add` 或 `import "./lib"` 后调用 `lib.add`。
库内部可以继续导入其他 core 模块。动态侧只获得该库导出的函数，依赖库的内部函数
不会自动成为它的导出。模块初始化成功后才发布函数，重复导入复用已初始化的模块。

- 调用时检查参数个数及类型。`Int`、`Float`、`Bool` 和 `String` 分别匹配，
  不做隐式数值转换。`Unit` 结果在动态侧表现为 `null`。
- `List`、`Tuple`、`Set` 和 `Dict` 递归检查并按值复制。任一侧修改容器都不会改变另一侧的原值。
- 动态侧可以持有、打印和回传 core 返回的 ADT。回传时核对声明模块、类型名与类型实参，
  复制载荷。不同模块中同名的 ADT 不能互换。
  对预置 `Result` 和 `Option` 还能用 `match` 解包，修改取出的副本不影响原值。
- 该导入路径拒绝库中的顶层 `val`/`var`、类和接口声明。动态函数不能作为回调传入 core。
- 参数检查失败时定位到动态调用点，报告函数名和不匹配的参数。函数体中的错误定位到
  core 源码。切换执行后端不改变这些规则。

[OP 0034](../proposals/0034-container-contracts.md) 已接受跨方言共享可变容器的设计，尚未替换上述复制规则。
现行设计动机见 [OP 0028](../proposals/0028-object-core-boundary.md)，后端选择与复测见
[类型化后端实现笔记](../implementation/10-typed-backend.md)。

## 导入错误

| 情况 | 诊断 |
|------|------|
| 模块不存在 | `Cannot find module '...'`，列出搜索路径 |
| 目录模块 | `Directory modules are not supported` |
| 其他扩展名 | `Module path '...' must use the .ort extension or none.` |
| `from` 缺少名字 | `Module '...' does not export '...'` |
| 模块编译失败 | 模块自身诊断 + `Failed to import module '...': compilation failed.` |
| 循环导入 | `Circular import detected: ...` |
| 非顶层 import | `Imports are only allowed at module top level.` |

被导入模块中的语法、语义与运行时错误会带该模块的文件名与行号；运行时错误
不会改写成导入处的错误。

## 非目标（本版）

- 导入 Python/C 等宿主模块；未来通过独立提案的 `foreign` / 宿主边界提供。
  `std/` 只开放已登记的标准库。
- 目录包与包清单（`__init__.ort`、`oort.toml` 等）。
- `import lazy` 惰性导入（设计笔记 06 的后续方向，文法尚未提供）。
- 标准库的 `.ort` 源码模块；最小标准库见 [08-stdlib.md](08-stdlib.md)。
