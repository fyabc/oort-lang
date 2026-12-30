# 语句

语句由换行或 `;` 分隔。下列形式均为语句：

```text
variableDecl
assignStmt
ifStmt
forStmt
whileStmt
expression              # 表达式语句
return / break / continue / throw [expression]
import ...              # 仅模块顶层，见 07-modules.md
@[ ... ]                # 限 DSL 声明，见 04-functions.md
```

赋值不是表达式，不能出现在要求值的位置。

## 变量声明

```oort
var x = 1               # 可变
val y = 2               # 只读
var a, b = 1, 2         # 多目标
var p, q = [3, 4]       # 从列表解包
val z: Int = 3          # 类型标注：oort-object 忽略，oort-core 检查
```

- 普通变量声明必须初始化；`oort-core` 类体中的槽声明可以省略初始化器，
  由构造函数确定赋值。
- 同一作用域内不允许重复声明同名变量（全局作用域除外）。
- 局部变量不能在自己的初始化表达式中被读取。
- 多目标声明要求右侧是长度相同的元组或列表。
- `val` 绑定不可重新赋值，但对象内容（如列表元素）不受限制。
- 类型标注在 `oort-object` 中只作为文档；在 `oort-core` 薄探针中会检查，
  且只支持单目标与 `Int`/`Float`/`Bool`/`String`/集合/枚举变量标注（`Unit` 仅用于函数返回）。
  详见 [11-core-probe.md](11-core-probe.md)。

## 赋值

```oort
x = 1
a, b = b, a
obj.field = 3
items[0] = 9
x += 1                  # 增强赋值
```

支持的增强运算符：`+= -= *= /= //= %= **= <<= >>= &= ^= |=`。

- 元组解包要求右侧为长度相同的元组/列表。
- 增强赋值先读取左侧当前值，再计算并写回；不能用于元组目标。
- 属性赋值要求目标对象不是内建原生对象（如 `Int`、`List` 等）。

## 条件

```oort
if cond { ... }
if cond: expression
if cond { ... } else { ... }
if cond: a else b
if cond { ... } elif cond2 { ... } else: expression
```

- 条件不需要括号。
- 分支体可以是 `{ ... }` 或 `: expression`（单表达式，需与冒号同一行）。
- `else` 接受 `{ ... }`、`: expression` 或 `expression`。
- `elif` 可以换行书写。
- 整条 `if` 是表达式，值为被选中分支的值；无匹配且无 `else` 时为 `null`。

## 循环

### while

```oort
while cond {
    ...
}
```

### for

```oort
for i in iterable: print(i)
for i in iterable { ... }
for k, v in pairs { ... }
```

- `for` 支持 List、Tuple、Set、Dict（迭代键）、String（迭代字符）以及实现了
  迭代协议的值：`__iter__()` 返回一个调用后给出 `(value, valid)` 的迭代器。
  详见 [09-iterators.md](09-iterators.md)。
- `for` 流式拉取；`valid=false` 结束，`valid=true` 的 `null` 是合法元素。
- 内置容器在循环开始时快照；用户迭代器的状态由 `__iter__` 决定。
- 每次迭代创建新的变量绑定；闭包捕获的是当次迭代的值。
- 支持解包，要求元素是长度与目标数一致的元组/列表。
- `break` / `continue` 可用于 `for` 与 `while`；在其他位置使用会报错。

## 跳转

```oort
return              # 返回值 null
return expr
break               # 循环表达式返回 null
break expr          # 循环表达式返回 expr
continue
```

- `return` 只能出现在函数/方法中；`__init__` 中禁止返回值。
- `break` / `continue` 只能出现在循环中；函数边界会切断与外层循环的关系：
  循环内定义的函数里写 `break` / `continue` 会报错。
- `break expr` 使 `while` / `for` 表达式返回 `expr`；无 `break` 或裸 `break`
  时循环表达式的值为 `null`。

## 抛出错误

`oort-object` 支持 `throw 表达式`。例如，读取必需的清单失败时，可用原错误说明出版失败的原因。

```oort
import "std/io"
import "std/errors"
from "std/result" import attempt, Ok, Err

match attempt do { io.read_file("manifest.txt") } {
    Ok(text) => print(len(text))
    Err(e) => throw errors.application("无法出版", e)
}
```

- 操作数只求值一次。求值本身失败时，直接传播该失败。若求值期间已返回或跳出当前路径，就不再抛出。`throw` 没有正常返回值，
  可以放在 `match` 分支中。若要换行写操作数，在 `throw` 同一行打开括号。
- 只接受运行时产生的操作错误、[应用异常或 Fault](08-stdlib.md#errors)。
  字符串、普通枚举、外观相同的对象等都会在 `throw` 处产生类型错误。
- [`attempt`](08-stdlib.md#result) 只接住操作错误。执行 `throw e` 抛出操作错误时，
  外层 `attempt` 得到 `Err(e)`，其中仍是原对象。抛出应用异常或 Fault 会穿过 `attempt`，
  即使其原因是操作错误。正常返回错误值仍得到 `Ok`。
- 未捕获的应用异常在抛出点报告，另注构造位置和原因链。操作错误和 Fault 保留原始失败位置，
  另注本次抛出点。多次抛出同一个值时，各次调用路径彼此独立，不会修改 `cause` 或 `contexts`。

在 `catch` 的处理块中，可以用单独的 `throw` 继续传播正在处理的错误。它保留错误对象、原始位置、
调用路径、上下文和原因链，不为这行 `throw` 添加新的抛出位置。`throw e` 则用给定值发起一次新的传播。

无参数形式只在同一源码函数的处理块内有效。嵌套处理器结束后恢复外层错误。处理器中定义的函数或
lambda 不能借用外层的单独 `throw`，但可保存错误值并用 `throw e` 抛出。单独一行的 `throw` 到行末结束。

## 按类别捕获错误

`oort-object` 可以在 `try` 后面写一个或多个 `catch`。每个块都用花括号。正常完成时取保护块的末值，
发生错误时取选中处理器的末值。空块的值为 `null`。正常返回的 `Err` 和错误值原样返回。

```oort
import "std/io"

def read_optional(path) {
    try {
        io.read_file(path)
    } catch (e: OperationError) if e.code == "io.not_found" {
        ""
    } catch (e: OperationError) {
        print("读取失败", e.code)
        throw
    }
}
```

文件缺失时，上例返回空字符串。权限不足或解码失败时，第二个处理器记录错误码，再用 `throw` 原样向外传播。
若传入整数，参数类型错误属于 Fault，会直接越过此处理器。

| 类别 | 能接住的错误 |
| --- | --- |
| `OperationError` | 文件接口产生的操作失败，包括显式传播的操作错误 |
| `ApplicationError` | [`errors.application`](08-stdlib.md#errors) 构造并抛出的应用异常，有无枚举载荷均可 |
| `Exception` | 上述两类，按最外层错误判断，不检查 `cause` |
| `Fault` | 运行时确认的程序错误，例如除零、下标越界、模式未命中、进入 core 前的传参契约错误 |

- 类别名由语言识别，无需导入，同名变量不影响匹配。`catch (e: Fault)` 把完整的只读错误值绑定到
  本分支的局部名字 `e`，守卫和处理块共享它，不能给它重新赋值。`catch (_: Fault)` 不创建绑定。
- 类别匹配后才求值可选的 `if` 守卫，每个候选分支最多求值一次。只有 `true` 进入处理块，`false`
  继续检查下一分支。所有守卫均为假时，原错误继续向外传播。各候选分支拿到同一个错误对象。
- 守卫严格要求 `Bool`。返回 `1`、`null` 等其他值会在守卫位置产生新的类型错误（Fault）。
  守卫求值失败也直接由外层处理，同组后续分支不会接手。原错误不会自动成为新错误的 `cause`。
- 守卫不能直接使用无参数 `throw`，也不能用 `return`、`break` 或 `continue` 跳出守卫。
  在守卫内部新建的函数、循环和嵌套处理器可以使用各自的返回、跳转和重抛。
- 先看最内层仍在执行的保护块，再按书写顺序选第一个匹配的处理器。没有匹配时原错误继续向外传播。
  处理器自身失败也向外传播，不再尝试同组的其他处理器。已发生的副作用保留。
- 保护块和处理器各有局部作用域。`return`、`break`、`continue` 仍指向原函数或循环。
  跳转前先计算返回值或循环结果，求值失败时仍可由当前位置的处理器接住。
  闭包只在实际调用时受当时的保护区约束。
- 前端拒绝省略类别、未知类别及已被前面无守卫分支完全覆盖的类别。例如在无守卫的 `Exception` 后面
  不能再写 `OperationError`，仍可写 `Fault`。
- 导入失败、损坏的字节码、宿主故障、进程退出及 core 内部失败均不交给 object 处理器。
  `oort-core` 暂不支持 `try/catch` 和 `throw`。

## 语句列表与块

```oort
{
    stmt
    stmt
}
```

块引入新的词法作用域。类体与函数体也是语句列表，但作用域规则不同，
见 [函数](04-functions.md) 与 [类](05-classes.md)。
