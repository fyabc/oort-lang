# 示例

示例源码位于仓库的 [`examples/`](https://github.com/fyabc/oort-lang/tree/main/examples)
目录。文件名以 `NN_NN_` 开头的是示例入口，可用 `oort <file>.ort` 运行。其余源码由入口导入。
请保留目录结构，例如 `05_11_option.ort` 会导入同目录的 `seats.ort`。

## 怎样选择示例

- 初学者可以从[基础](#基础)开始，再看[容器与迭代](#容器与迭代)。`print`、`len`、`range` 和类型转换等全局内置函数可直接使用。
- 在 object 中，`map`、`filter`、`zip`、`enumerate`、`sorted` 也是全局内置函数。两种方言都能直接用 `text.startswith(prefix)`、`text.endswith(suffix)` 和 `text.find(needle)`。object 还可以导入 `std/string` 后显式调用模块函数。
- 在 core 中，`print`、`len` 和 `sorted` 按静态规则检查。`Option` 与 `Result` 已预置。两个方言都能从 `std/math` 导入 `gcd`、`lcm` 和 `isqrt`。参见[静态方言示例](#静态方言)和[标准库规范](spec/08-stdlib.md)。

## 基础

| 示例 | 内容 |
|---|---|
| [Hello, world](https://github.com/fyabc/oort-lang/blob/main/examples/00_basic/00_00_hello_world.ort) | 最小程序与 `print` |
| [控制流](https://github.com/fyabc/oort-lang/blob/main/examples/00_basic/00_01_control_flow.ort) | `if` / `while` / `for` |
| [方言指令](https://github.com/fyabc/oort-lang/blob/main/examples/00_basic/00_02_lang_directive.ort) | `#lang oort-object` |
| [文本转换与显示](https://github.com/fyabc/oort-lang/blob/main/examples/00_basic/00_03_conversions.ort) | 用 `int`、`float`、`str`、`type` 处理报价，用 `repr` 和 `bool` 区分空串与非空文本 |

## 函数与参数

| 示例 | 内容 |
|---|---|
| [斐波那契](https://github.com/fyabc/oort-lang/blob/main/examples/01_functions/01_00_fibonacci.ort) | 递归与 `clock` 计时 |
| [尾随块调用](https://github.com/fyabc/oort-lang/blob/main/examples/01_functions/01_01_call_with_block.ort) | `&block` 与 lambda |
| [闭包](https://github.com/fyabc/oort-lang/blob/main/examples/01_functions/01_02_closure.ort) | 捕获变量绑定 |
| [参数绑定](https://github.com/fyabc/oort-lang/blob/main/examples/01_functions/01_03_parameters.ort) | 默认值、关键字、变长与块参数 |
| [接收者块](https://github.com/fyabc/oort-lang/blob/main/examples/01_functions/01_04_receiver_blocks.ort) | 书稿和章节如何通过 `@[Dsl]` 与 `@[Member]` 登记子块 |

## 容器与迭代

| 示例 | 内容 |
|---|---|
| [容器字面量](https://github.com/fyabc/oort-lang/blob/main/examples/02_collections/02_00_literals.ort) | List / Tuple / Dict / Set、切片 |
| [for 循环](https://github.com/fyabc/oort-lang/blob/main/examples/02_collections/02_01_for_loop.ort) | `range`、解包与字典遍历 |
| [统计借阅记录](https://github.com/fyabc/oort-lang/blob/main/examples/02_collections/02_02_lengths.ort) | 四种容器的 `length()` 方法，`len` 与字符串码点数 |
| [用户迭代器](https://github.com/fyabc/oort-lang/blob/main/examples/06_iterators/06_00_user_iterators.ort) | `__iter__` 与 `(value, valid)` |

## 类与扩展

| 示例 | 内容 |
|---|---|
| [继承](https://github.com/fyabc/oort-lang/blob/main/examples/03_oop/03_00_inheritance.ort) | 继承、`super`、元类 |
| [对象模型](https://github.com/fyabc/oort-lang/blob/main/examples/03_oop/03_01_object_model.ort) | 字段袋、方法遮蔽与相等 |
| [扩展方法](https://github.com/fyabc/oort-lang/blob/main/examples/03_oop/03_02_extensions.ort) | `def C.f`、扩展运算符、词法作用域 |
| [下标与缺失属性](https://github.com/fyabc/oort-lang/blob/main/examples/03_oop/03_03_protocols.ort) | `operator "[]"` / `"[]="`、`on_missing` |

## 模块与标准库

| 示例 | 内容 |
|---|---|
| [模块导入](https://github.com/fyabc/oort-lang/blob/main/examples/04_modules/04_00_imports.ort) | `import` / `from`、模块属性 |
| [集合助手](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_00_collections.ort) | `map` / `filter` / `sorted` / `zip` / `enumerate` |
| [math 与 string](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_01_math_string.ort) | `std/math` 取整，`std/string` 拆分、连接、判断前后缀和查找码点位置 |
| [逐个检查文本文件](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_02_result_attempt.ort) | `std/result` 的 `result.attempt` 让批处理在读取失败后继续 |
| [分别处理读取成功和失败](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_03_result_match.ort) | `match` 用守卫区分空文件和非空文件，报告读取失败后继续 |
| [查询文件信息](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_04_file_info.ort) | `std/os` 读取参数，`std/io` 的 `io.stat` 查询文件种类和字节数 |
| [逐份读取原稿](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_05_try_catch.ort) | 用 `std/errors` 包装读取错误，报告原因后继续下一份 |
| [区分可选原稿缺失和其他错误](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_06_catch_guards.ort) | 用 `catch` 守卫跳过缺失的原稿，其他错误记录后用 `throw` 原样重抛 |
| [书单与 JSON](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_07_json.ort) | `std/json` 解码、生成摘要、处理重复键 |
| [按脚本目录解析路径](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_08_path.ort) | `std/path` 检查路径和目录包含关系，输出相对文件名 |
| [提取 Markdown 标题](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_09_markdown.ort) | `std/markdown` 从标记列表提取标题，处理解析器缺失 |
| [比较两版目录](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_10_diff.ort) | `std/diff` 生成统一差异文本，判断内容是否相同 |
| [寻找空座](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_11_option.ort) | core 返回 `Option[Int]`，object 用 `std/option` 的 `Some` 和 `None` 模式区分空座与满座 |
| [铺砖与拼方阵](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_12_integer_math.ort) | object 用 `gcd` 计算砖的边长，解包 `isqrt` 计算剩余块数 |
| [筛选笔记文件](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_13_string_methods.ort) | 比较默认方法、局部同名扩展和显式模块函数，保存原来的绑定 |

提取标题需要 `markdown-it-py`。若运行环境缺少它，可从仓库根目录执行以下命令。

```bash
uv run --frozen --with markdown-it-py oort examples/05_stdlib/05_09_markdown.ort
```

## 静态方言

| 示例 | 内容 |
|---|---|
| [基础子集](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_00_core_basics.ort) | `#lang oort-core`、Int/Bool、`var`/`val`、`if`、`print` |
| [静态函数](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_01_core_functions.ort) | 参数标注必填、返回可推断（自递归需标注）、`-> Unit` 过程 |
| [模块导入](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_02_core_modules.ort) | core→core `import` / `from`、导出类型 |
| [ADT 与 match](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_03_adt_match.ort) | `enum`、构造器、模式匹配、穷尽性 |
| [函数值](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_04_function_values.ort) | 函数类型、lambda、高阶函数、闭包 |
| [手动柯里化](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_05_currying.ort) | 右结合函数类型、`add(1)(2)` |
| [标量类型](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_06_scalars.ort) | `Float` / `String`、数值混合、`/` 与 `//` |
| [集合与循环](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_07_collections_loops.ort) | 集合字面量推断、空字面量标注、下标/`len`、`for`/`while` |
| [静态类与槽](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_08_slots.ort) | 固定槽、槽初始化顺序、确定赋值、`val` 只读 |
| [泛型 ADT](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_09_generic_adt.ort) | `enum E[T]`、类型应用、构造器实参推断、递归泛型载荷、内建 `Option` |
| [完整模式匹配](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_10_patterns.ort) | 字面量、元组、或模式、守卫、嵌套穷尽性 |
| [相等](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_11_equality.ort) | ADT 结构相等、静态类身份相等、ADT 键 |
| [跨模块类型](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_12_cross_module_types.ort) | `m.Type`、类导入同时带入值与类型、跨模块泛型 enum |
| [单继承](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_13_inheritance.ort) | 基类槽/方法继承、覆盖、`super`、子类型赋值 |
| [静态接口](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_14_interfaces.ort) | 方法契约、多接口实现、接口继承、接口类型派发 |
| [类型化 IR 子集](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_15_typed_subset.ort) | typed HIR 标量子集、`-t tvm`、混合数值与早返回 |
| [类型化集合迭代](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_16_typed_collections.ort) | typed List/Tuple/String、`for` 迭代、下标/`len`/相等 |
| [类型化 Set/Dict](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_17_typed_sets_dicts.ort) | typed Set/Dict 字面量、Dict 下标、`len`、深相等、`for` 迭代 |
| [类型化 ADT](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_18_typed_adts.ort) | typed 单态 ADT、构造器、`match`、递归 ADT、相等/打印 |
| [类型化泛型 ADT](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_19_typed_generic_adts.ort) | typed 泛型 enum、`Option`、构造器实参推断、匹配 |
| [类型化模块](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_20_typed_modules.ort) | 多模块 typed core、导入构造器、同名 ADT 按 module_id 区分 |
| [类型化集合表面](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_21_typed_collection_surface.ort) | `in`/`!in`、List/Dict 下标写入、切片读、Set 代数 |
| [类型化函数值](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_22_typed_function_values.ort) | 命名函数一等值、高阶参数/返回、函数容器 |
| [类型化排序](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_23_typed_list_ordering.ort) | List `+`、字典序比较、`sorted` |
| [泛型函数](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_24_generic_functions.ort) | 类型参数推断、递归泛型；动态路径擦除、typed 路径单态化 |
| [切片与排序键](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_25_slices_and_keys.ort) | 步长读写、自身替换、按实例字段稳定降序 |
| [同步周期与整数平方根](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_26_integer_math.ort) | core 以别名导入 `lcm`，精确计算大整数的平方根下界 |
| [搜索章节标题](https://github.com/fyabc/oort-lang/blob/main/examples/08_core/08_27_string_methods.ort) | 检查前后缀，返回绑定的 `find`，按码点定位分隔符 |

```bash
oort examples/08_core/08_01_core_functions.ort
```

## 跨方言边界（B1）

| 示例 | 内容 |
|---|---|
| [object 调用 core](https://github.com/fyabc/oort-lang/blob/main/examples/09_boundary/09_00_object_calls_core.ort) | `oort-object` 导入 `oort-core` 库、参数守卫、容器复制 |
| [object 调用嵌套 core](https://github.com/fyabc/oort-lang/blob/main/examples/09_boundary/09_01_object_calls_nested_core.ort) | core 库再导入 core；边界只绑定根模块导出 |
| [两种方言共用数学库](https://github.com/fyabc/oort-lang/blob/main/examples/09_boundary/09_02_shared_math.ort) | object 调用 `sqrt`，静态库用 `isqrt` 并通过 `Option[Int]` 返回剩余块数 |

```bash
oort examples/09_boundary/09_00_object_calls_core.ort
```

`core_lib.ort`、`boundary_stats.ort`、`boundary_math.ort` 是配套的
`#lang oort-core` 库，不作为独立入口运行。

## Showcase

| 示例 | 内容 |
|---|---|
| [JSON 解析/格式化 CLI](https://github.com/fyabc/oort-lang/blob/main/examples/07_showcase/07_00_json.ort) | 手写递归下降解析器、`\uXXXX`、格式化和错误退出码。直接处理 JSON 可看上面的书单示例 |

```bash
oort examples/07_showcase/07_00_json.ort examples/07_showcase/sample.json
```

## 运行

```bash
git clone https://github.com/fyabc/oort-lang.git
cd oort-lang
uv sync
uv run oort examples/03_oop/03_02_extensions.ort
```
