# 标准库的实现分层与静态试验

**状态（2026-12-31）**　设计评审材料。静态函数已用普通文件验证。
[OP 0041](../proposals/0041-source-stdlib.md) 仍是草案。[现行标准库](../spec/08-stdlib.md)的支持范围不变。

## 同一段算法要写几次

假设两份报表都要把 `1 / 64` 写成保留三位小数的百分数。
精确值是 1.5625%，中点取偶数应得 1.562%。改为 `3 / 64` 时又必须向上取到 4.688%。
通用库可以负责精确舍入。报表自己决定小数位、百分号和分母为零时显示什么。
这样，一条规则就能同时服务动态脚本和静态计算。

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

## 哪些模块值得先试

| 模块或能力 | 可先尝试 | 暂时保留 | 重新评估的条件 |
| --- | --- | --- | --- |
| 数值、`std/math` | 精确整数舍入 | 浮点数学函数与域错误由宿主处理 | 两端大整数和负数语义一致，分发路径可验证 |
| `std/string`、`std/path` | 纯文本规则、字面路径判断 | Unicode 操作、批量搜索与复制、真实路径解析 | 码点索引、路径风格、越界和跨盘行为都有固定预期 |
| `std/io`、`std/os` | 上层编排 | 读写、进程参数、退出及系统错误 | Rust 宿主能复现权限、输出、资源和故障行为 |
| `std/json`、`std/diff` | 独立的解析或比较算法试验 | 现有实现继续服务应用 | 异质值、递归数据、重复键、深度、行尾和输出次序可核对 |
| `std/markdown` | 保持标记与展示策略分开 | 沿用解析器适配 | 语料覆盖、兼容和维护成本足以支持迁移 |
| `std/option`、`std/result`、`std/errors` | 有明确签名的值变换 | 类型身份、异常捕获、传播与位置由语言和运行时保证 | 高阶签名、错误边界和回调契约明确 |
| 集合助手 | 先在同一方言内验证算法 | 动态迭代与回调按现行协议执行 | 能保持调用次数、异常顺序和可见修改，避免无意复制整个容器 |

## 静态函数试验

在两个普通文件中验证 [OP 0041 的候选语义](../proposals/0041-source-stdlib.md#首个候选接口)。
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

## 何时采用原生加速

先冻结输入、期望返回值、错误类别、回调顺序和可见副作用。比较同一算法的 Python 宿主、Rust 原语与静态 Oort 实现时，
分开记录冷启动、加载与绑定、输入转换、重复调用、函数体执行和返回值转换。小参数高频调用与大容器批量调用要分组，
同时记录内存峰值和分配次数。用端到端应用验证局部差异是否值得维护第二份实现。

若候选实现改变参数检查、异常位置、舍入或副作用顺序，即使更快也不能作为透明替换。
若只有跨边界转换昂贵，先复核调用粒度和所有权。若差异对应用没有可测收益，保留较简单的一份实现。
参见[共享运行时](21-shared-runtime.md)与[Rust 动态 VM](26-dynamic-vm.md)。
