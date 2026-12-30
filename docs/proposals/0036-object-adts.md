# OP 0036: object 的代数数据类型与模式匹配

- **状态**：Accepted（已实现 ADT1，预置 Result 和 Option 模式）
- **作者**：Oort 设计讨论
- **创建日期**：2026-12-30
- **相关提案**：[OP 0022 泛型 ADT](0022-generic-adts.md)、[OP 0023 模式匹配](0023-full-pattern-matching.md)、[OP 0028 跨方言边界](0028-object-core-boundary.md)、[OP 0034 容器契约](0034-container-contracts.md)、[OP 0035 错误模型](0035-object-error-model.md)

## 1. 同一份值，两种方言怎样使用

core 函数返回一个 `Result[Int, String]`。object 可以打印、比较、传回这个值，也可以直接用 `match` 区分成功与失败，取出相应的数据。

**已确定的方向（2026-12-30）**。

1. object 可以声明 `enum`，字段允许省略类型标注，也可显式约束。
2. object 的 `match` 不强制写 `_`。运行时没有任何分支匹配就产生 `MatchFault`。
3. object 直接构造泛型 ADT 必须有完整的显式类型标注。接收、传递和匹配已有值无需重复标注。

下面的 `check` 来自一个返回上述类型的 core 模块。当前 object 只开放[预置模式](../spec/08-stdlib.md#result)。本地枚举、直接构造和用户枚举的限定模式仍是设计目标，详见[支持矩阵](../spec/06-conformance.md)。

```oort
#lang oort-object
import "std/result"
from "./numbers" import check

val r = check(-1)
match r {
    result.Ok(n) => print(n)
    result.Err(reason) => print(reason)
}
```

这里 `check` 已经构造好结果，`result.Ok(n)` 是读取模式。换成 `val r = result.Ok(7)` 就是在创建新值，规划在 ADT4 支持，届时必须补上类型标注。两种写法的差异见第 3 节。

## 2. 声明和使用本地枚举

一份稿件的编号可能还没确定，也可能已经分配，或者沿用旧编号并保留改号理由。用枚举描述这一项选择，每种情况只带自己需要的数据。

```oort
#lang oort-object

enum 编号状态 {
    待定
    已编号(编号: String)
    改号(旧号: String, 新号: String, 理由)
}

def 显示编号(状态) {
    match 状态 {
        待定 => "待定"
        已编号(n) => n
        改号(_, n, _) => n
    }
}

val 当前 = 改号("A01", "A02", "重号")
print(显示编号(当前))
```

建议沿用 core 的模块顶层声明、按位置传参和解包规则。无字段的 `待定` 自身就是值。非泛型的 `改号` 不需要给 `当前` 再标类型。构造器参数从左到右求值一次，按字段检查已标注的类型，未标注的字段接收普通 object 值。`已编号(42)` 在构造处报告字段类型错误，归入 `Fault`，不会产生半个枚举值。

分支和字段绑定不能改写。未标注字段可以引用可变对象，绑定不可替换不意味着对象被冻结。枚举不自动成为可作字典键的类型，也不为各字段生成可覆盖的普通属性。本稿不扩大 core 的可比较类型或键类型范围。

## 3. 创建泛型值时必须写出完整类型

```oort
#lang oort-object
import "std/result"
import "std/option"

val a: result.Result[Int, String] = result.Ok(7)
val b: result.Result[Int, Int] = result.Ok(7)
val c: option.Option[Int] = option.None
val d: option.Option[String] = option.Some("已编号")
val copy = a
```

`a` 和 `b` 都打印为 `Ok(7)`，但未来可能携带的错误类型不同。`copy` 直接保留 `a` 的身份。即使 `Some("已编号")` 已经给出唯一的载荷，object 直接构造时仍执行同一条标注规则。

| object 写法 | 处理 |
| --- | --- |
| `val r = result.Ok(7)` 或 `val r = result.Err("bad")` | 拒绝。提示在绑定处写出完整的成功类型和错误类型 |
| `val x = option.None` 或 `val x = option.Some(7)` | 拒绝。零参数和有参数的分支都需要标注 |
| `val r: result.Result[Int] = result.Ok(7)` | 拒绝。缺少类型实参 |
| `val r: result.Result[Int, String] = result.Err(7)` | 类型已确定，构造时检查失败，定位到错误载荷 |
| `consume(result.Ok(7))` | 拒绝。先用带标注的绑定构造，不能借被调方签名补齐类型 |
| `val r = check(7)` 或 `match r { result.Ok(n) => n }` | 允许。接收或读取已有值，没有新建泛型实例 |

首个构造原型先识别带完整标注的 `val`、`var` 初始化式。标注必须指向该构造器所属声明，实参数量正确，所有类型都可解析。可静态确定的缺标注、错误声明或类型参数个数错误在执行前报告。动态载荷不符合契约时在构造处报告 `Fault`。尚未支持的位置显式拒绝，不允许把未定型的构造器存成普通函数来绕过检查。

同一规则适用于预置类型和用户声明的泛型枚举。编译器不从载荷推断类型实参，也不补 `Any`。值创建时就有完整身份，第一次传回 core 时不会再改变。core 原有的[泛型构造推断](../spec/11-core-probe.md#内建-option--result)保持不变。

标准库工厂由生产者保证返回类型。例如 [OP 0035 的保护调用](0035-object-error-model.md#21-保护一次调用) 在库内构造结果，调用处是接收已有值。库必须提供确定的返回约定，不能给用户代码留下无标注构造的后门。

## 4. 如何决定走哪个分支

### 4.1 先认声明，再看分支

```oort
match step {
    left.Draw(n) => print("左", n)
    right.Draw(n) => print("右", n)
    left.Stop => print("左侧结束")
    _ => print("其他")
}
```

假设两个模块都声明 `enum Step { Draw(n: Int), Stop }`。匹配时先确认是哪个模块的哪份枚举声明，再比较该声明里的构造器，最后依次匹配字段。分支编号、同名字符串、字典的 `tag` 和对象属性都不能代替声明身份。模式解析不调用构造器、扩展方法、接收者成员或 `on_missing`。

`result.Ok(n)` 可以匹配第 3 节的 `a` 和 `b`。模式只要求同一声明的同一分支。匹配不会擦除泛型实参，也不改变相等比较或边界检查。把 `b` 交给要求 `Result[Int, String]` 的函数仍然失败。

按 [OP 0037](0037-stdlib-namespace.md)，ADT1 用 `std/result` 和 `std/option` 提供预置模式。`import "std/result"` 后的 `result.Ok` 与 `from "std/result" import Ok` 引入的 `Ok` 指向同一预置分支。首批开放模式时不必同时开放构造。跨模块只解析对外可见的声明，检查限定名与字段数。拼错 `left.Stpo` 应报名称错误，不能退化成变量绑定。

本地零参数构造器按词法声明解析。`_` 不绑定，字段内的普通名字绑定到当前分支。ADT1 拒绝无法解析的顶层裸名字，避免把拼错的 `待定` 当成匹配所有值的变量。是否需要显式的整值绑定语法留待评审。

### 4.2 执行顺序与失败

1. 被匹配表达式只求值一次。按书写顺序检查分支，结构不符就继续。每个分支有独立作用域，失败分支的临时绑定不能泄漏。
2. 分支体抛出的异常按原类别传播。守卫留给 ADT2，届时只在结构匹配后计算守卫。守卫为 `false` 时继续下一分支，非布尔值报类型错误，抛错时直接传播。
3. 第一个成功分支的表达式给出整个 `match` 的值。没有分支成功时在 `match` 处报告 `MatchFault`，保留实际类型和可用的分支信息。产生诊断无需调用用户的显示方法。
4. `MatchFault` 遵守 [OP 0035 的显式捕获规则](0035-object-error-model.md#11-出错以后程序从哪里继续)。只有显式指定 `MatchFault` 或 `Fault` 才能接住。`attempt`、普通 `catch Exception` 均让它继续传播。在显式捕获尚未实现时给出未处理诊断。

例如把整数传给本稿开头只匹配 `Ok` 和 `Err` 的代码，或者给单分支 `Ok` 模式传入 `Err`，都会触发 `MatchFault`。需要接纳其他输入时显式写 `_`。core 保留原有的静态穷尽性检查。即使 object 的静态信息有助于发现遗漏，也不据此强制每个动态匹配都写兜底。

## 5. 跨方言和可变载荷

现有边界按声明来源、类型名和具体类型实参守卫，传递容器时复制。用两个 core 模块分别生成 `Draw(3)`，在 `4b5d1f2` 的 eval、VM 与 Python、Rust core 后端四种组合中，同一声明的两个值相等，跨声明不等。调用另一模块的消费函数会被拒绝。直接读取 `left.Draw` 仍报属性错误。这是实施前的基线。

考虑 core 返回的 `Ok(xs)`，其中 `xs` 是 `List[Int]`。若解包后交出内部列表，object 就能写入字符串，再交回一个外层类型仍然正确的值。

- **当前复制边界**。ADT1 每次解包 core 预置值时递归复制可变载荷。修改副本后，再解包或将原值传回 core 仍能读到原内容。遇到无法复制的载荷报告类型错误。object 的 `attempt` 包装本地对象时保留原引用。
- **共享运行时的目标**。依据 [OP 0034](0034-container-contracts.md) 延续创建时约束或受检视图，保持同一对象的别名关系。已有[载荷实验](../design/23-dialect-interop.md#42-装进枚举后还能改坏列表吗)只覆盖有限的字段结构。通用实现还要能按声明代换字段类型、检查嵌套载荷并在解包期间保护临时根。
- **传回 core**。原样往返继续遵循 [OP 0028](0028-object-core-boundary.md)。object 新构造的值只有在声明可共享、实参完整且载荷可守卫时才能进入 core。本地同名枚举不能冒充导入类型。

## 6. 替代方案与兼容性

[Racket 的结构体](https://docs.racket-lang.org/guide/define-struct.html)提供构造器、谓词和访问器。专用查询函数可以先验证读取，但每个枚举都要维护一组接口。[Gleam 与 Erlang](https://gleam.run/documentation/externals/) 可以通过带标签元组交换结果。Oort 已经按声明区分模块，若只按标签匹配会混淆两个 `Draw`。保留统一的 `match` 能让同一段解包逻辑用于预置和用户定义的枚举。

另一种做法是先创建类型实参未知的 `Ok(7)`，等传入 core 时再决定类型。这会让同一值先后传给两个不同签名时产生歧义。显式标注把决定留在创建处，代价是 object 直接构造泛型值时多写一次类型。

沿用既有 `enum`、`match` 和类型标注，不新增关键字。前端需支持省略字段类型和模块限定模式，按方言检查适用范围。闭包捕获分支绑定时沿用局部变量规则。宏展开后的代码执行相同检查。反射构造、自动属性、穷尽性算法改写及 core 回调 object 均不在本稿范围内。

## 7. 实现与验收顺序

| 阶段 | 交付范围 | 必须覆盖的反例 |
| --- | --- | --- |
| ADT1（已实现，承接 F2） | 读取预置 `Result`、`Option`，支持限定构造器、按位置解包、嵌套、`_` 和 `MatchFault` | `Ok(Err(e))`、`None`、普通对象伪造、类型实参不同、未命中及异常传播 |
| ADT2 | 跨模块用户枚举模式、守卫和受保护的载荷读取 | 两个 `Draw`、限定名拼错、守卫失败与抛错、嵌套列表污染和原值往返 |
| ADT3 | object 本地枚举、非泛型构造、可选字段标注 | 零参数拼错、混合标注、参数个数、字段类型、闭包捕获和同名遮蔽 |
| ADT4 | 有完整标注的泛型构造、公开的 core 构造器和受检传回 | `Some` 仍需标注、`None` 缺类型、`Err` 载荷错误、另一分支类型不符、跨模块伪造 |

每阶段核对 eval 与 VM，跨方言用例再分别运行 Python、Rust core 后端。独立断言返回值、诊断位置、分支求值次数和副作用。实现时同步规范与支持矩阵，未开放的形式继续显式拒绝。ADT1 足以继续 OP 0035 的异常语法工作，后面三项无需阻塞它。

待原型确定的细节包括函数返回标注和嵌套初始化能否直接提供构造类型，以及导出模式与导出构造权限如何分别表达。
