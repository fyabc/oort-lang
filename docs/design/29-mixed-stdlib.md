# 一个标准库模块如何组合多种实现

下面是 [OP 0044](../proposals/0044-mixed-stdlib.md) 的示例。两项计算都可在 object 中运行。

```oort
#lang oort-object
import "std/math"
print(math.floor(math.sqrt(10)))
print(math.gcd(48, 18))
```

第一次打印依赖宿主数学库，第二次只需要精确整数运算。调用者希望按用途找到函数，维护者则想分别选择实现。
还有一个问题。当 core 也能导入这个模块时，怎样保证它只看见自己能检查、能执行的函数？

## Python 为什么曾经有两个 pickle

Python 2 的 [pickle 文档](https://github.com/python/cpython/blob/v2.7.18/Doc/library/pickle.rst#L35-L52)明确区分了两种兼容性。
`pickle` 和 `cPickle` 生成的数据流可以互读，但后者的 `Pickler` 与 `Unpickler` 在当时是工厂函数，不能像前者的类一样派生子类。
用户选择入口时，既要考虑速度，也要考虑程序依赖了哪些行为。仅凭能互读文件，无法保证替换实现后用户代码还能运行。

**两个公开名字是当时的接口选择，Python 语言没有要求这样拆分。**
同一个 CPython 2.7.18 的 [bisect.py](https://github.com/python/cpython/blob/v2.7.18/Lib/bisect.py#L67-L92)
已经能先定义 Python 函数，再尝试引入 `_bisect` 覆盖对应名字。用户一直可以只导入 `bisect`。

[Python 3.0 迁移说明](https://docs.python.org/3/whatsnew/3.0.html#library-changes)记录了改动的动机。
让每个调用者自己处理加速版本和后备实现，会把工具链的选择逻辑散布到用户代码里。
[PEP 3108](https://peps.python.org/pep-3108/) 将 `cPickle` 改名为 `_pickle`。
在 [CPython 3.13 的 pickle.py](https://github.com/python/cpython/blob/v3.13.0/Lib/pickle.py#L1815-L1836) 中，
模块尝试从私有扩展绑定一组类和函数，导入失败时使用 Python 定义。调用者写 `import pickle`。
这一步发生在导入时。某次反序列化已经执行并抛错，不能据此重新读一遍输入。

[PEP 399](https://peps.python.org/pep-0399/) 进一步要求适用的 C 加速实现和 Python 实现共用语义测试，
加速版也不能多出用户可能依赖的独有公开接口。这条规则针对**同一操作有多份实现**。
它没有要求操作系统服务也提供一份纯 Python 模拟，更没有要求一个模块全用一种语言编写。

## 六种语言把选择放在哪里

| 机制与依据 | 谁在何时决定 | 可以借鉴什么，代价是什么 |
| --- | --- | --- |
| Python 的 [os.py](https://github.com/python/cpython/blob/v3.13.0/Lib/os.py#L48-L83) 和 [makedirs](https://github.com/python/cpython/blob/v3.13.0/Lib/os.py#L202-L243) | 导入时从 `posix` 或 `nt` 取得 [mkdir 等操作](https://github.com/python/cpython/blob/v3.13.0/Modules/posixmodule.c#L5587-L5628)，另用 Python 写递归建目录 | 一个公开模块的不同函数各有一个来源。适合 Oort 首版。Python 可在模块体中调用宿主，Oort 的首版源码库仍不能这样做 |
| Erlang/OTP 27 的 [lists:reverse/1](https://github.com/erlang/otp/blob/OTP-27.0/lib/stdlib/src/lists.erl#L264-L271) 和 [运行时登记表](https://github.com/erlang/otp/blob/OTP-27.0/erts/emulator/beam/bif.tab#L436-L437) | 单参数入口用 Erlang 处理短列表，其余调用运行时提供的 `lists:reverse/2`。同一模块还提供 `member/2` 等内建函数 | 一个模块可以精确登记到具体函数。Erlang 用参数个数区分函数，Oort 首版每个公开名只许一个定义，不能靠参数个数消解重复登记 |
| Go 1.24 的 [math.Sin](https://github.com/golang/go/blob/go1.24.0/src/math/sin.go#L185-L193) 与 [s390x 汇编](https://github.com/golang/go/blob/go1.24.0/src/math/sin_s390x.s#L60-L72) | 包内按目标架构能力选择专用实现或通用 Go 函数 | 架构差异可留在公开函数之下。两条实现都要维护，同一组特殊值也要分别验证 |
| Julia 1.11 的 [整数函数](https://github.com/JuliaLang/julia/blob/v1.11.0/base/intfuncs.jl#L41-L61) 与 [BigInt 绑定](https://github.com/JuliaLang/julia/blob/v1.11.0/base/gmp.jl#L488-L507) | `gcd` 按参数类型分派，定宽整数和任意精度整数的实现可以不同。后者使用 GMP | 同一数学操作可以有多种表示。Oort 只承诺一种 `Int` 语义，内部表示切换不能改变结果，也无需新建重载规则 |
| Kotlin 的 [共同声明与平台实现](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html) 和 [kotlin.math.sqrt](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.math/sqrt.html) | 编译器按包名、声明和目标平台匹配 `expect` 与 `actual` | 在交付前核对声明和绑定。平台与方言是两个维度，Oort 仍须先判断调用者有没有该名字，再验证执行器是否支持 |
| Java 21 的 [Math 契约](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html) | 许多方法默认转调 `StrictMath`，代码生成器可以在契约允许的范围内换用平台库或指令 | 先确定等价标准再允许替换。浮点运算可能有误差界，整数运算要求逐值精确。首版不引入编译器对数学函数名的特殊识别 |

对 Oort 来说，`os` 和 `lists` 最接近眼前的需求。`sqrt` 与 `gcd` 各有一个实现，装入同一模块即可。
`pickle` 和 Go 的例子则适用于将来同一个函数出现加速版的阶段。把两项工作合并会提前引入版本选择、重试和双份维护问题。

## 三个整数函数为什么值得分别评审

[Python 开发指南](https://devguide.python.org/developer-workflow/stdlib/)把向已有模块加函数与增加整个模块分开，
强调通用用途、反复实现和容易写错的部分。[Go FAQ](https://go.dev/doc/faq#x_in_std)提醒维护者考虑兼容承诺、发布周期与长期维护者。
据此使用 [OP 0042 的收录问题](../proposals/0042-stdlib-scope.md#收录时需要哪些证据)逐项审查。
下表提供数学定义与接口取舍的证据。语言数量不能证明 Oort 用户的调用频率。

| 参照 | 公共接口与边界 | 对 Oort 的影响 |
| --- | --- | --- |
| [Python 3.13 math](https://docs.python.org/3.13/library/math.html#number-theoretic-functions) | `gcd`、`lcm` 接受任意多个整数，空调用分别得 0 和 1。`isqrt` 对非负整数求精确平方根的下取整 | 三项可以放在现有数学模块。[Python 3.9](https://docs.python.org/3.9/whatsnew/3.9.html#math) 才将 `gcd` 从二元扩为多元，首版可以单独评审参数个数 |
| [Ruby 3.4 Integer](https://docs.ruby-lang.org/en/3.4/Integer.html) | `gcd`、`lcm` 是实例方法，还提供 `gcdlcm` 和类方法 `Integer.sqrt`，后者有超大整数示例 | 同一数学概念可以分布在不同调用形式上。增加模块函数不要求同时增加成员或成对返回值 |
| [Java 21 BigInteger](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigInteger.html#gcd(java.math.BigInteger)) 与 [sqrt](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigInteger.html#sqrt()) | 二元最大公约数按绝对值计算，双零得零。负数开方抛 `ArithmeticException`，另有带余数版本 | 正负和双零可直接定约。返回余数与失败表示应另行决定 |
| C++ 工作草案的 [gcd](https://eel.is/c++draft/numeric.ops.gcd) 与 [lcm](https://eel.is/c++draft/numeric.ops.lcm) | 二元操作排除布尔，要求绝对值和相关结果在公共类型中可表示。最小公倍数遇零得零 | 保留布尔拒绝和零规则。Oort 的任意精度整数没有相同的定宽前提 |
| [Julia Base](https://docs.julialang.org/en/v1/base/math/#Base.gcd) | `gcd` 与 [lcm](https://docs.julialang.org/en/v1/base/math/#Base.lcm) 还可处理有理数，[isqrt](https://docs.julialang.org/en/v1/base/math/#Base.isqrt) 指定整数不等式 | 暂不引入有理数或隐式转换，不等式可以直接检验非常大的结果 |
| [Go big.Int.Sqrt](https://pkg.go.dev/math/big#Int.Sqrt) 与 [Rust checked_isqrt](https://doc.rust-lang.org/std/primitive.i64.html#method.checked_isqrt) | Go 对负数 panic，Rust 的检查版本对负数返回 `None`，非负数返回 `Some` | 数学结果有共识，失败通道需要语言自己选择。Oort 已有跨方言的 `Option[Int]`，无需把负数交给浮点宿主处理 |

### 三个独立判断

- **`gcd`**。缩小图像宽高比、把分数约到最简都要处理符号和零。约分时还要单独判断分母，`gcd(0, 0) = 0` 不表示 `0/0` 有意义。
  直接取余写循环很短，容易把最后一个负余数当作结果。二元、非负、双零有定义的版本可以独立交付。
- **`lcm`**。两个周期为 12 和 18 的任务若从零同时开始，下一次同时发生在 36。通用函数只算整数，
  不决定零周期能否用于调度。直接写 `a * b // gcd(a, b)` 会在双零时除零，异号时得到负值。
  先处理零，再对绝对值先除后乘即可。它与 `gcd` 有独立用途，并能验证库内调用不会被调用者的同名函数替换。
- **`isqrt`**。用固定数量的方格拼最大正方形，边长必须满足两侧整数不等式。浮点平方根再取整可能多算一行，
  见下节实测。OP 0044 采用 `Option[Int]` 显式表达负数无解。代价是已知非负的输入也要解包，
  而 `math.sqrt` 既有的负数行为是调用点错误。保留 `isqrt` 这个名字，由返回类型明确表达无结果的情况。

以上是可检验的使用场景，没有据此声称已有多个应用请求。首批只用现有的 `Int` 和预置 `Option`。
多元参数需要再确定空输入、单参数和求值规则。精确比例舍入还要选择中点与零分母策略，仍保留为[独立测试样例](25-stdlib-layers.md#s1a-普通文件回归)。

## 在当前版本复核

2026-12-31 在 `c5a890b`、Windows x86-64、CPython 3.12.12 上复核。以下记录启用混合模块前的行为，当前结果见 [S1e](#s1e-整数函数交付)。

```sh
uv run --frozen oort --no-cache -t eval -c 'import "std/math"; print(math.floor(math.sqrt(18014398509481983)))'
uv run --frozen oort --no-cache -t vm -c 'from "std/math" import gcd'
```

第一条在 eval 和 vm 下均输出 `134217728`。该整数的平方是 `18014398509481984`，恰好比输入大一。
因此精确答案是 `134217727`。这里检验的是整数组合操作，现有 `sqrt` 始终承诺返回浮点数。
第二条报告 `OortImportError`，改为 `import "std/math"` 后访问 `math.gcd` 则在访问处报告 `OortAttributeError`。
给程序加上首行 `#lang oort-core` 后用 tvm 导入，检查器会在导入处拒绝整个模块。

也可以直接复核前两项的符号和双零反例。

```sh
uv run --frozen oort --no-cache -t vm -c 'print(48 % -18, -18 % -6, -12 * 18 // 6)'
uv run --frozen oort --no-cache -t vm -c 'print(0 * 0 // 0)'
```

第一条在 vm 和 eval 下都输出 `-6 0 -36`。前两个值说明直接把最后一个非零余数当成最大公约数会得到负数。
最后一项即使手工代入正确的最大公约数 6，仍得到负的最小公倍数。第二条代入双零的最大公约数 0，按预期报告除零错误。

### 为什么不能直接更换登记项

在仓库根目录用 `uv run --frozen python` 运行下面的代码。只在当前进程暂时替换一个登记项。
第一个程序输出 `4`，第二个按预期找不到 `sqrt`。退出 `with` 后登记表恢复原样。

```python
from dataclasses import replace
from unittest.mock import patch

from oort_lang.driver.compiler import CompilerError
from oort_lang.runtime.stdlib import STANDARD_MODULES
from tests.helpers import get_compiler
from tests.integration.source_sample import RATIO

with patch.dict(STANDARD_MODULES, {"std/math": replace(RATIO, name="std/math")}):
    get_compiler("NOT_EXIST -t tvm --no-cache").run_string(
        '#lang oort-core\nimport "std/math"\n'
        'match math.round_div_even(7, 2) { Some(x) => print(x), None => print(0) }\n'
    )
    try:
        get_compiler("NOT_EXIST -t vm --no-cache").run_string(
            '#lang oort-object\nfrom "std/math" import sqrt\nprint(sqrt(9))\n'
        )
    except CompilerError:
        pass
    else:
        raise AssertionError("unexpected host export")
```

在上述基线中，原因可以从三个位置复查。

1. `runtime/stdlib/__init__.py` 的 `STANDARD_MODULES` 把路径映射到一个宿主工厂或一个源码资源。
   `runtime/stdlib/math_module.py` 现有 13 个函数和 3 个常量。替换这个值会丢掉工厂，直接放宽方言也不会产生可供链接的静态函数。
2. `driver/compiler.py` 的 `_source_unit` 校验**源码自身**导出的名字与签名。不能把宿主常量加入源码签名表，
   也不能仅向检查器塞入一个没有定义的 `sqrt` 签名。
3. `runtime/modules.py` 用标准库名缓存实例，`runtime/objects.py` 的 `OortModule` 从环境读取属性。
   如果把两份实现依次装成两个模块，先导入的一份可能遮住另一份。若直接更新字典，重复名又可能无声覆盖。

### 首版应付出的代价

OP 0044 统一登记路径，分别列出宿主和源码提供的公开项。解析时检查重复，按方言取可见项，初始化时核验实际导出，
全部成功才发布一个只读模块。静态链接只取相应源码，动态调用继续走检查后的函数边界。
另一种选择是把源码函数放入新模块。它保留了旧宿主入口的独立性，但会把实现选择写进导入路径。

完整模块预检还有一项兼容成本。即使旧脚本只写 `from "std/math" import sqrt`，首次导入混合模块也须确认 typed 执行器可用。
已有 Python 安装包含参考执行器，默认配置不应新增 Rust 安装要求。强制指定的执行器缺失、安装包残缺时，
早期失败会影响旧脚本。按第一次取属性才加载可以减少依赖，但模块能被传递，属性访问可能发生在用户输出之后。
[OP 0044](../proposals/0044-mixed-stdlib.md#向后兼容)把这项差异列为发布前的独立验收项。

## S1d 混合模块验证

[加载器](../implementation/05-stdlib.md#标准库解析和初始化)已支持组合登记。该阶段的正式表仍为 11 个 object 模块，尚未向 `std/math` 添加函数。
测试在独立登记中使用 `std/integer`，一端提供宿主常量和函数，另一端使用 `tests/assets/ratio.ort`。
另用同一资源内的函数调用与同名项目文件检验链接。复查命令见仓库 `tests/README.md`。

- 仅按名导入宿主函数时，缺失资源、签名漂移或指定的执行器缺失都会在依赖模块输出之前报告。
  工厂实际返回的名字与种类只能在初始化时核对。失败时保留之前模块的输出，拒绝再次运行失败的工厂。
- 同一加载器分别取出两个方言的模块，core 的公开表只含源码函数。object 还可取得宿主函数与常量。
  对 core 的按名导入和限定访问，已登记的宿主名字提示方言不可用，拼错则提示未导出。
- 交换 `std/integer` 和 `./std/integer` 的导入顺序，两个模块都定义 `helper` 与 `value`，后者调用本模块的前者。
  通过限定名和别名调用，期望输出均为 `11 22 11 22`。文件依赖可命中缓存，标准库资源每轮重新检查，修改正文后重新链接。

### 旧加载器兼容性

对上述同名样例使用当前前端写出独立模块与已链接的 bundle。按两个顺序各生成一次，分别交给 0.7.0 的 Python 发行包和从 `v0.7.0` 标签构建的 Rust CLI。

| 0.7.0 加载器 | 独立模块读回与链接 | 已链接 bundle |
| --- | --- | --- |
| Python | 校验限定符号时以 `ObcError` 拒绝 `helper`，没有执行 | 输出 `11 22 11 22` |
| Rust CLI | 输出 `11 22 11 22` | 输出 `11 22 11 22` |

本样例没有静默错绑，沿用现有产物格式。该结论只覆盖所列版本和输入，正式数学函数的复验见下节。

## S1e 整数函数交付

`std/math` 已将[三个整数函数](../spec/08-stdlib.md#math)与原有 13 个宿主函数、3 个常量组合。上文的 `math.gcd(48, 18)` 返回 6。
core 可以导入三个整数函数，`sqrt` 和 `pi` 仍只对 object 开放。测试登记 `std/integer` 没有随普通发行包交付。

复验旧加载器时，在项目文件 `./std/math.ort` 中另写一个固定返回 99 的 `gcd`。分别导入标准库与项目文件，交换顺序重跑。
本地 `gcd(12, 18)` 返回 99，库内 `gcd(12, 18)` 和 `lcm(-12, 18)` 分别返回 6、36，`isqrt(18014398509481983)` 解包得到 134217727。
0.7.0 的 Python 加载器对独立模块明确拒绝 `gcd` 的限定符号，已链接的 bundle 返回上述结果。该版本的 Rust CLI 在两条路径都返回上述结果。
未观察到错绑，未修改产物格式。
