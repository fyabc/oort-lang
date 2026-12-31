# 标准库

> 本页描述 `oort-object` 的标准库以及两种方言共享的 [String 方法](#string-默认方法)和[整数函数](#math)（[OP 0012](../proposals/0012-standard-library.md)、
> [OP 0015](../proposals/0015-minimal-io-and-process.md)）。
> 集合助手是全局内建。标准库模块从 `std/` 导入。
> 所有集合助手都是**急切**的：返回新的 List，不返回惰性迭代器。
> 用户定义的可迭代对象遵循 [09-iterators.md](09-iterators.md)；助手会接受
> 有限用户迭代器并立即 drain 成 List。

## 集合助手

| 函数 | 签名 | 返回值 |
|------|------|--------|
| `map` | `map(iterable, callback)` | 新 List |
| `filter` | `filter(iterable, predicate)` | 新 List |
| `zip` | `zip(*iterables)` | List of Tuple |
| `enumerate` | `enumerate(iterable, start = 0)` | List of `(Int, value)` Tuple |
| `sorted` | `sorted(iterable, key = null, reverse = false)` | 新 List |

### 回调顺序

Oort 采用**集合优先、回调最后**的顺序，以支持尾随 lambda：

```oort
print(map([1, 2, 3]) do(x): x * 2)       # [2, 4, 6]
print(filter([1, 2, 3]) do(x): x > 1)    # [2, 3]
```

这与 Python 的 `map(function, iterable)` 不同；Oort 的尾随块总是最后一个
位置实参。`filter(iterable, null)` 按元素 truthiness 过滤。

### 规则

- `map` / `filter` 对 List、Tuple、Set、Dict（迭代键）、String（迭代字符）
  操作，也接受实现了 `__iter__` 的有限用户对象；助手会立即 drain 成 List。
  无限迭代器会让助手一直运行；只有 `for` 是流式。
- `zip` 先把每个输入完整 drain 成 List，再按最短输入截断；无参数返回空
  List。因此**无限输入会让 `zip` 挂起**（与 `map`/`filter` 一样是急切助手）。
- `enumerate` 的 `start` 必须是 Int，可为负数。
- `sorted`：
  - 返回新 List，不修改输入；
  - 稳定排序：比较相等的元素保持原相对顺序；
  - `key` 为 `null` 时比较元素本身，否则对每个元素调用一次 `key`；
  - `reverse` 按 truthiness 解释；
  - 比较只使用 Oort `<` 运算符，因此用户类必须定义 `def operator "<"`；
  - 混合类型或缺少 `<` 时报 `OortTypeError`。
- 所有参数都是位置参数（原生内建不接受关键字，见 OP 0011 D8）。
- `sorted(xs) do(x): key` 是合法的尾随 lambda 写法；`reverse` 需要显式写
  `sorted(xs, key, true)`。注意 `sorted(xs, null) do(x): ...` 会把 lambda 当作
  第三个实参（`reverse`），不会自动识别为 key。

## `math`

### 两种方言共享的整数函数

这三个函数只接受指定数量的 `Int` 位置实参。全程使用任意精度整数。`Bool` 和 `Float` 都不隐式转换。
core 在静态检查时拒绝错误调用，object 在调用处按[跨方言规则](07-modules.md#跨方言函数调用)检查参数。

| 签名 | 返回值 |
| --- | --- |
| `gcd(a: Int, b: Int) -> Int` | 两个绝对值的最大公约数。单零返回另一数的绝对值，双零返回 0 |
| `lcm(a: Int, b: Int) -> Int` | 两个绝对值的最小公倍数。任一输入为零时返回 0 |
| `isqrt(n: Int) -> Option[Int]` | 负数返回 `None`。非负数返回 `Some(r)`，其中 `r ≥ 0` 且 `r² ≤ n < (r + 1)²` |

```oort
#lang oort-object
import "std/math"
from "std/option" import Some, None
print(math.gcd(-48, 18), math.lcm(-12, 18))  # 6 36
match math.isqrt(17) { Some(r) => print(r), None => print("负数") }
```

core 已预置 `Option` 的构造器，无须导入 `std/option`。下例精确区分一个大整数平方及其前一个整数。

```oort
#lang oort-core
from "std/math" import isqrt
print(isqrt(18014398509481983))  # Some(134217727)
print(isqrt(18014398509481984))  # Some(134217728)
```

### 仅限 object 的函数与常量

```oort
import "std/math"
print(math.floor(math.sqrt(10)))   # 3
```

| 名称 | 类型/签名 | 说明 |
|------|-----------|------|
| `pi`、`e`、`tau` | Float | 常量 |
| `sqrt(x)` | Float | 平方根 |
| `pow(x, y)` | Float | 幂 |
| `fabs(x)` | Float | 绝对值 |
| `floor(x)`、`ceil(x)`、`trunc(x)` | Int | 取整 |
| `exp(x)`、`log(x[, base])`、`log10(x)` | Float | 指数/对数 |
| `sin(x)`、`cos(x)`、`tan(x)` | Float | 三角函数（弧度） |
| `atan2(y, x)` | Float | 反正切 |

- 参数必须是 Int 或 Float；Bool 不是数字，会被拒绝。
- 定义域错误（如 `sqrt(-1)`）报 `OortRuntimeError`，位置在调用点。

## String 默认方法

两个方言都可以直接在内建 String 值上读取或调用下列方法。接收者和唯一的位置实参都必须是 String。
不接受关键字、额外参数或隐式转换。比较区分大小写，不做 Unicode 归一化。

| 方法 | 绑定后的函数类型 | 结果 |
| --- | --- | --- |
| `s.startswith(prefix)` | `(String) -> Bool` | 前缀是否匹配，空前缀总为真 |
| `s.endswith(suffix)` | `(String) -> Bool` | 后缀是否匹配，空后缀总为真 |
| `s.find(needle)` | `(String) -> Int` | 首次出现的零基 Unicode 码点位置，空串返回 `0`，未命中返回 `-1` |

```oort
val locate = "A😀甲".find
print(locate("甲"))          # 2
print("aaa".find("aa"))     # 0
```

object 的[用户扩展优先](10-extensions.md#默认标准扩展)。若需明确调用标准实现，可用下面的模块函数。
core 静态绑定这三个方法，仍不允许导入 `std/string`。

## `string`

以下模块函数仅供 object 导入。导入或起别名不会改变默认方法的优先级。

```oort
import "std/string"
print(string.split("a,b,c", ","))       # [a, b, c]
print(string.join(["a", "b"], "-"))    # a-b
```

| 函数 | 说明 |
|------|------|
| `split(text[, sep])` | 返回 List[String]；`sep` 为 `null`/省略时按空白切分 |
| `join(parts[, sep])` | 用 `sep` 连接 List/Tuple 中的字符串；`sep` 默认为空串 |
| `is_alnum(text)` | 非空且全部字符都是 Unicode 字母或数字时为真 |
| `upper(text)`、`lower(text)` | Unicode 大小写转换 |
| `strip(text[, chars])`、`lstrip`、`rstrip` | 去除首尾字符（默认空白） |
| `startswith(text, prefix)`、`endswith(text, suffix)` | 返回 Bool |
| `find(text, needle)` | 同 `text.find(needle)` 的标准语义，按码点计数 |
| `replace(text, old, new)` | 替换全部出现 |
| `ord(text)` | 单字符的 Unicode 码点（Int） |
| `chr(code)` | Unicode 标量值对应的单字符 String |

- 参数必须是 String（`join` 的 parts 必须是字符串 List/Tuple）；类型错误报
  `OortTypeError`，位置在调用点。
- `join` 采用集合优先顺序，与 Go 的 `strings.Join(elems, sep)` 一致。

## `json`

```oort
import "std/json"
val data = json.decode("[1, true, null]")
print(json.encode({: "items": data :}))  # {"items":[1,true,null]}
```

- `json.decode(text)` 解析一个完整的 JSON 值。数组生成 `List`，对象生成字符串键的 `Dict`。
  整数生成 `Int`，带小数点或指数的数生成 `Float`。拒绝重复键、无效转义和尾随内容。
- `json.encode(value)` 生成紧凑的 JSON 字符串，按键的 Unicode 码点顺序排列对象成员。
  支持 `null`、`Bool`、`Int`、有限 `Float`、`String`、`List` 和字符串键的 `Dict`。
  共享子容器在每个出现位置独立编码，拒绝循环引用、元组、集合和用户对象。
- 两个方向都拒绝孤立代理码点、非有限数和超过 128 层的容器。数值需在运行时可转换的范围内。
  数据转换失败产生 `OperationError`，`code` 与 `operation` 均为 `json.decode` 或 `json.encode`，
  `path` 为空字符串。可用 `try/catch` 或 `result.attempt` 处理。
  参数数量错误或传给 `decode` 的参数不是字符串会触发类型错误。

## `markdown`

`markdown.parse(text)` 接受一个字符串，按 CommonMark 加表格扩展解析，返回按原文排序的标记列表。
原始 HTML 按普通文字处理。调用方输出 HTML 时仍需转义文字和属性值。

```oort
import "std/markdown"
val 标记 = markdown.parse("# 例子")
print(标记[0]["tag"], 标记[1]["children"][0]["content"])  # h1 例子
```

每个标记都是独立的字典。

| 字段 | 含义 |
| --- | --- |
| `type`、`tag` | 解析器标记名和标签名，例如 `heading_open` 与 `h1` |
| `nesting` | 开始为 1，结束为 -1，独立标记为 0 |
| `block`、`hidden` | 是否块级、是否省略标签，例如紧凑列表中的段落 |
| `attrs` | 字符串键值的属性字典 |
| `content`、`info` | 文本内容和附加说明，缺省为空串 |
| `children` | 子标记列表，例如行内文字和强调标记，缺省为空列表 |

此接口首次调用时需要当前环境可导入 `markdown-it-py`，可用 `uv run --frozen --with markdown-it-py` 运行。
仅导入模块不加载解析器。依赖缺失产生 `OperationError`，错误码为 `markdown.unavailable`。
解析器报告值错误或超出递归深度时错误码为 `markdown.parse`。两者的 `operation` 均为 `markdown.parse`，`path` 为空串。

## `diff`

`diff.unified(old, new, source, target)` 按行比较两个字符串，后两个字符串指定旧版和新版的显示名称。
相同返回空串，有差异时返回带三行上下文的统一差异文本。保留行尾空格和原有换行符，控制行以 LF 结尾。
末行缺少换行符时不会补齐或插入提示。若要逐行显示，可在比较前自行补齐末行换行符。
此函数不读写文件。`markdown.parse` 和 `diff.unified` 的参数类型或个数有误均触发类型错误。

## `io`

```oort
import "std/io"
val text = io.read_file("data.json")
io.write_file("copy.json", text)
```

| 函数 | 说明 |
|------|------|
| `read_file(path)` | 读取整个文件并按 UTF-8 解码，返回 String |
| `write_file(path, text)` | 以 UTF-8 覆盖写入；父目录必须存在；返回 `null` |
| `list_dir(path)` | 返回直接子项名称列表，按 Unicode 码点排序，包含隐藏项，不递归 |
| `create_tree(path, texts, copies)` | 写入一个全新目录，成功返回 `true`，目标已占用返回 `false` |
| `stat(path)` | 查询目标，返回只读的 `FileInfo` 快照。无需读取或解码文件内容 |

- 路径按当前工作目录解析；相对路径与脚本所在目录无关。
- 路径和写入内容必须为 String，参数不符在访问文件前报 `OortTypeError`。
- 各接口先校验实参数量和类型。路径为空字符串或含 NUL 时，在访问文件系统前报告
  `io.invalid_path`。要查询当前目录请显式传入 `"."`。
- 文件不存在、权限不足、编解码失败仍在原调用点报 `OortRuntimeError`。即使在
  `map` 的回调中出错，诊断也指向实际查询或读写处。写入失败不保证原文件内容不变。
- 可以用 [`result.attempt`](#result) 把文件操作失败转为值。未保护的调用仍会中止执行。
  错误分类见 [OP 0035](../proposals/0035-object-error-model.md#23-错误值需要带什么)。
- 各接口都同步执行。读写以整个文件为单位，暂不提供文件句柄或流式读写。

### 创建完整目录

```oort
import "std/io"
val 文稿 = {: "正文/第一页.md": "第一行\n第二行" :}
val 素材 = {: "图片/封面.png": "cover.png" :}
if io.create_tree("校样/第一版", 文稿, 素材) {
    print(io.list_dir("校样/第一版"))
}
```

- 两个字典的键都是相对于新目录的文件路径。禁止空路径、带根或驱动器的路径、独立的 `..` 分量及规范化后重复的文件名。
  第一个字典的值是按 UTF-8 写入的文字，换行符原样保留。第二个字典的值是普通源文件路径，按字节复制，相对路径以当前工作目录为准。
  不创建符号链接，不保留权限或文件时间。两个字典都可为空。
- 在目标卷的临时目录中写完所有文件后才交付。目标已存在时不合并、不替换，空目录和失效符号链接也算占用。
  父目录可以不存在。多个调用竞争同名目录时，只有一个成功。POSIX 系统在最后改名前可能短暂出现空的占位目录。
- 非法路径产生 `io.invalid_path`。源文件缺失和写入失败等操作错误会中止本次创建并清理暂存文件。
  这一保证针对正常返回和可处理的操作错误，不涵盖进程被强制终止、断电或同时恶意修改目录结构。

### 文件信息快照

```oort
import "std/io"
val info = io.stat(".")
print(info.kind, info.size_bytes)  # directory null
```

| `FileInfo` 字段 | 取值 |
| --- | --- |
| `kind` | `"file"` 表示普通文件，`"directory"` 表示目录，`"other"` 表示其他种类的目标 |
| `size_bytes` | 普通文件的逻辑字节数，类型为 `Int`，空文件为 0。目录及其他种类返回 `null` |

- 每次调用都重新查询。读取快照不再访问文件系统，后续修改文件不会改变已有快照。
  不能改写字段或添加新属性，尝试写入会报告 `OortTypeError`。`FileInfo` 不作为构造器导出。
- `stat` 跟随符号链接。目标不存在时报告 `io.not_found`，无权查询时报告 `io.permission_denied`。
  查询失败不会返回 `"other"`。系统可能把中间分量为普通文件的情形也报告为路径不存在。
- 若要读取内容，直接处理 `read_file` 的结果。查询成功不保证后续操作成功。
  见[查询示例](../examples.md)和 [OP 0038](../proposals/0038-file-metadata.md)。

## `result`

逐个检查文件时，可以把一次读取放进零参数闭包。某份文件不存在时，循环仍会处理下一份。

```oort
import "std/io"
import "std/result"

for path in ["draft.txt", "notes.txt"] {
    val checked = result.attempt do { io.read_file(path) }
    match checked {
        result.Ok(text) => print(path, len(text))
        result.Err(err) => print(err.code, err.path)
    }
}
```

- `result.attempt(f)` 同步调用 `f()` 一次。也可以写成 `result.attempt() do { ... }`。
  正常返回的值原样装入 `Ok`。上例读取空文件得到 `Ok("")`，成功写文件得到 `Ok(null)`。
  如果回调已经返回一个 `Err(e)`，外层得到 `Ok(Err(e))`。
- 回调执行期间标记的操作失败会产生 `Err`。[JSON 转换](#json)使用 `json.decode`、`json.encode`。文件操作使用 `io.invalid_path`、`io.not_found`、
  `io.permission_denied`、`io.decode`、`io.encode` 或 `io.other`。
  失败会中止本次回调，已发生的写入不会回滚。没有自动重试。
- 实参求值先于保护。例如 `result.attempt(io.read_file(path))` 会先读文件。
  参数类型错误、除零、导入失败、宿主资源耗尽和 `os.exit` 都会穿过保护范围。
- 可以保存、打印或传递结果。库已固定结果的两个类型实参，调用者无需标注。
  不能把它直接传给要求 `Result[Int, String]` 等具体类型的 core 函数。
- `result.propagate(error)` 接受从 `attempt` 的失败分支或 [`catch` 处理器](03-statements.md#按类别捕获错误)取得的
  操作错误，向当前调用栈的外层传播。传入整个 `Err` 或字符串会报类型错误。
  上例可将 `print(err.code, err.path)` 换成 `result.propagate(err)`，让调用方处理失败。
- 操作错误是只读快照。`filename`、`line` 和 `column` 指向首次失败的调用，行列从 1 开始。
  多次传播同一份错误不会重新执行操作或改写记录。诊断保留原调用的实际范围，包括别名与跨行调用。
  加载仅记录起点的字节码时只标出起点。没有源码位置时三个字段均为 `null`。
- `result.propagate(error, message)` 追加一条说明并向外传播。第二个参数必须是 `String`。
  如果计算说明时出错，传播调用尚未发生。外层处理计算说明时的错误。
- `error.contexts` 是只读元组，初始为空。每次追加都会产生新的错误值，保留原错误码、路径、消息和位置。
  已缓存的错误不变。单参数传播保留已有说明。相同说明可以出现多次。
- 每条说明的 `message` 为传入的原文。`filename`、`line`、`column` 指向这次追加说明的调用，
  行列从 1 开始，无位置时均为 `null`。未捕获时，主错误后按追加顺序从内到外显示各条 `note`。

例如两份稿件共用同一份读取结果。读取失败时，每份稿件都只看到自己的编号。

```oort
import "std/io"
from "std/result" import attempt, propagate, Ok, Err

val cached = attempt do { io.read_file("draft.txt") }
for id in ["A", "B"] {
    val checked = attempt do {
        match cached {
            Ok(text) => text
            Err(e) => propagate(e, "核对原稿 " + id)
        }
    }
    match checked {
        Ok(text) => print(id, len(text))
        Err(e) => print(e.code, e.contexts[0].message)
    }
}
```

### 在 object 中匹配 Result 和 Option

`import "std/result"` 提供 `result.Ok(x)` 和 `result.Err(e)` 模式。
`import "std/option" as opt` 提供 `opt.Some(x)` 和 `opt.None`。
也可按名导入，例如 `from "std/result" import attempt, Ok, Err as Failed`。
这些模式只用来读取已有值。object 尚不能直接调用构造器，`std/option` 也没有普通值导出。

- `match` 只计算一次输入，按书写顺序选择第一个匹配的分支。分支的结果就是表达式的值。
  `_` 匹配任何值，普通字段名只在当前分支内绑定。允许嵌套，如 `Ok(Failed(e))`。
- 可以在模式后加 `if 条件`，称为守卫。模式匹配后才计算一次守卫，守卫和分支体共用本次绑定。
  守卫必须返回 `Bool`。`true` 执行分支体，`false` 继续检查下一分支。
  即使普通 `if` 接受整数，`_ if 1 => ...` 也会在 `1` 处报类型错误。
  守卫抛错时直接向外传播，已经发生的副作用不会回滚。
- 按枚举声明和分支匹配，同名属性或字典键不会命中。模式不区分类型实参，原值仍保留实参。
  `attempt` 成功时保留原对象。每个分支解包来自 core 的可变载荷时都会递归复制，
  守卫修改的副本只供本分支使用，下一分支重新从原值解包。
- 可以省略兜底。全部未命中时在 `match` 处报告 `MatchFault`，`attempt` 不捕获它。
  已命中的分支抛错时直接向外传播，不再尝试下一分支。其他限制见[支持矩阵](06-conformance.md)。

例如，查询路径时可以单独处理文件缺失，让调用方处理权限不足等其他失败。

```oort
import "std/io"
import "std/result"

def describe(path) {
    match result.attempt do { io.stat(path) } {
        result.Ok(info) if info.kind == "file" => "普通文件"
        result.Ok(_) => "其他类型"
        result.Err(e) if e.code == "io.not_found" => "路径不存在"
        result.Err(e) => result.propagate(e)
    }
}
```

## `errors`

`oort-object` 可以用 `errors.application` 构造只读的应用异常值。构造后可以返回、保存和检查它。
用 [`throw e`](03-statements.md#抛出错误) 才会启动异常传播。例如，读取必需的清单失败时，可以保留操作错误，
再记录它对出版任务的影响。

```oort
import "std/io"
import "std/errors"
from "std/result" import attempt, Ok, Err

match attempt do { io.read_file("manifest.txt") } {
    Ok(text) => print(len(text))
    Err(e) => {
        val problem = errors.application("无法出版", e)
        print(problem.message, problem.cause.code, problem.cause.path)
    }
}
```

| 调用 | 保存的内容 |
| --- | --- |
| `errors.application(message)` | 一条说明 |
| `errors.application(message, cause)` | 说明和直接原因 |
| `errors.application(detail, message)` | 业务枚举值和说明 |
| `errors.application(detail, message, cause)` | 业务枚举值、说明和直接原因 |

- `message` 必须是 `String`。省略的 `detail`、`cause` 字段读作 `null`。显式传入的 `cause` 必须是
  操作错误、已构造的应用异常或 Fault。操作错误和 Fault 的 `cause` 均为 `null`，
  所以可以沿 `cause` 一直读到 `null`。已有错误的字段、位置和上下文保持不变。
- 新值的 `filename`、`line`、`column` 指向构造调用，行列从 1 开始，无位置时均为 `null`。
  `contexts` 是空元组。操作错误的 `code`、`operation`、`path` 仍由原错误提供。
- `detail` 接受 core 返回的非泛型用户枚举。所有分支的字段都必须递归地由
  `Int`、`Float`、`Bool`、`String`、`Unit`、元组或符合相同限制的枚举组成。
  只要有一个分支含列表，即使当前值选了别的分支也不能包装。普通业务返回值不受此限制。
  可以从 `Err(issue)` 取出 `issue` 再包装，不能直接把整个 `Result` 当作业务载荷。
- 同一枚举的不同分支对应同一个应用异常类型。不同模块的同名枚举以及无载荷形式各自对应不同类型。
  可以把 `detail` 交回接受该枚举的 core 函数。应用异常本身不跨越方言边界。
- 构造调用正常返回时，外层 `attempt` 得到 `Ok`。错误的参数或字段赋值报告 `OortTypeError`。
  `result.propagate` 只传播操作错误，即使应用异常的原因是操作错误，也不能传入应用异常。

Fault 由运行时产生，没有公开的构造函数。其只读字段 `code` 和 `message` 说明错误类别与详情，
`filename`、`line`、`column` 指向最初出错的位置，行列从 1 开始，缺失时为 `null`。
`contexts` 是空元组。错误码包括 `fault.arithmetic`、`fault.index`、`fault.type`、
`fault.name`、`fault.attribute`、`fault.match`、`fault.contract` 和通用的 `fault.runtime`。
通过 `catch (f: Fault)` 取得的值可以保存、再次抛出或用作显式原因。`attempt` 不会把它装进 `Err`。

## `os`

```oort
import "std/os"
print(os.args)          # 用户参数，如 ["input.json"]
print(os.script)        # 脚本路径；-c 与 REPL 为 null
if len(os.args) != 1 {
    os.exit(2)
}
```

| 名称 | 类型/签名 | 说明 |
|------|-----------|------|
| `args` | List[String] | 脚本路径之后的用户参数 |
| `script` | String 或 null | 入口脚本路径；`-c` / REPL 为 `null` |
| `exit(code)` | `(Int) -> never` | 立即以给定状态码结束进程 |

- `oort app.ort a b` → `os.args == ["a", "b"]`，`os.script` 是 `app.ort` 的
  绝对路径。
- `oort -c "..." a b` → `os.args == ["a", "b"]`，`os.script == null`。
- REPL 中 `os.args == []`、`os.script == null`。
- `exit` 接受 0–255；0 表示成功。它立即终止进程，不执行清理。
- 模块是封闭原生的：`./os` / `./io` 可加载本地同名文件。

## `path`

```oort
import "std/path"
val base = path.resolve("works")
val file = path.resolve("sample/intro.md", base)
print(path.parent(file))
print(path.is_within(file, base))  # true
```

按宿主系统的路径规则处理字符串。相对路径默认以当前工作目录为基准。

| 函数 | 返回值 |
| --- | --- |
| `parent(name)` | 字面路径的父目录。单个相对文件名的父目录为 `"."` |
| `is_local(name)` | 路径不含根、驱动器和独立的 `..` 分量时返回真。仅检查路径文字 |
| `resolve(name[, base])` | 先按宿主规则将 name 拼到可选的 base 上，再解析绝对路径和已有的符号链接。绝对路径可替代 base。允许末端不存在 |
| `relative(name, base)` | 用 `/` 分隔、从 base 到 name 的相对路径，按文字计算，不解析符号链接。跨驱动器无法计算时产生 `io.other` |
| `is_within(name, root)` | 分别解析两个路径，按路径分量判断前者是否等于后者或位于其下 |

`is_local` 无法检测指向目录外的链接。限制读取范围时，先检查相对文件名，再用 `resolve` 和 `is_within` 核对实际路径。
解析采用宿主的非严格模式，检查和打开文件是两个操作，不能用来隔离恶意程序或抵御并发替换。

参数类型或数量错误产生 `OortTypeError`。空路径和含 NUL 的路径产生 `io.invalid_path`，解析失败产生 `io.other`。
这两种操作错误的 `operation` 为对应的 `path.*` 函数名。

## 标准库模块

- object 可导入以下全部模块，core 仅可导入 [`std/math` 的三个整数函数](#math)。完整预检规则见[模块规范](07-modules.md#混合标准库模块)。
- `import "std/errors"`、`import "std/io"`、`import "std/json"`、`import "std/markdown"`、`import "std/diff"`、`import "std/math"`、`import "std/option"`、`import "std/os"`、`import "std/path"`、`import "std/result"`、`import "std/string"`、
  `from "std/math" import sqrt` 等工作方式与普通模块一致；模块对象只读，重复导入
  返回同一对象。
- 标准库导入必须带 `std/`。裸名 `math` 仍能作为变量名，也可用于导入项目文件。
  详见[模块来源和查找顺序](07-modules.md#路径解析)。
- 只需要单个函数时可以写 `from "std/result" import attempt`，让局部变量继续使用 `result`。

## 错误

- 集合助手的参数错误、不可迭代输入、不可调用回调与不可比较元素都会在调用点
  报 `OortTypeError`（定义域错误为 `OortRuntimeError`）。
- `from "std/math" import nope` 报 `OortImportError`，列出缺失的名字。
