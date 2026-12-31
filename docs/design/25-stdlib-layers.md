# 标准库的实现分层与静态试验

**状态（2026-12-31）**　设计评审材料。静态函数已用普通文件验证。
[OP 0041](../proposals/0041-source-stdlib.md) 已采纳，正在验证源码交付机制。[现行标准库](../spec/08-stdlib.md)的支持范围不变。

## 同一段算法要写几次

假设两份报表都要把 `1 / 64` 写成保留三位小数的百分数。
精确值是 1.5625%，中点取偶数应得 1.562%。改为 `3 / 64` 时又必须向上取到 4.688%。
报表可以把精确舍入提取为一个普通函数，自己决定小数位、百分号和分母为零时显示什么。
这个函数适合测试两种方言能否共享一份实现。是否值得随工具链发布，还要看应用以外的需求。

本文把用 Oort 编写可复用的标准库实现称为**标准库自举**。编译器、执行器和操作系统接口各自可以采用不同的实现语言。
`oort-core` 规定静态检查，Rust typed VM 负责解释类型化字节码。用前者写函数、用后者执行，仍要付出字节码执行成本。

## 现有实现与候选分工

在 `d8b8fc0`，`runtime/stdlib/__init__.py` 的 11 项都只向 object 开放。宿主工厂由 Python 注册。
`std/option` 只有模式，`std/result` 同时提供函数和模式。core 的 `Option` 和 `Result` 来自预置声明。
另有五个全局集合助手。详见[宿主边界](../implementation/05-stdlib.md)。
[OP 0012](../proposals/0012-standard-library.md#替代方案) 提到的分发、方言和启动编译问题仍需解决。

按调用需要的能力划分职责。一次调用可以直接使用宿主原语，无需经过表中的每一层。

| 需要的能力 | 候选实现 | 判断依据和限制 |
| --- | --- | --- |
| 了解稿件、配置或业务规则 | 应用库，方言由应用选择 | 同一种格式只有一个消费者时，先在应用中验证变化范围 |
| 任意对象、动态协议、用户回调 | object 库与动态 VM | 迭代顺序、回调副作用、属性派发和错误位置须保持可观察行为 |
| 只依赖值与明确签名的算法 | core 源码库 | 首选无状态整数算法。容器、回调和跨模块泛型分别检查边界能力 |
| 文件、进程、真实路径、系统错误、基础值操作 | 宿主原语，先沿用 Python，再验证 Rust | 由运行实例提供能力。纯路径计算与读取文件系统分开 |
| 成熟外部解析器或经验证的高成本运算 | 外部库适配或可替换的原生实现 | 检查依赖版本、失败行为和接口等价性。单独评估维护成本 |

## 其他实现给出的相反例子

- [Python PEP 399](https://peps.python.org/pep-0399/) 要求对应的纯 Python 实现和 C 加速器接受共同测试。
  两种实现共享测试时，仍需独立预期来防止共同错误。
- Go 的 [strings.Count](https://go.dev/src/strings/strings.go) 在特定输入上使用字节计数函数，
  [AMD64 实现](https://go.dev/src/internal/bytealg/count_amd64.s) 使用汇编。可以只替换一个原语，保留公开算法与调用约定。
- [.NET 5 的排序迁移](https://devblogs.microsoft.com/dotnet/performance-improvements-in-net-5/) 把一部分原生代码移到 C#，降低了小数组的调用开销，也便于不同运行时共享实现。
  JIT、数组表示和运行时边界都与 Oort 有别，不能照搬加速比。
- [V8 的数组排序](https://v8.dev/blog/array-sort) 从 JavaScript 迁往 Torque，同时探索算法与专用执行路径。
  Torque 能控制底层表示。Oort 目前没有理由因此开放普通 core 函数访问 VM 内部布局。

这几种做法支持同一条选择原则。先确定要共享的语义，再决定在哪一边执行循环、访问对象和调用用户函数。
某种语言能表达一个算法，并不足以判断其执行速度。

## 精确舍入值得新建整数模块吗

**目前保留为普通库函数和测试样例，暂不新建 `std/integer`。** 这里有三个可以独立决定的问题。
商是否必须精确计算？中点向哪边取？分母为零时调用方希望收到什么？其他语言给出了不同的组合。

| 语言 | 最接近的标准接口 | 对 Oort 的启发 |
| --- | --- | --- |
| Julia | [`div(n, d, RoundNearest)`](https://docs.julialang.org/en/v1/base/math/#Base.div) 避免中间舍入。[`RoundNearest`](https://docs.julialang.org/en/v1/base/math/#Base.Rounding.RoundNearest) 遇中点取偶 | 两个整数直接求舍入商有先例。舍入方向可以作为通用除法的参数 |
| Python | [`round(Fraction(n, d))`](https://docs.python.org/3/library/fractions.html) 以有理数计算，中点取偶。构造时分母为零抛出 `ZeroDivisionError` | 先表达精确值，再复用取整操作。单个报表用例不足以说明 Oort 需要有理数类型 |
| Java | [`BigDecimal.divide`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/BigDecimal.html) 可选小数位数和 [`HALF_EVEN`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/RoundingMode.html#HALF_EVEN)，除零抛出 `ArithmeticException` | 保留几位和舍入方向可以独立选择。将来若有十进制需求，应一起讨论 |
| Elixir | [`Integer.floor_div/2`](https://hexdocs.pm/elixir/Integer.html#floor_div/2) 向下取整，除零报错。同一模块也有 [`gcd/2`](https://hexdocs.pm/elixir/Integer.html#gcd/2) | 整数模块有先例。Oort 已有向下整除 `//`，重复包装的收益很小 |
| Rust | [`i64::checked_div`](https://doc.rust-lang.org/std/primitive.i64.html#method.checked_div) 对除零和有符号溢出返回 `None`，有效商向零截断 | 可失败的除法由名称标明。Oort 的任意精度整数没有相同的定宽溢出条件 |

计算精度确有必要。用下面的整数在 CPython 3.12 对照，先转浮点会让结果小 2。

```python
from fractions import Fraction

n, d = 18446744073709551619, 2
assert round(Fraction(n, d)) == 9223372036854775810
assert round(n / d) == 9223372036854775808
```

但精度要求无法决定另外两项。财务、统计和排版可能选择不同的中点规则。
Oort 的[普通除零属于程序错误](../spec/03-statements.md)，试验函数返回 `None` 是为验证跨方言 `Option` 传递选取的约定。
将这个组合定为公开 API 之前，需要说明它何时优于已有算术、普通函数或可选择舍入方式的除法。

### 哪些能力值得纳入标准库

从舍入例子可以归纳出三个问题。更多语言的收录政策见 [Design 27](27-stdlib-scope.md)，完整的评审建议见 [OP 0042](../proposals/0042-stdlib-scope.md)。

1. **找出独立需求**。列出具体调用方、现有写法和经常发生的错误。多个作品共用同一排版函数，仍是同一需求。
   对无需应用举例就有明确数学定义和广泛先例的基础运算，可直接论证其通用性。
2. **检查已有位置**。先比较运算符、现有模块、普通文件库和第三方库。新增公开路径要说明一组相关操作为何需要共同的导入边界。
3. **单独评审契约**。对照其他语言，规定符号、精度、边界值、失败方式和返回类型。记录能否跨方言一致实现、如何独立验证及长期维护成本。

例如最大公约数在 [Python `math`](https://docs.python.org/3/library/math.html#math.gcd)、
[Java `BigInteger`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/BigInteger.html) 和
[Julia `Base`](https://docs.julialang.org/en/v1/base/math/#Base.gcd) 中都有先例。它的数学定义比选择舍入策略更稳定，
但这些先例没有给出唯一的模块组织方式。[Design 29](29-mixed-stdlib.md)进一步评估现有 `std/math` 的方言限制与混合实现方案，首批导出已按 [OP 0044](../proposals/0044-mixed-stdlib.md) 采纳，尚未交付。

## 哪些模块值得先试

| 模块或能力 | 可先尝试 | 暂时保留 | 重新评估的条件 |
| --- | --- | --- | --- |
| 数值、`std/math` | 用普通文件试验精确整数舍入 | 浮点数学函数与域错误由宿主处理 | 独立用例支持公开契约，现有模块的方言限制可以妥善处理 |
| `std/string`、`std/path` | 纯文本规则、字面路径判断 | Unicode 操作、批量搜索与复制、真实路径解析 | 码点索引、路径风格、越界和跨盘行为都有固定预期 |
| `std/io`、`std/os` | 上层编排 | 读写、进程参数、退出及系统错误 | Rust 宿主能复现权限、输出、资源和故障行为 |
| `std/json`、`std/diff` | 独立的解析或比较算法试验 | 现有实现继续服务应用 | 异质值、递归数据、重复键、深度、行尾和输出次序可核对 |
| `std/markdown` | 保持标记与展示策略分开 | 沿用解析器适配 | 语料覆盖、兼容和维护成本足以支持迁移 |
| `std/option`、`std/result`、`std/errors` | 有明确签名的值变换 | 类型身份、异常捕获、传播与位置由语言和运行时保证 | 高阶签名、错误边界和回调契约明确 |
| 集合助手 | 先在同一方言内验证算法 | 动态迭代与回调按现行协议执行 | 能保持调用次数、异常顺序和可见修改，避免无意复制整个容器 |

## 静态函数试验

在两个普通文件中验证 [OP 0041 的试验样例](../proposals/0041-source-stdlib.md#仅供验证的样例)。函数名只在试验中使用。
分母先归一为正数，用向下整除得到下界。比较两倍余数与分母，恰好相等时按下界奇偶决定。
这一做法也适用于负数，且没有先转浮点的精度损失。

`ratio.ort`

```oort
#lang oort-core
def round_div_even(n: Int, d: Int) -> Option[Int] {
    if d == 0 { return None }
    val a = if d < 0 { -n } else { n }
    val b = if d < 0 { -d } else { d }
    val q = a // b
    val r = (a % b) * 2
    if r > b or (r == b and q % 2 != 0) { return Some(q + 1) }
    Some(q)
}
```

`test.ort`

```oort
#lang oort-object
from "./ratio" import round_div_even
from "std/option" import Some, None

def show(n, d) {
    match round_div_even(n, d) {
        Some(x) => print(x),
        None => print("undefined")
    }
}

show(5, 2)
show(7, 2)
show(-5, 2)
show(7, -2)
show(-7, -2)
show(1, 0)
show(18446744073709551619, 2)
```

静态调用版本使用同一个 `ratio.ort`。将 `test.ort` 首行改成 `#lang oort-core`，移除 `std/option` 导入，
并将 `show` 的声明改成 `def show(n: Int, d: Int) -> Unit`。保留函数体和调用顺序。

### 复现与结果

在仓库根目录的临时目录 `probe/` 放置这两个文件。先运行动态调用版本，再按上文改为静态调用版本。
要明确区分两条跨方言路径，按[类型化后端说明](../implementation/10-typed-backend.md#b3-进程内-rust-边界)构建扩展并设置模块搜索目录。
分别设置 `OORT_CORE_VM=python` 和 `OORT_CORE_VM=rust`，各执行下面两条命令。

```sh
uv run --frozen python -m oort_lang -t eval probe/test.ort
uv run --frozen python -m oort_lang -t vm probe/test.ort
```

换成静态调用版本后执行以下命令。`OORT_CORE_VM` 不控制这些入口。

```sh
uv run --frozen python -m oort_lang -t tvm probe/test.ort
cargo build --locked --manifest-path rust/Cargo.toml --release --bin oort-vm
uv run --frozen python scripts/compile_obc.py probe/test.ort --bundle -o probe/test.obc
rust/target/release/oort-vm probe/test.obc
```

2026-12-31 在 Windows x86-64、CPython 3.12、`d8b8fc0` 及本地已构建的 PyO3 扩展上复查。
四种动态调用组合与两种静态调用组合的标准输出均逐行得到以下结果。Rust CLI 另在诊断流报告最终值 `null`。

```text
2
4
-2
-4
4
undefined
9223372036854775810
```

动态调用方均在 Python 进程中执行，Rust 扩展只承担被调用的 typed 函数。
本试验没有使用 Rust 动态 VM，也没有验证 `std/` 资源解析、安装包、跨方言共享容器或性能。

### S1a 普通文件回归

`tests/integration/test_source_library.py` 把 `tests/assets/ratio.ort` 复制到临时工程，两个方言都从 `"./ratio"` 导入。
在 Windows x86-64、CPython 3.12 和 `8118949` 的运行时上，按上节构建 CLI 和扩展后运行下列命令。

```sh
uv run --frozen python -m pytest -q tests/integration/test_source_library.py
```

- 六条执行路径分别核对 16 组手写结果和 48 组精确分数参照。后者用 Python `round(Fraction(n, d))`，
  分母取正负 10 和正负 2 的 127 次方，分别测试正负半整数及分子相差 1 的两侧。两端同时算错也不能通过。
- 每个 object 入口都强制选择 Python 和 Rust typed 后端。强制 Rust 时还禁用 Python typed VM 模块。
  两个静态入口分别用 Python tvm 和 Rust CLI 执行链接产物。缺少相应 Rust 构建时会跳过，不能算作验证通过。
- 少传、多传和两个位置分别误传 Bool 或 Float，静态入口在执行前拒绝，动态入口在调用处拒绝并保留此前输出。
  另测两个方言都拒绝未登记的 `std/integer`。这份测试不会给常规安装增加模块。
- 将 64 个调用直接写在同一入口会触发 typed HIR 每函数 256 个寄存器的限制。
  固定语料按每函数 16 个调用组织，保持输入和输出顺序。此次没有改变编译器。

## 同名文件与标准库怎样共存

下文用未登记的 `std/integer` 模拟路径冲突。设项目有一个 `std/integer.ort`。用户写 `import "./std/integer" as file` 时需要本地文件，
写 `import "std/integer" as lib` 时希望得到工具链的库。即使查找完全正确，两个模块仍可能在链接时发生冲突。

[OP 0037](../proposals/0037-stdlib-namespace.md) 已经规定按导入字符串区分来源。
但 `hir/typed_link.py` 的 `_module_id` 会去掉文件扩展名，文件也得到 `std/integer`。
此外，`bytecode/typed_artifact.py` 的 `link_typed_artifacts` 仍在整程序范围内检查普通函数重名。
调用方写两个不同的别名无法改变这张表。

### S0 链接试验

用当前前端编译两个项目文件和一个入口。第一个库返回 11，第二个返回 22，入口按顺序打印两个结果。
检查后仅替换第二个库及其导入边的模块 ID，模拟加载器传给链接器的输入。保留两个原始文件和函数体。
`std//integer` 只用于试验双斜线能否作为内部标记。它不是合法导入路径，也不能交给文件系统做路径规范化。

| 文件 ID | 模拟的库 ID | 两个函数的名字 | 观察结果 |
| --- | --- | --- | --- |
| `std/integer` | `std/integer` | `local` 和 `round_div_even` | 生成模块产物时拒绝重复 ID |
| `std/integer` | `std//integer` | 都叫 `round_div_even` | 模块可区分，链接时拒绝函数重名 |
| `std/integer` | `std//integer` | `local` 和 `round_div_even` | Python 读回 bundle、Rust 运行 bundle、Rust 直接链接模块均输出 `11 22` |

复现命令如下。运行环境同上，基线 `a1e88e7`。测试中的无参函数只用来区分调用来源。

```sh
cargo build --manifest-path rust/Cargo.toml --locked --release --bin oort-vm
uv run --frozen python -m pytest -v tests/unit/backend/test_source_stdlib_identity.py
```

结果说明现有产物能保留这两个字符串，尚未证明同名函数可调用、标准库可加载或旧链接器可以安全处理新符号。
建议在编译器中保留来源类别和规范名称，在产物边界统一编码。在类型检查阶段记录调用实际绑定的模块，
链接时对照该模块的导出表定位函数，保持诊断中的公开名称。若调用目标在降低后只剩裸名，就要在丢失信息之前补齐，
不能由链接器猜测。首版先用无歧义的内部函数名验证，若旧格式无法表达绑定关系，再评审格式升版。

### S0 交付取舍

- **源码**。试验只用带完整签名的 core 整数函数。正式模块通过单独评审后，把源码作为工具链内资源，按登记项读取，诊断显示公开路径。
  用普通文件试验可验证算法，无法验证安装、查找和身份。只发预编译产物则必须先解决目标格式和版本对应关系。
- **缓存**。现有 `TypedArtifactCache.key` 从文件读取字节，对无文件路径的单元不作磁盘缓存。
  首版资源读取一次，按当前编译会话复用，不借用临时文件名做持久键。库正文改变时重建库并重新链接。
  依赖方能否复用未链接产物取决于签名与实现依赖，不能只看旧 bundle 的接口摘要。
- **执行**。typed bundle 携带已链接函数。动态源码运行由加载器先确认库依赖，再进入用户代码。
  单独的动态 `kind=0` 只有导入说明，不能据此承诺脱离工具链执行。暂不把它作为源码库的独立分发格式。

### S1b 来源解析与函数绑定

这次让编译器从真实导入语句识别两种来源。测试把 `tests/assets/ratio.ort` 登记为 `std/integer`，
另一组用两个互相调用的函数验证重名。普通安装没有这一登记项。

- `resolve_module` 先检查标准库名和导入方言。宿主项继续用工厂初始化。源码项通过 `importlib.resources` 读包内资源，
  以公开路径作为源码名。检查定义方言和顶层形式后才注入 core 预置声明，并按检查器实际导出的函数名和类型核对登记表。
  缺失资源、错误方言、无效源码、意外导出或签名不符均失败，不查同名本地文件。
- 同一次编译按公开名复用已检查的单元。静态检查、擦除执行、typed 链接和 object 跨方言调用使用相同的来源。
  源码单元没有文件路径，跳过以文件为键的 AST 和 typed 磁盘缓存。两个依赖分别导入时只读一次资源。
- 在 typed 图中，文件沿用规范路径，源码库保留独立的登记项。写入产物时，`std/integer.ort` 的文件 ID 是 `std/integer`，
  库 ID 是 `std//integer`。后者利用规范相对路径不会出现空段的性质。仅用于内部标识，不能当成文件路径或合法导入名。
- 库作为依赖时，`value` 的运行时符号为 `<stdlib:std/integer:value>`。导出表保留 `value`。
  检查后的本模块全局引用、命名空间引用和按名导入都指向同一符号，局部变量不改名。作为 object 边界的独立根模块时，
  库没有依赖，直接用原名向宿主导出函数。普通文件之间的同名函数冲突规则不变。

复现时先按 S0 构建 Rust CLI，再运行以下测试。

```sh
uv run --frozen python -m pytest -q tests/integration/test_source_registry.py
```

同名文件和库各自定义 `helper` 和 `value`，后者调用本模块的 `helper`。按文件、库、文件别名、库别名顺序调用，
两种导入顺序均输出 `11 22 11 22`。Python 读回 bundle、Rust 运行 bundle 和 Rust 直接链接模块的结果一致。
这组试验沿用现有产物结构，旧版工具链能否正确处理或拒绝这些符号仍待验证。

### S1c 检查与交付

在 [S1a 的六条路径](#s1a-普通文件回归)上，把普通文件换成测试登记的包资源，复用同一批独立预期和错误用例。
object 测试在调用时核对实际绑定的 Python typed VM 或 Rust 导出函数。库内除零时，主诊断显示 `std/integer` 的行列，
调用跟踪给出用户文件中的调用位置。实参检查失败仍指向调用处。

- **初始化顺序**。若入口先导入会打印的文件，再导入依赖损坏库的模块，逐个加载会先留下输出。
  现在 object 入口在执行前遍历顶层导入，解析文件和登记项，检查源码、链接 core 子图并确认所选后端可用。
  预检不调用宿主模块工厂，也不执行 core 顶层。成功后按原顺序初始化，复用已检查的模块和链接结果。
  缺失资源、未知库、库内类型错误或选择性导入不存在的库函数，无论直接导入还是经过 object 或 core 文件，均在首次打印前失败。
  运行中的异常仍按实际执行顺序报告，预检不回滚副作用。
- **缓存**。同一个编译器依次冷启动、热启动、只改库内函数体后重跑。静态入口和两个动态入口均依次输出 `22`、`22`、`32`。
  后两次命中文件 AST 和中间 core 文件的 typed 缓存。库资源每次运行读一次，用新函数体重新链接。
- **交付**。`scripts/check_source_package.py`分别构建普通包和临时登记样例的包。
  从各自的 sdist 重建 wheel，在空目录安装并以只读资源运行。普通包没有样例，两种方言均按未知库拒绝。
  测试包的 eval、vm 和 tvm 均可导入。另把链接好的 typed bundle 单独复制到空目录，用 Rust CLI 核对全部 64 项结果。

这些检查只覆盖 [OP 0041](../proposals/0041-source-stdlib.md#实现与测试计划) 的机制。公开模块仍需单独评审。

## 何时采用原生加速

先冻结输入、期望返回值、错误类别、回调顺序和可见副作用。比较同一算法的 Python 宿主、Rust 原语与静态 Oort 实现时，
分开记录冷启动、加载与绑定、输入转换、重复调用、函数体执行和返回值转换。小参数高频调用与大容器批量调用要分组，
同时记录内存峰值和分配次数。用端到端应用验证局部差异是否值得维护第二份实现。

若候选实现改变参数检查、异常位置、舍入或副作用顺序，即使更快也不能作为透明替换。
若只有跨边界转换昂贵，先复核调用粒度和所有权。若差异对应用没有可测收益，保留较简单的一份实现。
参见[共享运行时](21-shared-runtime.md)与[Rust 动态 VM](26-dynamic-vm.md)。
