# 同一个函数名怎样选择实现

在今天的 Oort 中，下面的程序打印 `1 2`。

```oort
#lang oort-object
def f(x: Int) -> Int { 1 }
val saved = f
def f(x: Float) -> Int { 2 }
print(saved(1), f(1))
```

`saved` 保存了第一次定义的函数，模块名 `f` 后来指向第二个。object 不检查这里的类型标注。
如果升级后看到两个声明就自动建立重载，`f(1)` 可能改为返回 1。既没有语法错误，也不会提醒作者行为变了。
把首行换成 `#lang oort-core`，当前检查器则在第二次声明处拒绝程序。

这两个结果约束了 [OP 0045](../proposals/0045-overload-dispatch.md) 的设计。
以下先比较不同语言的重载、泛型与分派，再看函数分支的写法以及 Oort 的调用、链接和迁移成本。
调研中的设想不改变[现行函数规则](../spec/04-functions.md)或 [core 支持范围](../spec/11-core-probe.md)。

## 哪些需求可以用同一种机制解决

| 问题 | 需要保留的信息 | 最小可用办法 |
| --- | --- | --- |
| `id(3)` 得整数，`id("a")` 得字符串 | 输入和输出是同一个类型，算法不依赖该类型的操作 | 一个泛型函数 `id[T](x: T) -> T` |
| `twice(3)` 得 6，`twice("ab")` 得 `"abab"` | 两种类型都能相加，返回值随输入变化 | 若有合适约束就只写一次。也可以分别检查两个具体函数体 |
| `sqrt(9)` 与 `sqrt(9.0)` 都返回浮点数 | 宿主入口允许两种输入，结果类型相同 | 一个入口检查参数。现有 object 数学库已经这样做 |
| `log(x)`、`log(x, base)` | 第二个参数可省略 | 可选参数。无需为缺省值另建同名函数 |
| `combine(a, b)` 随两种对象的具体类型共同变化，其他模块还可补充规则 | 多个运行时类型、可扩充的候选集合和冲突消解规则 | 开放多重分派，或者显式传入操作。前者会影响其他模块的调用 |

要分开三个决定。**名字查找**回答 `f` 来自哪个作用域。**签名选择**决定本次调用允许哪些参数和返回值。
**实现选择**决定实际运行哪段代码。把一份 core 函数交给 Python 或 Rust typed VM 运行，签名和定义都没有改变。

## 静态语言在何时选择目标

### Java 和 Kotlin 如何处理多个可用签名

[Java 21 的调用规则](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.2)先尝试严格调用，
再尝试宽松调用，最后才考虑可变参数。在适用阶段中选最具体的方法。编译时选定签名之后，实例方法仍可能在运行时按接收者执行覆盖版本。
因此，子类对象传给形参类型为父类的变量，并不使普通参数在运行时重新参加重载选择。

这个区别会延伸到发布后的程序。[JLS 13.4.23](https://docs.oracle.com/javase/specs/jls/se21/html/jls-13.html#jls-13.4.23)
讨论了增加重载对既有二进制和重新编译的源码产生的不同影响。假如原来只有接受父类的版本，后来增加子类版本，
旧产物可能继续调用父类版本，重新编译却能改变目标。Oort 的旧 bundle、缓存命中和重新编译需要分别检查。

[Kotlin 的重载决议](https://kotlinlang.org/spec/overload-resolution.html)还划分成员、扩展与不同作用域的候选集合。
遇到难分高下的适用项，规则会考虑非泛型与泛型、使用的默认参数数量和变参，特定情况下还要利用 lambda 的返回类型。
可调用引用也有单独的决议步骤。Oort 已有用户扩展、默认标准方法和缺失钩子的顺序。
如果允许参数不匹配后继续寻找另一个扩展，新增标准方法就可能把原来的错误变成一次成功调用。

### C++ 和 C# 为更强的调用能力付出了什么

[C++ 工作草案](https://eel.is/c++draft/temp.over)对每个适用的函数模板分别推导实参，再让得到的特化声明参加决议。
[最佳可行函数规则](https://eel.is/c++draft/over.match.best.general)先考虑转换质量，再在相应的平局条件下考虑普通函数和模板、
模板间的偏序。[实例化函数体](https://eel.is/c++draft/temp.inst)又是独立步骤。
例如同时存在 `f[T](T)` 和 `f(Int)`，不能只规定“具体版本优先”，还要说明较差的实参转换能否换取这个优先级。
Oort 已有的声明期泛型检查无需承担这套排序。

[C# 语言规范](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/expressions#123-static-and-dynamic-binding)
允许带 `dynamic` 的操作把绑定推迟到运行时。参加绑定的表达式中，标为动态的依据运行时类型，其余仍有静态类型信息。
这说明同一语言可以两种时间点都做决议。Oort 的边界按模块划分，object 传给 core 的值没有一套可供恢复的调用方静态类型。
只接受两侧都能精确辨认的标量，能把需要传递的信息缩小到参数个数和类型序列。

## 泛型能替代哪些重载

[Go FAQ](https://go.dev/doc/faq#overloading)给出避免同名签名重载的理由。
[类型约束](https://go.dev/ref/spec#Type_constraints)限定可代入的类型集合，
[运算符规则](https://go.dev/ref/spec#Operators)要求操作对集合中每种类型都成立。
例如约束为 `int | string` 的类型参数 `T` 可以写 `x + x` 并返回 `T`。
这与参数直接声明成一个联合类型不同。调用时 `T` 绑定到一个具体类型，输出仍引用同一个 `T`。

[Rust 的 trait 一致性规则](https://doc.rust-lang.org/reference/items/implementations.html#trait-implementation-coherence)
同时处理重叠实现和孤儿规则，限制谁可以为哪种类型增加实现。
[单态化](https://doc.rust-lang.org/book/ch10-01-syntax.html)则负责用具体类型产生代码。
若只因为生成了两个版本就允许它们参加动态重载，编译器生成哪些实例将变成可见的语言行为。
Oort 的泛型调用应在类型检查时获得类型实参，后端按需复制代码不应改变函数的可调用范围。

还有一种简单选择。[Go 泛型使用建议](https://go.dev/blog/when-generics)讨论了把不同的操作作为函数参数传入。
对比较、投影等由调用者决定的行为，可以传比较函数或键函数。若只是要在同一算法中调用接口成员，
先评估已有接口能否充当上界。Oort 的 `Int` 和 `String` 能用内建 `+`，
并不表示已有某个名义接口能声明并授予这种能力。数值约束、接口上界和重载应各有用例。

## 一个实现可以公开多个签名吗

[Python 的 `@overload`](https://docs.python.org/3/library/typing.html#typing.overload)让类型检查器看见多组签名，
在普通 Python 模块里，运行时调用最后的实现函数。它不会按这些标注逐个尝试调用。
[类型规范](https://typing.python.org/en/latest/spec/overload.html)还展示了用受约束类型变量表达同一类型关系的情况。
若只需要按第一个参数的实际类型注册实现，Python 另有 [singledispatch](https://docs.python.org/3/library/functools.html#functools.singledispatch)。

[TypeScript 手册](https://www.typescriptlang.org/docs/handbook/2/functions.html#function-overloads)将调用者能看到的签名与实现签名分开。
一个实现体可以处理一参和三参，但两参仍可能非法。手册也建议能用联合参数清楚表达时就用联合参数。
这里的重要区别是 `length(String | List) -> Int` 的结果不依赖输入分支，
而 `twice(Int | String) -> Int | String` 单凭这个签名不能推出整数输入必然得到整数。

[早期类型设计](03-type-system-design.md#4-方法重载)用联合类型、模式匹配和边界守卫来避免传统重载。
它指出了保留单一入口的好处，但若只留下 `Any -> Any`，包装器仍须另存每个输入对应的返回要求。
分支间的关联要么由类型参数表达，要么由分支签名保存。一个宽泛的实现体能返回两种结果，
也不能据此证明它没有交换两种结果。草案选择让每个分支分别通过普通函数检查。

## 动态分派的开放程度

[Erlang 函数](https://www.erlang.org/doc/system/ref_man_functions.html)按名字和元数区分。一个函数内的子句按书写顺序做模式匹配并检查守卫。
如果两个子句都能处理一个输入，靠前的子句优先。这适合由一个作者有意编排的值判断。Oort 的普通 `match` 已能表达有序分支，
无需把不同来源的导入顺序也变成语言规则。

[Julia 的方法](https://docs.julialang.org/en/v1/manual/methods/)可以根据多个位置实参的类型一起选择最具体的方法。
考虑以下类型组合，`Any` 在这里沿用 Julia 的含义。

| 方法 | 接受 `(Int, Int)` | 对另一方法是否更具体 |
| --- | --- | --- |
| `combine(Int, Any)` | 是 | 第二个参数更宽 |
| `combine(Any, Int)` | 是 | 第一个参数更宽 |
| `combine(Int, Int)` | 是 | 两个方向都满足，能消除前两者的歧义 |

只有前两项时，调换定义顺序也无济于事。加上第三项能确定交集上的行为。
Julia 还要处理[其他模块怎样扩充已有函数](https://docs.julialang.org/en/v1/manual/modules/)、
[新方法在何时可见](https://docs.julialang.org/en/v1/manual/worldage/)等问题。方法文档把关键字参数处理放在位置参数分派之后，
同时记录了传入关键字时可能影响筛选的已知例外。对支持关键字、默认值与展开的动态语言来说，这些交互需要独立的兼容测试。

[Clojure 的多方法](https://clojure.org/reference/multimethods)更进一步，允许用户提供函数来计算分派值，
再按层级匹配并可显式指定偏好。文件格式、消息类别等信息可以比宿主对象类型更有用。
代价是选择实现本身就能运行用户代码。若选择时又触发其他调用、异常或 I/O，Oort 将无法沿用当前简单的边界检查顺序。

这三种做法各有用途。对一个固定的二元函数，按两个参数的精确类型选择分支已经属于多参数分派。
它不需要开放注册、继承偏序或让用户提供分派函数。OP 0045 建议只在 object 调用已导入的 core 重载组时使用这一小部分能力。

### 为什么先允许 object 调用，却不让它定义组

第一条理由是兼容。开头的例子排除了自动合并普通定义，但仍可考虑让 object 也显式声明一个组。
这样做需要决定局部注解何时从说明变成强制契约，以及动态函数体返回错误类型时由谁负责。
例如某分支声称 `Int -> Int`，实际却返回字符串。core 可以在声明时检查分支，object 则需要新的运行时返回检查或另外一套较弱承诺。

第二条理由是可替代性。动态模块内部的作者已经能写普通函数，按值判断、拆解 ADT 或传入操作。
导入一个静态组时，作者却不能修改库的签名，也不应自己复制库的分派条件。先把选择限制在这条已有边界，
就能直接复用实参和返回值守卫。若将来有多个纯 object 库反复维护同样的按类型分支，再单独比较显式本地组与普通函数。

## 用同一组反例比较方案

| 反例 | 单实现加宽参数 | 泛型与约束 | 显式封闭重载组 | 开放多重分派 |
| --- | --- | --- | --- | --- |
| `twice(Int) -> Int` 和 `twice(String) -> String` | 单靠联合签名丢失对应关系 | 同一算法可用，但要有支持 `+` 的约束 | 两个具体函数体分别检查 | 可定义两个方法，仍要为静态调用提供结果证据 |
| 输入类别决定不同算法，返回类型也不同 | 需显式解包或额外签名 | 普通 `T -> T` 不能描述任意映射 | 有限映射可直接列出 | 可扩充映射，需维护一致性 |
| `f([])` 遇到两个不同元素类型 | 实现自行约定 | 可借助已知上下文 | 首版拒绝以容器区分分支 | 没有运行时元素类型时仍无法选择 |
| 已经取出 `val old = f`，另一模块追加实现 | 需定义替换对象的时机 | 普通导入不可追加 | 集合由定义模块封闭 | 必须决定旧引用何时看见新增方法 |
| 以后用户想为自己定义的数值类型扩充库 | 需改原模块 | 可评估接口上界和显式操作参数 | 不能增补别人的组 | 功能直接，需解决跨包冲突与旧代码改派 |

**建议**。同一算法先看参数多态，值判断先看模式匹配，默认值继续由参数绑定处理。
只有有限的输入组合需要独立检查、每种组合都有稳定含义时，才考虑显式重载组。
公开标准库采用与用户代码相同的判断。`std/math` 的三个新函数各自只需一个签名，不能用它们证明必须马上实现重载。
若实际需求主要集中在一个算法适配多种数值类型，应先比较受约束泛型能否消除重复代码。

## 重载声明怎样写

### 一个名字后面怎样排列多个分支

以判断列表是否为空为例。先看 Haskell 的方程，再看 ML 家族的两种排法。

```haskell
isEmpty [] = True
isEmpty _  = False
```

[Haskell 2010 报告第 4 章](https://www.haskell.org/onlinereport/haskell2010/haskellch4.html)第 4.4.3 节要求同一函数的方程连续出现、各有相同数量的参数模式。
这里的第二行会匹配任何列表，所以交换两行会改变结果。第 4.3 节另用类型类和实例处理重载。
若把相邻同名声明解释为一组，作者插入另一条声明就可能改变边界，还会与 object 的重定义冲突。

```sml
fun isEmpty [] = true
  | isEmpty _  = false
```

[Standard ML](https://homepages.inf.ed.ac.uk/mfourman/teaching/mlCourse/notes/sml-basics.html) 用一次 `fun` 引出声明，各子句之间写 `|`，每条重复函数名。
读者能直接看到第二条从属于前一条。代价是每条都要写名字，还要检查拼写一致。

```ocaml
let is_empty = function
  | [] -> true
  | _  -> false
```

[OCaml 的函数表达式](https://ocaml.org/manual/5.3/expr.html)把名字放在外面，`function` 内只写模式和结果。
[F# 也有这种函数模式匹配](https://learn.microsoft.com/en-us/dotnet/fsharp/language-reference/match-expressions)，
另有[同一类型内不同参数的方法重载](https://learn.microsoft.com/en-us/dotnet/fsharp/language-reference/members/methods)。
这些列表例子都只有一个函数类型。Oort 的每个重载都有独立签名和函数体，甚至可以接受不同个数的参数。
同一批可见签名中，选择只依赖输入类型，书写先后没有优先级。

### 为什么每个函数单独标记

[Lean 的属性](https://lean-lang.org/doc/reference/latest/Attributes/)展示了 `@[...]` 放在声明前的写法。
[Python 的重载规范](https://typing.python.org/en/latest/spec/overload.html)给每个签名都写 `@overload`，普通模块中随后给出一份实现。
[Delphi 的函数声明](https://docwiki.embarcadero.com/RADStudio/Sydney/en/Procedures_and_Functions_%28Delphi%29)更接近这里的需求，每个重载都要声明 `overload`，各有自己的实现。
[Free Pascal](https://www.freepascal.org/docs-html/current/ref/refsu86.html)还用双方的显式标记控制能否跨单元重载。
这说明两个问题可以分别决定。作者如何表明重载意图，与谁有权增加实现，是两条独立规则。

| 写法 | 在 Oort 里会遇到什么 |
| --- | --- |
| `overload def twice` | 需要新关键字或在声明前识别上下文。已有程序可把 `overload` 当变量 |
| `@overload` 后接声明 | `@名字` 已用于宏调用。还需要解释名称解析、换行和宏展开与声明检查的关系 |
| `def twice { … }` 里面列签名 | 只需写一次函数名，但要新增分支文法，还须与现有无参函数区分 |
| 每个 `def` 前各写 `@[overload]` | 重复函数名和属性，可以直接沿用完整的函数声明。检查同一作用域中的标记和输入签名即可发现漏标与重复 |

[OP 0045](../proposals/0045-overload-dispatch.md#哪些声明可以成组)采用最后一种。只有定义模块能增加实现。
单独标记一个函数也有明确含义，今后添加另一个签名时，原有调用者已经按照组的规则提取函数值。
未标记的同名声明一律冲突，杜绝将漏标误读为兜底实现。代价是单独标记时若拼错另一个函数名，可能得到两个合法的单分支组。

在模块内部，检查器按源码顺序记录到目前为止的签名，检查每个调用时固定具体目标。
新增分支不追溯修改先前的检查结果。模块对外导出完整集合，其他模块的导入顺序不影响其内容。
这也使在两个声明之间插入辅助函数成为可能，无需设计按相邻声明分组的规则。

现有 `grammars/Oort.g4` 把 `compilerAttribute` 识别为独立语句，`src/oort_lang/semantics/dsl.py` 随后才配对声明。
分行写法已经可以沿用普通函数的解析，同行写法需要允许属性与目标之间省略分隔符。
原型须保留 [OP 0002](../proposals/0002-dsl-support.md) 对缺少目标、叠加属性和错误位置的诊断，
并区分编译器属性与 DSL 专用检查。不得把所有属性交给 DSL 收集器，也不能让普通语句随意省略分隔符。

## 在 Oort 中复核

2026-12-31 在 `57540d1`、Windows x86-64、CPython 3.12 上，使用 Python 前端和 `--no-cache` 逐个运行。
object 比较 eval、vm，core 比较 eval、vm、tvm。下表记录现有结果。未测 Rust 独立产物的新语义。

| 程序变化 | 观察到的结果 |
| --- | --- |
| 开头的 object 程序，另把最后一行改成 `print(f(7), f(7.0), f(true))` | 两种入口都输出 `2 2 2`，对象标注没有成为分派条件 |
| object 先定义一参 `f`，再定义二参 `f`，依次调用二参和一参 | 先执行二参版本，然后报告缺少第二个实参，没有重试旧定义 |
| core 先后声明同名函数，分别改变参数类型或个数 | 三条路径均在第二份声明处报告 `TypeCheckError` |
| `def id[T](x: T) -> T { x }` 后调用 `print(id(1), id("z"))` | 两个方言的所测入口都输出 `1 z`。object 不凭这份标注约束实参 |
| core 把 `id` 赋给 `val g: (Int) -> Int` 后打印 `g(7)` | eval、vm 输出 7。tvm 明确拒绝将泛型函数当作值使用 |
| core 以 `def twice[T](x: T) -> T { x + x }` 定义函数，即使只调用 `twice(3)` | 声明处拒绝 `T + T`。换成两个不同名的具体函数，调用后输出 `6 abab` |
| core 声明 `pick[T](x: T, y: T) -> T` 并传入 `1, 2.0` | 同一 `T` 的绑定冲突。当前错误文本误称 `pick` 为构造器，判据应看类型冲突和位置 |
| core 的 `Int \| Float` 形参、将整数直接传给 `Float` 形参 | 分别拒绝该联合标注和隐式数值转换 |
| `val overload = 8` 后打印该变量 | 两个方言均输出 8。新增裸保留字会破坏合法程序 |
| `def twice { 7 }` 后打印 `twice()` | 两种方言都输出 7。普通无参函数已经可以省略括号 |
| 在普通函数上一行写 `@[overload]`，或单独调用 `@overload(3)` | 两种方言均报 `UnsupportedSyntax`，前者不在已支持的属性中，后者进入宏调用路径 |
| core 逐一标记两个同名 `def`，尝试属性同行、换行或分号 | 同行在第一个 `def` 处报语法错误，换行或分号通过解析后报不支持该属性。尚不能定义重载 |
| core 从 `./examples/09_boundary/boundary_math` 导入 `add as twice`，再定义 `twice(x: Float)` | 三个入口都拒绝同名声明。改用导入别名 `imported`，调用 `imported(3, 4)` 和 `twice(3.0)` 返回 7 和 3.0，后者函数体为 `x` |
| core 用 `import "./examples/09_boundary/boundary_math" as m`，本地定义 `def add(x: Float) -> Float { x }` | eval、vm 打印 `m.add(3, 4)` 与 `add(3.0)` 得到 `7 3.0`。tvm 报 `Typed function name collision`。检查器区分了绑定，typed 后端仍有跨模块同名限制 |

### 复查方法

以下命令在仓库根目录运行。第二条应在类型检查时失败，第三条应在 typed 降低时失败。

```sh
uv run --frozen oort --no-cache -t vm -c 'def f(x: Int) { 1 }; def f(x: Float) { 2 }; print(f(7), f(7.0), f(true))'
uv run --frozen oort --no-cache -t eval -c '#lang oort-core
def twice[T](x: T) -> T { x + x }
print(twice(3))'
uv run --frozen oort --no-cache -t tvm -c '#lang oort-core
def id[T](x: T) -> T { x }
val g: (Int) -> Int = id
print(g(7))'
```

要复查最后一条的擦除行为，把 `tvm` 换成 `vm`。还可运行以下普通 core 程序对照两个不同名的定义。

```oort
#lang oort-core
def twiceInt(x: Int) -> Int { x + x }
def twiceString(x: String) -> String { x + x }
print(twiceInt(3), twiceString("ab"))
```

### 哪些现有实现约束后续设计

- [OP 0033](../proposals/0033-generic-functions.md) 在检查时记录具体类型实参，typed 后端为同模块直接调用生成实例。
  `tests/integration/test_core_generic_functions.py` 包含不同模块同名实例冲突的回归。重载分支也不能只用裸名或声明序号定位。
- `src/oort_lang/bytecode/typed_boundary.py` 目前按函数名取得原型和实际导出，再创建一个边界函数。
  若让两个同名原型直接进入这张表，会覆盖其中一个。后续需把公开组与具体分支的身份分开，先验证每个分支的参数和结果。
- `src/oort_lang/driver/compiler.py` 对源码库核对每个名字的单份签名。
  [OP 0044](../proposals/0044-mixed-stdlib.md) 的重复名拒绝要保留。未来若支持组，应一次登记整个组并验证签名集合，
  不允许分别登记多个同名条目后靠导入顺序拼接。
