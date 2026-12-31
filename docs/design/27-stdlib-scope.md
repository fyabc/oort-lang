# 标准库收录与方言边界的跨语言调研

**2026-12-31**　[OP 0042](../proposals/0042-stdlib-scope.md) 的评审依据。现行行为以
[Spec 08](../spec/08-stdlib.md) 和 [Spec 11](../spec/11-core-probe.md) 为准。
实现语言与宿主分工见 [Design 25](25-stdlib-layers.md)。

## 一个模块的三个问题

```oort
#lang oort-object
import "std/string"
print(string.find("A😀甲", "甲"))
print(string.join(["a", "b"], "-"))
```

第一行输出 `2`，第二行输出 `a-b`。若在 core 中也需要搜索字符串，是否应该开放整个模块？
`find` 用两个字符串和一个整数就能描述。`join` 还涉及列表、元组、省略分隔符和元素检查。
即使把这两项都用 Rust 重写，静态调用者需要的类型信息依然不同。

调研分三步。先看什么需求值得长期维护，再看哪些名字应当默认可见，最后看哪些导出在另一种方言或宿主中仍能兑现契约。
选取有公开收录政策的 Python、Rust 和 Go，另用 Typed Racket、Kotlin、Dart 和 Lua 检查不同类型系统与运行环境的边界。
下面区分官方规则、实际库布局和对 Oort 的判断。平台差异只能类比方言差异的一部分。

## 收录一个接口要承担什么

| 体系 | 官方做法 | 对 Oort 的取舍 |
| --- | --- | --- |
| Python | [开发者指南](https://devguide.python.org/developer-workflow/stdlib/)区分既有模块内增补和全新模块。优先考虑难写对、或广泛重复实现的能力。新模块需要经过实际使用并有人持续维护。[PEP 2](https://peps.python.org/pep-0002/)说明接收后的维护归属 | 用真实程序、反例和维护安排说明收益。Oort 处于早期，暂不照搬固定年限。多个示例复用同一封装只能证明一类需求 |
| Rust | [库团队的功能生命周期](https://std-dev-guide.rust-lang.org/development/feature-lifecycle.html)要求先辨认问题，比较第三方实现。可以用轻量 API 变更提案先做判断，仍要单独决定稳定化。依赖语言支持、扩展基础类型的操作有优势 | 把能否试验与能否公开分两次判断。一个便利函数需要说明省去的错误或复杂度。实现容易不能抵消永久维护成本 |
| Go | [标准库 FAQ](https://go.dev/doc/faq#x_in_std)把运行时、系统连接及众多程序依赖的基础功能列为重点。库外代码能自行安排维护与发布。[兼容政策](https://go.dev/doc/go1compat)区分源代码与二进制兼容 | 公共接口要算升级成本。换运行时、重建字节码和让用户改源码是三种不同的变化。暂时缺少包管理器也可先用普通文件库 |

历史也有参考价值。[PEP 594](https://peps.python.org/pep-0594/)记录了 Python 清理过时模块时的维护负担。
[PEP 387](https://peps.python.org/pep-0387/)把明确标注的暂定接口、软弃用和破坏性变更分开。
Go 的 FAQ 则明确承认历史收录范围比今天的准入条件更宽。审查 Oort 现有接口时应保留旧程序的使用权，
同时允许对新增接口提出更高要求。仅凭今天会选择第三方实现，不能撤掉过去已交付的名字。

## 标准库、默认名字与宿主能力怎样区分

| 体系 | 可核对的设计 | 对 Oort 的启发与限制 |
| --- | --- | --- |
| Dart | [核心库目录](https://dart.dev/libraries)列出自动导入的 `dart:core`、显式导入的集合、数学、转换等库，以及仅适合特定平台的 I/O | 工具链可以携带很多模块，默认作用域仍可保持很小。平台可用性需要单独说明 |
| Lua | [Lua 5.4 手册第 6 节](https://www.lua.org/manual/5.4/manual.html#6)允许 C 宿主整体打开标准库，也允许逐个打开基础、字符串、表、数学、I/O 等库 | 独立嵌入时，文本计算与访问文件可以有不同许可。仅关闭某个库无法证明隔离安全。现有 CLI 不因这项比较改变权限 |
| Rust | [`alloc`](https://doc.rust-lang.org/alloc/) 提供堆分配相关的指针和容器，[`std`](https://doc.rust-lang.org/std/) 还提供文件系统、路径和网络等能力 | 可以按环境依赖拆分实现。Oort 的 `oort-core` 是一种静态方言，已经有集合与 `print`，不能从名称推出禁止堆或 I/O |
| Go | [Go 1.21](https://go.dev/doc/go1.21) 为切片和映射增加通用操作。泛型让同一接口适用于多种元素类型。[切片函数的后续分析](https://go.dev/blog/generic-slice-functions)讨论了底层数组与引用保留 | 集合接口除了签名还要写明别名、是否原地修改、返回值与回调次序。在 Oort 的跨模块泛型和容器边界明确前，保留已有内建 |

这些语言的分界不同。Oort 暂取三条原则。预置名字只承担基础语义或已有兼容承诺。
普通库函数通过显式导入获得。宿主依赖要独立记录，包括当前会话是否能提供它以及缺失时何时失败。

## 相同领域为何得到不同的收录结论

比较目录时要同时看用户群和已有的语言机制。下面选取容易受其他语言影响的几组能力，说明从先例到建议还差哪一步。

| 领域 | 具体先例 | 对 Oort 的建议 |
| --- | --- | --- |
| 集合与文本 | [Kotlin 标准库](https://kotlinlang.org/api/core/kotlin-stdlib/)按集合、文本、数学等领域组织。[Lua](https://www.lua.org/manual/5.4/manual.html#6)把字符串、UTF-8 和表处理分别列出 | 搜索和前后缀可以直接使用现有 String 语义。编码、字节下标、任意对象迭代要分别确认表示和协议 |
| 文件、路径与转换 | [Rust 标准库](https://doc.rust-lang.org/std/)区分 `path`、`fs`、`io` 和 `env`。[Dart](https://dart.dev/libraries)把 JSON 与 UTF-8 转换放在 `dart:convert`，文件访问放在平台相关的库 | 按是否依赖外部环境安排验收。保留现有路径名字，字面运算先评审。读取文件和数据解码分别测试，避免一种失败遮住另一种 |
| 轻量工具和数据格式 | [Python](https://docs.python.org/3/library/index.html)收录了文本差异、CSV、压缩和归档。[Lua 的标准库清单](https://www.lua.org/manual/5.4/manual.html#6)更小，主要覆盖基础操作、协程、表、文本、数学、I/O、系统、模块和调试 | 文本差异有独立用途，维护已经交付的接口。其他格式先看真实数据和兼容压力，不能仅凭另一门脚本语言提供就添加 |
| 计时、网络与并发 | [Go](https://go.dev/doc/faq#x_in_std)把网络列为许多程序需要的功能。[Rust](https://doc.rust-lang.org/std/)提供时间、线程和网络模块。[Dart](https://dart.dev/libraries)提供异步基础设施 | Oort 已有 object 计时入口。扩展计时先明确单位和时钟来源。网络和并发还需宿主资源、取消和调度语义，暂不把它们列为基础脚本的必选能力 |

## 静态调用方如何获得可信的接口

- **Typed Racket** 最接近同一生态中的两种类型纪律。[库目录](https://docs.racket-lang.org/ts-reference/Libraries_Provided_With_Typed_Racket.html)
  列出与无类型库对应的有类型库。[互操作指南](https://docs.racket-lang.org/ts-guide/typed-untyped-interaction.html)
  展示了如何为无类型导入声明接口，以及 Deep Typed Racket 怎样在运行时发现实现返回了错误类型。
  对 Oort 可借鉴的是逐项描述边界并测试错误归属。当前 core 禁止反向导入 object，本提案保留该限制。
- **Python** 的 [Typeshed](https://typing.python.org/en/latest/spec/distributing.html#the-typeshed-project) 提供标准库类型存根。
  [类型提示文档](https://docs.python.org/3/library/typing.html)说明运行时通常不强制注解。
  签名表可以帮助发现差异，但 Oort 的 typed 产物还需要加载器和执行器验证真实绑定。
- **Kotlin** 的[标准库目录](https://kotlinlang.org/api/core/kotlin-stdlib/)可按共同接口和平台筛选。
  [多平台声明](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)允许不同实现满足共同声明。
  [实验 API 选择机制](https://kotlinlang.org/docs/opt-in-requirements.html)还区分调用点选择和向下游传播的要求。
  Oort 可以先在规范中列可用方言和后端证据。当前无需增加声明语法，也无需为试验资源增加用户开关。

**建议按导出判断模块可见性。** 路径表示一组共同概念。编译器先按方言取得该路径允许的导出，再解析限定名、按名导入和再导出。
一个导出需要同时具备静态签名、实际实现和独立行为预期。动态包装若改变参数含义、错误或副作用，需另取明确名字或继续留在 object。
两种方言可共享测试，而无需共享所有实现代码。

## 用现有接口检验上述判断

### 搜索字符串

[Python `str.find`](https://docs.python.org/3/library/stdtypes.html#str.find) 以字符串索引表示结果，未命中返回 `-1`。
[Rust `str::find`](https://doc.rust-lang.org/std/primitive.str.html#method.find) 返回可选的字节位置。
对开头的程序，原样转交 Rust 搜索结果会得到 `5`，Oort 要求 `2`。
即使静态侧适合用 `Option[Int]`，也不应在同名函数上改变未命中的返回约定。
因此先验证 `find`、`startswith`、`endswith` 的共同语义。首选方法形式的理由见[成员与扩展调研](28-builtin-methods.md)。
模块导入权限、大小写映射、可选参数和容器参数另行验收。

### 重复的 JSON 键

```oort
#lang oort-object
import "std/json"
import "std/result"
match result.attempt do { json.decode("{\"a\":1,\"a\":2}") } {
    result.Ok(v) => print(0),
    result.Err(e) => print(1)
}
```

[Python 标准 JSON 解码器](https://docs.python.org/3/library/json.html#repeated-names-within-an-object)默认保留最后一次出现的值。
[Oort 的契约](../spec/08-stdlib.md#json)要求拒绝重复键，上例应打印 `1`。换宿主时要保留这个差异。
core 还需要表示空值、递归数组、异质对象、任意精度整数以及可恢复的错误。只为 `decode` 写一个宽泛的返回类型会把这些问题留给调用者。
先在普通库验证值模型，再评审静态接口。

### 文本差异和标记解析

[Python 标准库目录](https://docs.python.org/3/library/index.html)把 `difflib` 放在文本处理领域。
Oort 现有 `diff.unified` 也能独立比较任意文本，但行尾、上下文和差异选择都是可见行为。
静态签名简单，迁移时仍需跨实现的格式语料。`markdown.parse` 还依赖第三方解析器及其标记结构。
保留两个 object 接口，区分必需与可选依赖。新增的排版主题、HTML 模板和特定文档约定继续留在库外。

### 整数舍入

[五种语言的舍入对照](25-stdlib-layers.md#精确舍入值得新建整数模块吗)表明，精确计算、中点处理和除零返回值各有独立选择。
保留任意精度试验，用它检查 `Option` 和跨方言传值。试验成功不产生 `std/integer` 的公开接口。
[Design 29](29-mixed-stdlib.md#三个独立判断)另行比较三个整数函数，优先评估放入 `std/math` 的代价。

## 如何复核当前起点

2026-12-31 在 `a1e88e7` 的 Python 实现上使用 Windows x86-64、CPython 3.12 复核。
逐一读取 `src/oort_lang/runtime/stdlib/__init__.py` 中的 `STANDARD_MODULES`，每次启动新的编译会话，
执行只含方言声明和一条模块导入的程序。下列命令给出一个模块的复查方式。

```sh
uv run --frozen python -m oort_lang --plain --no-cache -t vm -c 'import "std/string"'
```

完整检查用同样的 CLI 参数，将 `-c` 内容替换为首行 `#lang oort-object` 或 `#lang oort-core`、第二行 `import "模块路径"`。
对 object 分别选 `eval`、`vm`，对 core 另加 `tvm`。11 个模块在 object 的 22 次导入全部成功，
在 core 的 33 次导入均因方言不可用而退出，退出码为 1。这里统计的是导入检查，未覆盖每个函数，也没有运行 Rust 动态 VM。

另外在两个 object 入口验证了上面的搜索位置和 JSON 拒绝。在三个 core 入口运行以下程序，分别得到 `3` 和 `[1, 2, 3]`。
即使目前没有可导入的静态标准库模块，预置类型和内建操作已经可用。

```oort
#lang oort-core
val a: Option[Int] = Some(3)
print(len("A😀甲"))
print(sorted([3, 1, 2]))
```
