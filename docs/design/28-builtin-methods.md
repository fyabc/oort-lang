# 内置类型的方法从哪里来

**2026-12-31**　[OP 0043](../proposals/0043-builtin-methods.md) 的调研与实验。现行规则见
[扩展方法](../spec/10-extensions.md)、[标准库](../spec/08-stdlib.md)和[静态方言](../spec/11-core-probe.md)。

## 给 String 加一个方法，旧程序会怎样

```oort
#lang oort-object
import "std/string"

def String.startswith(prefix) { false }

print("Oort".startswith("Oo"))
print(string.startswith("Oort", "Oo"))
```

这段程序依次打印 `false` 和 `true`。假设工具链升级时把标准库的 `startswith` 放进 `String` 的成员表，
根据现行成员优先规则，第一行也会打印 `true`。程序没有改动，调用目标已经变了。
这个风险也适用于给列表增加 `append`，以及给字典增加 `get`。

要说明一种方法的行为，需要回答四个问题。谁定义它？什么时候能看到它？同名时选择谁？读取方法后再调用，接收者和目标会不会变化？
下面先比较其他语言，再用现有 Oort 程序检查各方案的代价。

## 其他语言怎样安排内置类型

### 方法和模块都是标准库可以提供的接口

| 体系 | 可以怎样调用 | 查找和绑定 | 对 Oort 的启发 |
| --- | --- | --- | --- |
| Python | [`s.startswith(prefix)`](https://docs.python.org/3/library/stdtypes.html#str.startswith) | [内建方法](https://docs.python.org/3/reference/datamodel.html#built-in-methods)可以保存隐含的接收者，供以后调用 | 只改写紧跟括号的写法会遗漏 `val f = s.startswith`。Python 的多种前缀与范围参数不必一起引入 |
| Rust | [`s.starts_with(pat)`](https://doc.rust-lang.org/std/primitive.str.html#method.starts_with) | [方法查找](https://doc.rust-lang.org/reference/expressions/method-call-expr.html)先构造候选接收者，逐个检查其固有方法和可见 trait 方法 | 接收者形式和查找顺序都会影响选择。不能把含自动借用、解引用的规则直接移植到 Oort |
| Go | [`strings.HasPrefix(s, prefix)`](https://pkg.go.dev/strings#HasPrefix) | [方法声明](https://go.dev/ref/spec#Method_declarations)要求接收者基类型在同一包中定义。字符串工具可由普通包函数提供 | 模块名能明确指定实现。对已有调用、按名导入和函数值尤其有用 |
| Lua | [`string.byte(s, i)` 和 `s:byte(i)`](https://www.lua.org/manual/5.4/manual.html#6.4) | 字符串元表指向库表。[冒号调用](https://www.lua.org/manual/5.4/manual.html#3.4.10)传入接收者并只计算它一次 | 两个入口可以共享实现。Lua 的冒号规则不能单独解释 Oort 读取绑定方法的行为 |

### 扩展方法怎样进入作用域

| 体系 | 选择规则 | 遇到同名时 | 对 Oort 的取舍 |
| --- | --- | --- | --- |
| Kotlin | [`CharSequence.startsWith`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.text/starts-with.html) 属于 `kotlin.text`，[默认导入](https://kotlinlang.org/docs/packages.html#default-imports)使其通常可直接使用 | [扩展按接收者静态类型解析](https://kotlinlang.org/docs/extensions.html#extension-or-member-functions)，同名且实参兼容的成员优先 | 支持把常用能力放在标准库中并提供点调用。object 仍需依运行时类型和使用点环境查找 |
| C# | [扩展成员](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/extension-methods)可按作用域引入 | [调用规范](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/expressions)在一般调用没有适用方法时尝试扩展解析，考虑实参及命名空间层次 | Oort 允许先读取方法，届时没有实参。若按参数个数重选，直接调用和保存后调用就会分歧 |
| Dart | [扩展方法](https://dart.dev/language/extension-methods)依赖静态类型，`dynamic` 接收者不能自动找到这类方法 | 可限制导入，或显式指定扩展 | Oort 已有 object 动态扩展。保留明确的模块调用可以消歧，无需先引入扩展限定语法 |
| D | [统一函数调用语法](https://dlang.org/spec/function.html#pseudo-member)在成员不存在且首参匹配等条件下允许按方法调用自由函数 | 查找有作用域限制，例如局部嵌套函数不自动成为候选 | 自动扩展所有首参函数会放大导入的影响，尤其要考虑 Oort 的同名扩展和函数值 |
| Nim | [方法调用语法](https://nim-lang.org/docs/manual.html#procedures-method-call-syntax)可把点号左侧作为过程的第一个参数，不限对象类型 | 过程调用规则承担解析工作 | 管线书写简洁。但 Oort 已有字段、绑定方法、扩展以及缺失属性处理，采用这种写法需要另行定义与每一层的交互 |

默认可见的集合也需要兼容策略。[Rust 的 prelude](https://doc.rust-lang.org/std/prelude/index.html)刻意限制默认导入。
[2021 版迁移指南](https://doc.rust-lang.org/edition-guide/rust-2021/prelude.html)展示了新增 trait 怎样让旧调用变得歧义，
以及如何明确指定调用目标。即使不改动用户的导入语句，工具链升级也可能改变名字解析。
因此 Oort 应把增加默认方法、把扩展升级为固有成员、给已有模块附加扩展视为三种需要分别评审的变更。

## Oort 现状复核

基线 `a1e88e7`，Windows x86-64、CPython 3.12。用全新编译会话执行，禁用缓存。
下列结果只描述 Python 前端和相应 Python 执行器。没有给内置类打补丁，也没有验证拟议的新派发机制。

### 先保存方法，稍后调用

```oort
#lang oort-object
def String.tag() { "outer" }
val f = "x".tag
def use() {
    def String.tag() { "inner" }
    print(f())
    print("x".tag())
}
use()
```

两个入口都依次输出 `outer`、`inner`。若把 `f` 只保存成字符串 `"tag"`，在 `use` 内重新查找，第一次调用就可能选错目标。

### 接收者、实参和模块函数

```oort
#lang oort-object
import "std/string"
def String.startswith(prefix) { string.startswith(this, prefix) }
def text() {
    print("text")
    "Oort"
}
def prefix() {
    print("prefix")
    "Oo"
}
print(text().startswith(prefix()))
```

两个入口都依次打印 `text`、`prefix`、`true`。去掉扩展后，读取属性失败，`prefix` 不执行。
将实现写成 `this.startswith(prefix)` 则再次请求同一方法。标准库的默认方法应直接绑定原语，不能通过接收者递归查找自己。

### 如何复查

在空目录把每例分别保存为 `main.ort`。在仓库根目录将下面的路径替换为实际相对路径。
静态拒绝例把首行换成 `#lang oort-core`，再增加 `-t tvm`。所有拒绝例都应以状态码 1 退出。

```sh
uv run --frozen python -m oort_lang --plain --no-cache -t eval probe/main.ort
uv run --frozen python -m oort_lang --plain --no-cache -t vm probe/main.ort
```

第一组为十个 object 单文件样例，每个用 eval 和 vm 验证。前三类基础能力还在 core 的 eval、vm、tvm 中各自检查。

| 独立样例 | object 当前结果 | core 当前结果 |
| --- | --- | --- |
| `val s = "Oort"` 后调用 `s.startswith("Oo")` | `OortAttributeError` | `UnsupportedSyntax`，不支持该属性 |
| 导入 `std/string` 后打印 `string.startswith("Oort", "Oo")` | `true` | `TypeCheckError`，模块对该方言不可用 |
| 定义 `def String.startswith(prefix) { false }` 后用点调用 | `false` | `UnsupportedSyntax`，拒绝扩展声明 |
| 上述自定义方法与模块函数并用 | `false`、`true` | 未测 |
| 扩展转调模块函数，保存 `val f = s.startswith`，再传 `"Oo"` 和 `"oo"` | `true`、`false` | 未测 |
| `def List.length() { 99 }` 后打印 `[1, 2].length()` | `2`，成员优先 | 未测 |
| 先保存 `tag` 再进入同名扩展作用域 | `outer`、`inner` | 未测 |
| 有副作用的接收者和参数 | `text`、`prefix`、`true` | 未测 |
| 仅声明零参 `String.startswith`，调用时传一个参数 | `OortTypeError`，不尝试其他目标 | 未测 |
| 未定义该方法，实参会打印 `arg` | `OortAttributeError`，无输出 | 未测 |

第二组验证导入。在同目录放置 `a.ort` 和 `b.ort`。两者都定义 `def helper() { 42 }` 和
`def String.startswith(prefix) { false }`，只把 `b.ort` 中的 `false` 换成 `true`。
每个入口在下表的准备语句之后执行 `print("Oort".startswith("Oo"))`。每次单独运行。

| 准备语句 | object 的 eval 与 vm 实测 |
| --- | --- |
| `from "./a" import helper` | `false`，按名导入会激活顶层扩展 |
| 以两个别名导入 `"./a"` | `false`，同一来源只算一次 |
| 分别导入 `"./a"` 和 `"./b"` | 使用点报扩展歧义 |
| 同时导入两者，并在本地定义返回 `"local"` 的同名扩展 | `local` |
| 同时导入 `"std/string"` 和 `"./a"` | `false`，当前标准模块不注入同名扩展 |

共复核 39 次运行，包括预期拒绝。新增默认方法前，需特别保留两类证据。类成员会压过扩展，向已有模块添加顶层扩展也可能使只导入其他函数的程序产生歧义。

### M0 方法查找回归

在 `8118949` 的实现上，将上面的观察按是否允许改变分成两组，另补 `endswith`、`find` 和接收者变量重新赋值的情形。

```sh
uv run --frozen python -m pytest -q tests/unit/runtime/test_builtin_method_lookup.py
```

| 类别 | 当前测试 | 后续评审 |
| --- | --- | --- |
| 缺失属性 | object 在计算实参前失败，core 在检查时拒绝，覆盖三个候选名 | 按实际开放的名字和执行路径更新，保留未开放组合的拒绝预期 |
| 必须保持的行为 | 模块函数与别名、成员优先、本地和导入扩展、同源去重、使用点歧义、错参数量、接收者求值次数与方法提取 | 新增默认候选不能改变已有目标，也不能在歧义或错参后改派 |
| 独立权限 | core 仍拒绝 `std/string` 模块导入和通用的用户扩展声明 | 两者都需独立决策。新增默认方法不开放这些能力 |

该组覆盖 object 的 eval、vm 以及 core 的 eval、vm、tvm。现有拒绝项测试通过仅表明基线保持，默认标准扩展仍在提案阶段。

### M1 验证 object 默认方法

M1 阶段在同一测试文件中，用局部夹具把 `startswith` 加入只读的 String 默认表，常规运行时表为空。
eval 和 vm 共用 `get_attribute`，仅在成员与用户扩展查找均未命中时检查内置 String 值及其类型身份。
命中后立即把接收者和 `std/string` 使用的同一个宿主函数绑定为 `OortNativeMethod`。无需创建模块或改写调用语法。

| 情形 | eval 与 vm 的结果 |
| --- | --- |
| 无导入、模块别名、按名导入其他函数、给同名函数起别名 | `"Oort".startswith("Oo")` 为真，换成 `"oo"` 为假 |
| 空串、非 BMP 码点、组合字符 | 直接调用、提取的绑定方法、模块函数和函数别名逐项一致，不做 Unicode 归一化 |
| 本地或导入扩展、同源重复导入、两个来源冲突 | 保留原目标及歧义，已选扩展错参或抛错时不重试 |
| 接收者和实参均有副作用，保存方法后离开作用域 | 接收者先求值，各一次。改变量或进入同名扩展的作用域后仍调用原目标 |
| 缺参、多参、关键字、非 String 参数 | 方法和模块形式均在调用处报告 `OortTypeError`，保留之前的输出 |
| 用户声明同名类、类级访问、其他类型、裸名或未登记方法 | 保留缺失行为。core 仍拒绝这三个方法和 `std/string` 导入 |

### M2 验证 core 静态绑定

如果调用方自己定义了 `String.find`，它能改变被调函数里的选择吗？以下两个文件在测试登记三个候选方法后一起运行。

```oort
#lang oort-core
def search(s: String) -> Int {
    val f = s.find
    f("甲")
}
```

```oort
#lang oort-object
import "./search" as lib
def String.find(p) { 99 }
val s = "A😀甲"
print(s.find("甲"), lib.search(s))
```

第一个结果是 `99`，第二个是 `2`。object 在属性读取处查找扩展。core 在检查 `s.find` 时就选定了函数，
先把 `s` 的值交给它，得到 `(String) -> Int` 的闭包。运行时无须按名字再查找。将闭包交给另一个 core 函数时也保留这次绑定。

#### 如何保留选择

- 只有内建 `String` 静态类型和登记名同时匹配时，检查器才请求标准实现。它记录操作名、接收者的类型、绑定后的签名和所选函数。
  普通调用检查负责实参、结果和函数值类型。未约束的类型参数不会根据某次实例化获得这些方法。
- `string_methods.ort` 是私有的 core 源码资源。编译器在执行前检查整份资源的导出和签名，所选函数只能使用局部绑定。
  例如 `len` 可以被用户重新定义，所以这组函数用迭代计算码点数。资源没有公开导入名，也不会把名字带进用户作用域。
- eval 直接执行选中的匿名函数。擦除 HIR 和 typed HIR 共用闭包构造与调用，先求接收者，再生成绑定值，最后计算实参。
  产物内含函数体，沿用现有格式。object 继续与 `std/string` 共用宿主函数。两种实现用同一组独立预期核对。

#### 验证范围

```sh
uv run --frozen python -m pytest -q tests/unit/runtime/test_builtin_method_lookup.py tests/integration/test_string_methods.py
```

| 路径 | 验证结果 |
| --- | --- |
| object 的 eval、vm | 直接调用、提取方法和模块函数在 11 组输入上相符。遮蔽、歧义和错参保留原有处理 |
| core 的 eval、vm、Python tvm | 空串、未命中、重叠、大小写、非 BMP 与组合字符符合预期。接收者先于实参且各求值一次。变量改写、返回闭包和跨模块传递保留原值 |
| 检查失败 | 缺资源、导出不符、引用全局名、错误签名与不支持的接收者在用户输出前拒绝。core 仍拒绝导入 `std/string` 和声明用户扩展 |
| 擦除字节码 | 检查后清空默认表，编译、写盘、读回并在 Python VM 调用，仍能得到码点位置 |
| typed 独立模块和 bundle | 主模块和依赖都使用这些方法。Python 和 Rust CLI 分别运行链接产物与 bundle，无需默认表和新的宿主符号 |
| object 调 core | eval、vm 分别经过 Python typed VM 与 Rust PyO3。确认实际执行器并验证同名扩展隔离。object 不能把方法值作为回调传入 core |

M2 只验证语义和现有产物的表达能力。每个使用点都会携带实现，字符串查找逐次比较切片，本轮未评估成本。
M2 试验期间绕过 typed 产物缓存。M3 的处理见下节。
本轮没有验证 Rust 的 object 执行器或两个执行器共用 Rust 字符串原语。

### M3 兼容性与交付

两种方言默认开启三项 [String 方法](../spec/08-stdlib.md#string-默认方法)。`05_13` 比较文件扩展名的严格匹配和局部宽松规则，
`08_27` 在函数返回后用保存的 `find` 定位章节分隔符。见[示例索引](../examples.md)。

#### 哪些程序需要调整

对于下面的源码，按旧规则执行会得到 `-2`，重新编译后得到 `2`。

```oort
#lang oort-object
def locate(s) {
    try { s.find("甲") } catch (e: Fault) { -2 }
}
print(locate("A😀甲"))
```

变化来自原来缺失的属性变得可用。已有的用户扩展、导入歧义和模块调用均保持原选择。若原意是判断是否包含子串，
应直接检查 `s.find(part) != -1`。若必须绕开用户扩展，用 `std/string` 的模块函数。错误参数不会让查找退回另一实现。
这些结论覆盖测试中的同名、导入和错误样例，不能排除外部项目依赖缺失属性。

#### 产物、缓存和会话

| 验证 | 结果 |
| --- | --- |
| 动态字节码 | 0.7.0 Python 包写出的 `s.find` 在新 Python VM 上仍报属性缺失。版本 1、2 的用户扩展照常工作。版本 2 的捕获样例读回再写出仍返回 `-2` |
| 旧加载器 | 0.7.0 Python 包与从 `v0.7.0` 构建的 Rust CLI 均在执行前拒绝[动态版本 3](../spec/13-bytecode-serialization.md)。旧加载器仍可运行不依赖新查找规则的原格式程序 |
| typed 模块 | 主模块检查前后缀，依赖返回绑定的 `find`。两个旧加载器运行独立模块与已链接 bundle 均得到 `true true 2`，当前 Python 与 Rust 还核对了全部 11 组输入 |
| 缓存 | 连续编译同一入口，替换私有函数体再恢复。结果依次为 `2`、`2`、`12`、`2`。实现变更使内嵌它的模块失效，接口未变的上层模块继续命中。即使有缓存，缺少资源仍在执行前报错 |
| object 交互会话 | 保存 `find` 后改变量、触发错参、定义同名扩展。保存值仍返回 `2`，新调用返回 `99`，另一会话不继承该扩展 |
| 只读安装 | 从普通与测试用源码包分别重建 wheel。没有 Rust 扩展时，两个方言的 eval 和 vm 以及 core 的 tvm 均可用。损坏私有资源后 core 拒绝，object 宿主方法仍可用 |

版本 3 标记的是动态属性读取规则。即使某次运行的接收者是用户类，也不能仅凭属性名断言它一定不会用到默认方法。
当前实验性 Rust 动态 VM 明确拒绝版本 3。这里的 Rust 成功结果仅指 typed 执行与跨方言调用，不包括动态 VM 或共享宿主原语。

## 哪个方案最适合现有程序

| 方案 | 无导入点调用 | 旧扩展的调用目标 | 绑定方法与实现代价 |
| --- | --- | --- | --- |
| 只保留模块函数 | 不提供 | 不变 | 已有实现，无法满足点调用需求 |
| 直接加固有成员 | 可以 | 同名用户扩展被遮蔽 | 可沿用成员绑定，但旧程序可能静默改变 |
| 给 `std/string` 增加普通顶层扩展 | 需要导入 | 本地优先，其他导入可能歧义 | 实现接近现有机制，按名导入会连带激活 |
| 把普通函数都纳入点调用 | 取决于函数可见性 | 须重新定义词法查找与属性冲突 | 需要解决读取方法、缺失钩子和重载规则 |
| 独立登记少量默认标准扩展 | 可以 | 用户扩展和已有歧义都保留 | 增加一次最终候选查找，需要跟踪内嵌实现与字节码版本 |

采用最后一种，首批只支持精确的内建 String 值。后续增加默认名字时，仍需验证旧调用和旧产物的行为。
详见 [OP 0043](../proposals/0043-builtin-methods.md)。
