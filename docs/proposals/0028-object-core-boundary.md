# OP 0028: object → core 跨方言边界

- **状态**：Implemented（单向函数调用，B1 / B3）
- **作者**：Oort 设计讨论
- **创建日期**：2026-11-23
- **相关**：[OP 0001](0001-feature-layers-and-dialects.md)、[OP 0006](0006-modules-and-imports.md)、[OP 0017](0017-oort-core-thin-probe.md)、[design 17](../design/17-boundary-ffi.md)

> 后续变更见 [OP 0034](0034-container-contracts.md)（core 集合不变型已实现，跨方言共享待实现）。下文的容器复制规则仍适用于当前 B1 / B3。

## 摘要

[OP 0045](0045-overload-dispatch.md#错误与副作用)规定将一组封闭签名作为一个动态可调用对象导出。
现有边界仍只核对单个签名，参数与返回值的错误归责不变。

允许 `oort-object` 模块导入并调用 `oort-core` 库，同时继续拒绝
`oort-core` 导入或回调 `oort-object`。边界负责类型守卫、值复制、ADT
名义身份、错误归责和模块执行；它不是 C FFI，也不提供回调或类/接口边界。

当前行为见 [Spec 07](../spec/07-modules.md#跨方言函数调用)，支持范围见
[Spec 06](../spec/06-conformance.md) 和 [Spec 11](../spec/11-core-probe.md)。
两个后端共用 `tests/integration/test_boundary.py`。

## 动机

- 动态脚本适合 agent 编排和快速迭代；静态 core 适合工具、数值和库；
- 提案提出前，模块规则禁止所有跨方言导入，动态脚本无法复用已检查的静态库。
- B1 验证了单向调用的可行性。把值复制、守卫和错误归属写入规范后，
  更换执行后端时可以用同一套测试检查行为。

## 设计

### 语法与方向

```oort
# main.ort: oort-object
from "./mathlib" import add
import "./mathlib"

print(add(1, 2))
print(mathlib.add(3, 4))
```

- 允许 object → core；
- 继续拒绝 core → object；
- 允许 core 模块继续导入其他 core 模块（P1 linker）；
- 禁止的导入方向在编译或加载时报告，动态实参在调用时检查。

### 值映射

| 动态值 | core 类型 | 规则 |
|---|---|---|
| `Int`/`Float`/`Bool` | 对应标量 | 运行时守卫 |
| `String` | `String` | 不可变，可共享 |
| `List`/`Tuple`/`Set`/`Dict` | 对应容器 | 递归守卫 + 边界复制 |
| ADT | 对应 ADT | 按 `(origin, name, args)` 守卫；容器复制 |
| `null` | `Unit` | core→动态映射为 null；反向传 null 到非 Unit 报错 |
| 函数值 | — | core 导出函数可包装为动态 callable；动态函数不能传入 core |
| 类/接口实例 | — | 初始拒绝 |

### 错误与 blame

业务 `Err` 按普通 ADT 返回，适用上表的名义身份与复制规则。object 可以把其中的非泛型、递归不可变业务枚举包装为[应用异常值](../spec/08-stdlib.md#errors)，也可以将 `detail` 传回接受该枚举的 core 函数。异常本身的跨方言展开留给 [OP 0035 的 F5](0035-object-error-model.md#6-兼容性与实现顺序)。F4a 只为进入 core 前的参数数量和类型失败登记调用处的 Fault。core 内部失败、转换失败和返回检查继续报告原诊断。Rust 诊断文本可以帮助定位，不能决定可捕获性。

同一个 object 入口直接和间接导入某个 core 文件时，两次链接使用共同的入口目录计算模块 ID。守卫和相等比较还会核对源文件声明身份，包括类型实参里的枚举，避免把两个目录下的同名文件混为一谈。源文件路径只在当前进程内使用，不写入字节码。

- 参数守卫失败归责动态调用方，包含 core 函数名、参数位置、期望/实际类型；
- core 内部错误按 core 源码位置传播；
- 不允许隐式数值转换；
- 边界诊断使用 Oort 类型名和源码位置。

### 回调与类

第一阶段明确不支持：

- core 接收动态 lambda/闭包；
- core 调用 object；
- 类/接口实例跨边界；
- 跨方言共享可变对象图。

现有 API 可用集合批处理函数。迭代器句柄以及 `Dynamic` 契约留待后续设计。

### 模块与初始化

- object 导入 core 模块时编译其 checked AST 为 typed 字节码；
- core 依赖先链接，执行根模块的初始化代码。重复导入复用已初始化的模块；
- 该路径拒绝顶层 `val`/`var`、类和接口声明；
- 导出函数在模块初始化后包装为动态 callable。

## 正交性检查

- **类型系统**：使用 core 已检查签名；动态侧不做静态类型推断。
- **对象模型**：类/接口暂不进入边界，避免对象图/生命周期问题。
- **函数**：动态函数不能进入 core，避免回调生命周期。
- **模块**：复用 OP 0006 的路径/缓存/初始化规则；仅方向不同。
- **性能**：B1 不设门禁；B3 单独测量 Rust typed 边界和复制成本。

## 替代方案

1. **继续双向拒绝**：实现简单，但失去脚本调用 core 库的核心价值。
2. **双向立即开放**：需要 `Dynamic`、契约、回调生命周期和 blame，范围过大。
3. **只通过 C ABI/JSON**：失去共享 ADT/错误/模块语义，边界更重。
4. **统一动态/静态运行时**：长期方向，但不是 B1 的语义原型。

## 向后兼容

- 旧行为“object 导入 core 一律拒绝”被改变；
- core 导入 object 仍拒绝；
- 现有 object/object、core/core 导入不变；
- 这是**方向性新能力**，不是默认关闭的方言开关。

## 实施阶段与范围

1. **B1（已完成原型）**：Python typed VM、守卫、容器/ADT 复制、模块缓存。
2. **B2**。库覆盖包括集合与 ADT，类边界另行设计。
3. **B3（已实现）**。可选 Rust typed 边界的选型见 [Design 17](../design/17-boundary-ffi.md#83-b3-进程内-rust-边界)。
4. **B4**：C FFI profile（独立规范）。

## 后续问题（不计入本提案的单向函数调用范围）

- 类/接口实例的边界表示（opaque handle、访问器、包装类）；
- 动态函数/回调何时开放；
- 容器零拷贝/COW 与统一 GC 的关系；
- 导出函数值、方法引用、ADT 构造器的动态侧表示；
- core 模块顶层副作用与初始化失败的动态错误映射。
