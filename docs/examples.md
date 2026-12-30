# 示例

示例源码位于仓库的 [`examples/`](https://github.com/fyabc/oort-lang/tree/main/examples)
目录；每个文件都可以直接用 `oort <file>.ort` 运行。

## 基础

| 示例 | 内容 |
|---|---|
| [Hello, world](https://github.com/fyabc/oort-lang/blob/main/examples/00_basic/00_00_hello_world.ort) | 最小程序与 `print` |
| [控制流](https://github.com/fyabc/oort-lang/blob/main/examples/00_basic/00_01_control_flow.ort) | `if` / `while` / `for` |
| [方言指令](https://github.com/fyabc/oort-lang/blob/main/examples/00_basic/00_02_lang_directive.ort) | `#lang oort-object` |

## 函数与参数

| 示例 | 内容 |
|---|---|
| [斐波那契](https://github.com/fyabc/oort-lang/blob/main/examples/01_functions/01_00_fibonacci.ort) | 递归与计时 |
| [尾随块调用](https://github.com/fyabc/oort-lang/blob/main/examples/01_functions/01_01_call_with_block.ort) | `&block` 与 lambda |
| [闭包](https://github.com/fyabc/oort-lang/blob/main/examples/01_functions/01_02_closure.ort) | 捕获变量绑定 |
| [参数绑定](https://github.com/fyabc/oort-lang/blob/main/examples/01_functions/01_03_parameters.ort) | 默认值、关键字、变长与块参数 |

## 容器与迭代

| 示例 | 内容 |
|---|---|
| [容器字面量](https://github.com/fyabc/oort-lang/blob/main/examples/02_collections/02_00_literals.ort) | List / Tuple / Dict / Set、切片 |
| [for 循环](https://github.com/fyabc/oort-lang/blob/main/examples/02_collections/02_01_for_loop.ort) | 解包与字典遍历 |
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
| [集合助手](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_00_collections.ort) | `map` / `filter` / `sorted` / `zip` |
| [math 与 string](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_01_math_string.ort) | 原生标准库模块 |
| [逐个检查文本文件](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_02_result_attempt.ort) | `result.attempt` 让批处理在读取失败后继续 |
| [分别处理读取成功和失败](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_03_result_match.ort) | `match` 用守卫区分空文件和非空文件，报告读取失败后继续 |
| [查询文件信息](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_04_file_info.ort) | `io.stat` 查看种类和字节数，跳过缺失路径，其他操作错误按原位置传播 |
| [逐份读取原稿](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_05_try_catch.ort) | 用 `try/catch` 包装读取错误，报告原因后继续下一份 |
| [区分可选原稿缺失和其他错误](https://github.com/fyabc/oort-lang/blob/main/examples/05_stdlib/05_06_catch_guards.ort) | 用 `catch` 守卫跳过缺失的原稿，其他错误记录后用 `throw` 原样重抛 |

## `oort-core` 薄探针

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

```bash
oort examples/08_core/08_01_core_functions.ort
```

## 跨方言边界（B1）

| 示例 | 内容 |
|---|---|
| [object 调用 core](https://github.com/fyabc/oort-lang/blob/main/examples/09_boundary/09_00_object_calls_core.ort) | `oort-object` 导入 `oort-core` 库、参数守卫、容器复制 |
| [object 调用嵌套 core](https://github.com/fyabc/oort-lang/blob/main/examples/09_boundary/09_01_object_calls_nested_core.ort) | core 库再导入 core；边界只绑定根模块导出 |

```bash
oort examples/09_boundary/09_00_object_calls_core.ort
```

`core_lib.ort`、`boundary_stats.ort`、`boundary_math.ort` 是配套的
`#lang oort-core` 库，不作为独立入口运行。

## Showcase

| 示例 | 内容 |
|---|---|
| [JSON 解析/格式化 CLI](https://github.com/fyabc/oort-lang/blob/main/examples/07_showcase/07_00_json.ort) | `io` / `os`、递归下降解析、`\uXXXX`、pretty-print、错误退出码 |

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
