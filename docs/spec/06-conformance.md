# 实现状态与诊断

Oort 前端接受的语法范围大于各方言和后端支持的范围。本页汇总已实现的特性与拒绝项。

实现原则：**未实现的功能必须显式报错**，不能静默产生错误结果。
`Pass1Analyzer` 负责共享的名称/作用域/未实现特性检查；`oort-core` 还由
`CoreTypeChecker` 拒绝静态子集之外的构造。

**默认后端与拒绝时机**：文件/`-c` 执行默认走寄存器 VM（`-t vm`），`-t eval`
树遍历解释器为回退（REPL 仍用 eval）。两后端对同一非法程序都会拒绝，但
**时机可能不同**：VM 在 HIR 降低/字节码编译期拒绝子集外构造（如 immutable
全局赋值、元组解包赋值、省略号、`&&`/`!` 等未支持运算符），报
`UnsupportedSyntax`；解释器则在运行期报对应错误。诊断措辞与位置也可能略有
差异，属已知边界，不影响「显式拒绝、不静默错执行」的原则。

独立的 Rust 动态 CLI 仍为实验入口。即使程序可由 Python 的 `-t vm` 执行，Rust 也可能在执行时拒绝
容器构造、导入、关键字调用、默认参数和闭包。core 擦除产物还可能在预置枚举处失败。
已发生的输出不会撤销。具体位置与复现见 [Rust 动态 VM 的能力与接管条件](../design/26-dynamic-vm.md#复查方法与样例)。

## 已实现

| 类别 | 特性 |
|------|------|
| 方言 | 首行 `#lang oort-object`（可选，缺省即此方言）与 `#lang oort-core` 薄探针；未知/未实现方言与错位声明显式报错 |
| [DSL 接收者块](04-functions.md#dsl-接收者块) | 两方言支持本模块的有限声明、入口展开、错层及歧义检查。object 还支持按名导入 object 入口 |
| 字面量 | 整数、浮点、字符串（含 `r`、三引号）、布尔、`null`、List/Tuple/Dict/Set、切片 |
| 表达式 | 全部内建运算符、运算符重载（`def operator "<sym>"`、`"[]"`/`"[]="`）、位运算高于比较、比较非结合、`Bool` 与 `Int` 严格区分（含嵌套容器）、容器递归值相等、Dict/Set 键相等、List/Tuple 字典序与 Set 子集比较（Dict 无排序）、`and`/`or` 短路、属性与 `on_missing` fallback、下标、调用、尾随 lambda、块、`if`/`while`/`for` 表达式、行首 `.` 方法链续行 |
| 语句 | `var`/`val`（含多目标解包）、赋值（含 `//=` 等增强赋值、元组交换）、`if`/`elif`/`else`、`while`、`for`、`return`、`break expr`、`continue`、[`throw expr` 与单独的 `throw`](03-statements.md#抛出错误)、[`try/catch` 表达式和严格 Bool 守卫](03-statements.md#按类别捕获错误) |
| 函数 | `def`、`do` lambda、闭包、递归、尾随闭包；所有显式形参列表都使用括号；lambda 支持 `$0`/`$1` 匿名参数；默认值、关键字实参、`/`、`*`、`*args`、`**kwargs`、`&block` |
| 类 | 定义、实例化、`__init__`、方法、类方法、单/多重继承、C3 MRO、元类、`this`/`super`；开放字段袋、方法遮蔽检查、身份键哈希 |
| 扩展 | 类外 `def C.f` 与 `def C.operator "<sym>"`；词法作用域、导入激活、调用点歧义、继承与 `super`（只查类成员） |
| 默认标准扩展 | 两种方言的内建 String 值支持 [`startswith`、`endswith`、`find`](08-stdlib.md#string-默认方法) 与方法提取。object 用户扩展优先，core 在检查时绑定 |
| 迭代 | `__iter__` 返回 `(value, valid)` 迭代器；流式 `for`；内置 List/Tuple/Set/Dict/String 的原生 `__iter__`，`Iterator` 类型与手动迭代 |
| 模块 | `.ort` 文件模块；`import "m" [as x]`、`from "m" import a, b as c`；相对/裸名解析、`-I` 搜索路径、规范路径缓存、急切初始化与循环诊断；模块命名空间只读、导入名可再导出；`std/errors` / `std/io` / `std/json` / `std/markdown` / `std/diff` / `std/math` / `std/option` / `std/os` / `std/path` / `std/result` / `std/string` 标准库模块 |
| 内建 | `print`、`clock`、`type`、`len`、`range`、`str`、`repr`、`int`、`float`、`bool`；集合助手 `map`、`filter`、`zip`、`enumerate`、`sorted` |
| 标准库 | 标准模块 [`std/errors`](08-stdlib.md#errors)（构造应用异常值与只读原因链）、[`std/io`](08-stdlib.md#io)（UTF-8 整文件读写、目录列举与创建、`stat` 与只读 `FileInfo`）、[`std/json`](08-stdlib.md#json)（JSON 编解码）、[`std/markdown`](08-stdlib.md#markdown)（可选的 Markdown 解析器）、[`std/diff`](08-stdlib.md#diff)（文本差异）、[`std/math`](08-stdlib.md#math)（宿主函数与常量、两种方言共享的 `gcd`、`lcm`、`isqrt`）、`std/os`（参数、脚本路径、退出码）、[`std/path`](08-stdlib.md#path)（路径解析与目录范围检查）、`std/option`（预置模式）、`std/result`（保护调用与预置模式）与 `std/string`（切分/连接/大小写/字母数字判断/查找/替换/`ord`/`chr`）；仅 `std/` 访问标准库，裸名按文件查找 |
| object 匹配 | [`match`](08-stdlib.md#在-object-中匹配-result-和-option) 读取预置 `Result` 与 `Option`，支持限定名、按名导入、别名、按位置嵌套解包、`_` 和严格要求 `Bool` 的守卫。无分支命中抛出 `MatchFault` |

## 可解析但被拒绝

以下写法能通过词法/语法分析，但语义分析会显式报错
（`UnsupportedSyntax` 或对应语法诊断）：

| 特性 | 示例 | 诊断信息 |
|------|------|----------|
| 在处理块之外、守卫中或跨函数重抛 | `catch (_: Fault) { do { throw } }` | Bare throw requires a catch body in the same function. |
| 缺少或未知捕获类别 | `catch (e)`、`catch (e: Throwable)` | catch requires an explicit error category / Unknown catch category |
| 已被覆盖的捕获类别 | `catch (_: Exception) {} catch (_: ApplicationError) {}` | Unreachable catch ... |
| 重新赋值给处理器绑定 | `catch (e: Fault) { e = null }` | Cannot assign to catch binding ... |
| 从捕获守卫向外跳转 | `catch (e: Fault) if return true {}` | Cannot return / Cannot jump ... in a catch guard. |
| core 捕获 | `try {} catch (_: Fault) {}` | try/catch is not supported in oort-core yet. |
| core 抛出 | `throw e` | throw is not supported in oort-core yet. |
| 宏系统 | `macro m {}`、`@m(1)` | The macro system is not implemented yet. |
| 生成器 | `yield expr` | Generators (`yield`) are not implemented yet. |
| 异步 | `await expr` | Async/await is not implemented yet. |
| 泛型类 | `class C[T]` | 两种方言都拒绝泛型类 |
| 接口 | `oort-object` 中的 `interface`、泛型接口/默认方法体 | Interfaces are only supported in oort-core yet. / 对应 syntax 错误 |
| 类型参数上界/默认值 | `enum E[T: Int] { A }`、`enum E[T = Int] { A }` | Type parameter bounds/defaults are not supported in oort-core yet. |
| 变型误用 | `enum E[out T] { A(f: (T) -> Int) }` | Type parameter 'T' is declared covariant ('out') but appears in a contravariant position... |
| 重定义预置 | `enum Option[T]`、`class Result`、`val Some = 1` | Type/Constructor/Name ... is declared in the core prelude. |
| 模式错误 | 字面量类型不符、元组元数不符、或模式绑定不一致 | Literal pattern ... / Tuple pattern ... / All alternatives ... |
| 不可比较的 ADT | `enum F { F(f: (Int) -> Int) }` 的 `==` | Equality is not supported for enums containing functions in oort-core yet. |
| 不可作键的 ADT | `enum L { L(xs: List[Int]) }` 作 `Set` 元素 | Set elements/Dict keys must be ... key types |
| 非穷尽 | 缺少嵌套构造器/字面量/元组组合 | Match is not exhaustive; missing: <witness>. |
| object 枚举声明 | `enum E { A }` | Enums are only supported in oort-core yet. |
| object 未导入、拼错或字段数错误的模式 | `match x { Ok(n) => n }`（未导入） | Unknown object pattern / expects ... field(s) |
| object 字面量、元组、或模式 | `match x { 1 if true => 1 }` | Only Result, Option ... |
| object 分支跨层跳转 | 分支内 `return` 到外层函数或 `break`、`continue` 到外层循环 | Cannot return / Cannot jump ... |
| core 模块限定模式 | `match x { m.Ok(n) => n }` | Qualified patterns are not supported in oort-core yet. |
| 无效编译器属性 | `@[]`、未识别的属性、连续标记、没有目标的属性 | Compiler attributes ... |
| core 跨模块入口 | `from "./lib" import @book` | Cross-module DSL entries are not supported on this path yet. |
| object 导入 core 入口 | 从 core 模块导入 `@book` | Cross-dialect DSL entries are not supported. |
| 格式化字符串 | `f"..."` | Formatted string literals are not implemented yet. |
| 字典展开 | `{: **d :}` | Dictionary unpacking is not supported yet. |
| 多级接收者 | `def A.B.f ...` | Extension methods must name exactly one receiver type ('def C.f'). |
| 类体内的扩展 | `class C { def C.f ... }` | Cannot define extension method in class scope. |
| 扩展特殊方法 | `def C.__init__ ...` | Extension methods cannot define special method `__init__`. |
| 类方法定义位置 | `def class.f ...`（类外） | Class methods must be defined inside a class. |
| 命名空间类 | `class A.B {}` | Namespaced classes are not implemented yet. |
| 显式 `super` 调用 | `super(1)`、`super(A, this)` | Explicit super(...) calls are not supported |
| 隐式中缀 | `a b c` | Infix call 'b' is not supported yet |
| 裸形参 | `def f x: ...`、`do x: ...` | 语法错误（形参必须加括号） |
| 比较链 | `0 <= i < n` | Comparison operators cannot be chained |

`super.__init__(args)` 与 `super.method` 仍然可用。

## 解析但被忽略（仅 `oort-object`）

- **类型标注**（`val x: Int`、`-> Int`、形参类型）会被解析和保存到 AST，
  当前动态解释器不检查、不强制。动态方言新建容器的标注约束仍待实现，见
  [OP 0034](../proposals/0034-container-contracts.md)。完整类型系统见
  [proposal 0005](../proposals/0005-type-system.md)。
- 在 `oort-core` 薄探针中，`Int`/`Float`/`Bool`/`String`/`Unit`、集合、单态/泛型 enum 与函数类型标注
  会被独立检查器检查；见 [11-core-probe.md](11-core-probe.md)。

## `oort-core` 薄探针

| 类别 | 已实现 |
|------|--------|
| 类型 | `Int`、`Float`、`Bool`、`String`、`Unit`（仅函数返回）、单态与泛型 `enum`（`Option[Int]`）、内建 `Option[T]`/`Result[T,E]`、`List[T]`/`Set[T]`/`Dict[K, V]`/`Tuple[...]`、静态类（单继承名义子类型）、静态接口与跨模块 `m.Type`；内部函数/`Unknown`/`Never` |
| 声明 | 单目标 `val`/`var`，标注或局部推断；`var` 可赋值；模块顶层 `enum`/`class` |
| 函数 | 顶层 `def`、[泛型函数](11-core-probe.md#泛型函数)与实参推断、参数标注必填、返回可推断（自递归或泛型需标注）、位置参数、所有路径返回；函数类型、lambda、[作为末位实参的尾随 lambda](04-functions.md#调用与尾随闭包) 与函数值 |
| 集合变型 | [List、Set、Dict 的所有参数不变型，Tuple 逐位置协变](11-core-probe.md#集合与循环) |
| 表达式 | 字面量、名字、块、`if`/`else`、调用、Int/Float 算术与 `/`、数值/String 比较、Bool 逻辑、集合字面量/下标读写/切片/`in`/Set 代数/`len`、`while`/`for`、`match`（字面量/元组/或/守卫/嵌套穷尽性）、lambda、`print` |
| ADT | 单态与泛型 `enum`（`[T]`、`[out T]`/`[in T]` 声明处变型、构造器类型实参推断、载荷代换）、内建 `Option`/`Result`、字面量/元组/或/守卫模式、嵌套穷尽性（Maranget witness）、结构相等与 key-safe 键 |
| 类 | 顶层 `class`、固定 `val`/`var` 槽、方法（参数标注、返回可推断、递归方法需标注）、`__init__`、`this`、单继承与覆盖、多接口实现、`super.__init__`/`super.method`、确定赋值与只读槽、子类型赋值、身份相等/键 |
| 模块 | core→core `import` / `from`、值导出/再导出与独立类型导出（`m.Type`、类双命名空间、接口 type-only）；[object→core 单向函数调用](07-modules.md#跨方言函数调用)支持 Python 与 Rust 后端；core 可以导入 [`std/math` 的整数函数](07-modules.md#混合标准库模块)，仍拒绝 object 与宿主导出 |
| 调试 | `-t ast` 跳过检查；`-t astm` 显示推断类型，`-t types` [解释检查过程](11-core-probe.md#执行与调试) |

typed 后端支持同模块泛型函数的直接调用，尚不支持导入泛型函数或将泛型函数直接赋给变量。
它也支持上述静态类与接口、带步长的 List/Tuple/String 切片、List 切片赋值和
`sorted` 的 `key`、`reverse` 选项。仍拒绝依赖模块顶层变量、跨 object→core
边界的类和接口、通用命名参数、Tuple 动态切片端点或步长，以及自定义比较器。
参见 [typed 字节码](14-typed-bytecode.md)。core 仍拒绝 `&block` 形参、
无显式参数列表的普通 lambda、未标注的 lambda 形参及跟在关键字实参之后的尾随 lambda。
DSL 接收者块在类型检查前已展开为带标注的普通 lambda。

两处已知的实现限制会拒绝本应可接受的程序。

- 单参数函数类型 `(List[Int]) -> Int` 会报 `TypeCheckError`。当前可以写成
  `(List[Int],) -> Int`。普通类型名 `(Int) -> Int` 不受影响。
- 对 `enum Chain { End, Link(prev: Chain) }`，函数内的
  `match node { Link(prev) => prev, End => End }` 可在默认 VM 执行。
  typed 后端在返回无载荷构造器 `End` 时会误报 `closure over an unknown local`。

不在子集中的构造会以带位置的 `UnsupportedSyntax` 或 `TypeCheckError` 拒绝；
完整清单见 [11-core-probe.md](11-core-probe.md)。

## 语法之外的限制

- 用户自定义运算符符号（由 `! % & * + - / < = > ? ^ | ~` 组成）可以定义方法并调度，
  但其**优先级**仍为默认值（中缀 500、左结合）；按作用域声明优先级属于
  [OP 0002](../proposals/0002-dsl-support.md) 的后续工作。
- 类内运算符方法只能在类体内定义；顶层裸 `def operator ...` 与
  `def class.operator` 会被拒绝。扩展运算符使用
  `def C.operator "<sym>"`（[扩展方法](10-extensions.md)）。
- 默认方法不增加裸名或类级入口。core 仍拒绝导入 `std/string`、声明用户扩展或从无此能力的类型参数上取方法。
- 扩展方法的接收者必须是单个已定义的类标识符；多级接收者、类体内的扩展与
  特殊方法名（`__init__` 等）会被拒绝。
- 下标通过 `operator "[]"`/`"[]="` 接入用户类；属性只有 `on_missing` 只读 fallback，没有全量写钩子。
- 类体中的 `var`/`val` 在 `oort-object` 中被显式拒绝；实例字段只能通过
  `this.x = ...` 创建（[OP 0007](../proposals/0007-oort-object-object-model.md)）。
  槽变量属于 `oort-core`。
- 实例字段不能遮蔽实例方法或类方法；写入时报
  `Cannot shadow method 'name' with an instance field`。
- 用户类默认值相等与键哈希使用对象身份；自定义 `==` 只影响值相等，
  不改变 Dict/Set 键身份（[OP 0016](../proposals/0016-equality-protocol.md)）。
- Int 与 Float 值相等但键不同：`1 == 1.0`，`{. 1 .} != {. 1.0 .}`。
- 缺失字段读取抛 `OortAttributeError`；类对象写入可调用成员会被拒绝。
- 匿名参数 `$0` / `$1` 只允许出现在无显式参数列表的 lambda 中；
  `def`、`do()`、`do(x)` 以及显式声明 `$n` 都会报错。
- 模块系统（OP 0006）：
  - `import` 只允许在模块顶层；函数、块、类体中的 import 报
    `Imports are only allowed at module top level.`。
  - 顶层 import 会提升到模块正文之前执行；模块只初始化一次并按规范路径缓存。
  - 首版禁止循环导入；目录包、OS 绝对路径、宿主语言模块与 `import lazy`
    均未实现。详见 [07-modules.md](07-modules.md)。
- 参数绑定（OP 0011）：
  - 默认值每次调用求值，只能引用更早的参数；不能引用 `this` 或更晚参数。
  - `*args` 是 Tuple，`**kwargs` 是 String 键 Dict。
  - 位置限定名的关键字可被 `**kwargs` 捕获；没有 `**kwargs` 时报错。
  - `&block` 可由尾随块或 `block = ...` 提供，缺省为 `null`。
  - 原生内建函数只接受位置实参。

## 已知的实现约定

- 语句之间必须有换行或 `;`；同一行写多条语句时必须用 `;`；
  行首 `.` 续行是这一规则的例外（见词法换行规则）。
- `: expression` 形式的函数/分支体必须与冒号在同一行。
- `for` 的循环变量按迭代独立绑定。
- `print` 使用对象的 `__str__`：字符串不带引号；List/Tuple 使用 `[...]` / `(...)`，
  Dict/Set 使用 `{: ... :}` / `{. ... .}`；`repr` 使用 Oort 字面量形式。

## 测试对应关系

- 单元测试：`tests/unit/frontend/`（词法、解析、AST、语义、诊断、错误配对）、
  `tests/unit/runtime/`（解释器、类、函数、容器、内建、匿名参数、参数绑定、
  模块解析与加载）。
- 集成测试：`tests/integration/`（CLI、REPL、全部示例程序）。
- 每个已实现特性至少有一个测试；拒绝清单由 `test_unsupported.py` 参数化覆盖。
- 模块系统由 `tests/unit/runtime/test_module_resolution.py`、
  `test_modules.py`、`tests/unit/frontend/test_imports.py` 与
  `tests/integration/test_cli.py`、`test_repl.py` 覆盖。
- 标准库由 `tests/unit/runtime/test_collection_builtins.py`、
  `test_math_string_modules.py`、`test_native_modules.py`、
  `test_file_info.py`、`test_result_module.py`、`test_object_patterns.py`、
  `test_host_boundary.py` 与 `examples/05_stdlib/` 覆盖。
- 迭代协议由 `tests/unit/runtime/test_iterators.py`、`test_control_flow.py`
  与 `examples/06_iterators/` 覆盖。
- `oort-core` 薄探针由 `tests/unit/frontend/test_core_checker.py`、
  `test_core_types.py`、`test_analyzer_dispatch.py`、
  `tests/unit/runtime/test_core_execution.py`、`test_core_modules.py`、
  `test_core_adt_execution.py`、`test_core_function_values.py` 与
  `examples/08_core/` 覆盖。
