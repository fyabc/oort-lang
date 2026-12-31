# 标准库与宿主边界

实现对应 [OP 0012](../proposals/0012-standard-library.md) 与
[规范 08](../spec/08-stdlib.md)。

## 宿主边界

- `src/oort_lang/runtime/host.py`
  - `HostBridge` 协议：`to_host` / `from_host`；
  - `PythonHost`：`host_value` / `wrap_value`；
  - `Runtime.host` 持有当前宿主的桥接对象。
- `src/oort_lang/runtime/native.py`
  - `NativeMode`：`HOST` / `VALUE` / `CONTEXT`；
  - `NativeContext`：`call` / `truthy` / `iterate` / `binary`。
- `OortObject.host_value` 是 Python 宿主投影；容器的投影是带 memo 的深拷贝。
  用户实例、函数、模块与类型保持 Oort 对象。
- `len` 是 VALUE 模式，直接读取容器长度，不做投影。

解释器钩子（`runtime/interpreter.py`）：

- `call_value`：按可调用对象类型分派，保留调用位置诊断；
- `is_truthy`；
- `iter_values`：通过 `__iter__` 协议 drain 可迭代值（`for` 使用流式
  `open_iterator`/`iterator_next`；助手使用 `iter_values`）；见
  [06-iterators.md](06-iterators.md)；
- `apply_operator`：通过 `OortType.operators` 执行 `<` 等运算符。

## 集合助手

`runtime/stdlib/collections.py` 注册五个全局内建（CONTEXT 模式）：

- `map(iterable, callback)`
- `filter(iterable, predicate)`（`null` 谓词按 truthiness）
- `zip(*iterables)`（最短截断）
- `enumerate(iterable, start = 0)`
- `sorted(iterable, key = null, reverse = false)`（稳定、Oort `<`）

全部急切返回 List；不调用宿主投影。`sorted` 用 `functools.cmp_to_key` 与
`NativeContext.binary("<", ...)` 比较 key（或元素）。

## 原生模块

`runtime/stdlib/`：

- `errors_module.py` 提供 `application`。先校验说明和原因，再检查枚举声明和实际载荷。
  `typed_boundary.py` 从已检查的声明遍历所有分支，遇到递归引用时只检查同一声明一次。
  Python VM 与 PyO3 取得相同的类型信息。包装时再遍历实际值，拒绝可变字段。
  每个标准库实例按枚举的来源与名称复用对应的异常类型。原因直接引用已有的只读值，
  不保存宿主异常或调用栈，也不把底层错误的上下文复制到新值。
- `io_module.py` 使用 CONTEXT 模式取得查询和读写位置。`_path` 统一拒绝空串与 NUL。
  `stat` 将原始字符串交给 `os.stat`，避免 `Path` 去掉末尾分隔符。只从同一次查询提取种类与大小。
  模块创建时分配 `FileInfo` 的类型，快照只持有包装后的字段，沿用原生对象的写保护。
  `_file_error` 按错误类型和系统错误码分类。只有操作失败会产生带只读记录的 `OortOperationError`。
- `directory.py` 把文本和二进制副本写入同卷暂存目录，文件按独占模式创建。
  Windows 直接改名，POSIX 先用 `mkdir` 独占目标目录名，再以暂存目录替换本次预留的空目录。
  只把目标名冲突作为正常的 `false` 返回，源文件缺失或写入失败仍须上报。
- `path_module.py` 通过 `pathlib` 分开处理字面路径和实际路径。目录边界按解析后的路径分量比较。
- `markdown_module.py` 用 CONTEXT 模式延迟加载 `markdown_it`。只调用解析接口，递归复制标记和属性，
  使调用方能用普通字典和列表处理正文。宿主解析器对象不会进入 Oort 程序。
- `diff_module.py` 通过 HOST 模式调用 `difflib.unified_diff`，按保留换行符的行序列比较文本。
- `json_module.py` 用 CONTEXT 模式保留调用位置。编码按当前祖先路径检查循环，逐层核对字典键。
  解码在构造字典前检查重复键，再验证层数、数值和字符串并包装到当前运行时。
- `math_module.py`：常量与数学函数，HOST 模式，Bool/非数字被拒绝；
- `os_module.py`：`args`（List 值）、`script`（String/null）与 `exit`
  （HOST 模式，抛 `SystemExit`）；参数来自 `ASTInterpreter.script_args` /
  `script_path`，由 `Compiler` 从 CLI 注入；
- `result_module.py` 用 `NativeContext.call` 执行一次回调。只在这次调用周围捕获
  `OortOperationError`，将独立的错误记录装入 `Err`。正常返回的 Oort 值直接装入 `Ok`，
  保留对象身份。两个分支共用模块初始化时创建的同一个 `OortType`。
  文件操作在失败时把可用的起止坐标复制到不可变的 `SourceSpan`。列号在内部从 0 开始，对脚本从 1 开始。
  `propagate` 用 CONTEXT 模式取得调用位置并检查载荷来源。单参数复用原 `OperationFailure`，
  双参数调用复制已有条目的引用，追加一条不可变的 `ErrorContext`。两者都创建新的传播异常。
  脚本首次读取 `contexts` 时才把记录包装成只读元组和原生对象。未捕获时，备注和主错误一起输出，
  无需开启 INFO 级调用跟踪。
  记录不引用旧异常、栈帧或词法单元，也无需用操作名猜测调用的长度。
  若报告时源码已不可读或缺少对应行，诊断仍保留原位置和消息，省略源码片段。
- `string_module.py`：字符串函数（含 `ord`/`chr`），HOST 模式，显式类型检查；
- `__init__.py` 的 `STANDARD_MODULES` 按完整路径登记模块。正式表包含 10 个纯宿主模块和 1 个混合模块。

## 标准库解析和初始化

`runtime/modules.py` 的 `resolve_module` 在文件路径规范化之前区分标准库和文件。core 检查、typed 链接、DSL 和 object 共用这一步。
`source/module_name.py` 统一提取默认绑定名。文件另有缓存，`./std/math` 可以与 `std/math` 共存。

| 登记类型 | 解析与执行 |
| --- | --- |
| `StandardModule` | 记录方言与工厂。实际初始化时才调用工厂 |
| `SourceModule` | 按 [OP 0041](../proposals/0041-source-stdlib.md) 读取一份资源，检查定义与签名，同一次编译共用检查结果 |
| `MixedModule` | 在一个路径下组合一份宿主清单和一份源码登记。解析时先验证两份清单，禁止重复名与跨来源覆盖 |

`std/math` 使用 `MixedModule`，`math_module.py` 提供宿主清单和工厂，`math.ort` 随包分发。[混合模块](../design/29-mixed-stdlib.md#s1d-混合模块验证)的宿主函数和常量仅对 object 可见，源码函数两种方言共用。

- core 检查器保留不可见的宿主名字用于诊断。typed 链接只接收源码登记，擦除执行只发布清单中的函数。
  函数闭包保留原来的预置环境，`Some` 等内部名字不随模块导出。两条路径都不调用宿主工厂。
- object 在执行入口和依赖的顶层语句前准备整个可见模块。仅按名导入宿主常量也要检查源码与执行器。
  初始化时，`ModuleLoader` 在独立环境中核对源码函数和宿主导出的名字、种类与只读绑定，全部成功后才发布。
  混合模块初始化失败后，同一加载器拒绝再次初始化，避免重复宿主副作用。
- 标准库实例按会话、方言与规范路径隔离。别名、按名导入和重复依赖引用同一实例。typed 产物仍沿用源码模块身份。

## 整数数学函数

`runtime/stdlib/math.ort` 的 `gcd` 先取绝对值，再用余数递推。`lcm` 先处理零，之后除以本模块的 `gcd` 再乘，
最后取绝对值。`isqrt` 先处理负数、0 和 1。对更大的整数从 `n` 开始做整数牛顿迭代，下一步不再减小时返回当前值。
例如 15 的候选值会从 3 回到 4，若只等相等就不会终止。全程不经过宿主浮点函数。

## String 默认方法

`runtime/stdlib/string_module.py` 的 `CORE_METHODS` 描述三个闭包工厂，名称同时用于建立 object 默认表。
object 与 `std/string` 复用同一组宿主函数，查找顺序见[扩展方法](07-extensions.md)。
core 只在使用时检查 `string_methods.ort`，复用本次编译的资源快照。它没有公开导入名。

检查器把选中的工厂保存在 `Attribute.core_method` 中。解释器与 HIR 都将接收者值传给该工厂。
这样从函数中返回的方法也能保留原接收者。工厂不能引用调用模块可能遮蔽的全局名字，检查工厂自身时禁用默认方法解析。
typed 缓存按模块加入检查时的资源摘要，避免链接时重读文件得到另一份内容。详见[兼容性验证](../design/28-builtin-methods.md#m3-兼容性与交付)。

## 测试

- `tests/integration/test_string_methods.py` 覆盖两种方言的公开默认表、绑定值、跨模块调用与资源更新。

- `tests/integration/test_integer_math.py` 核对[整数契约](../spec/08-stdlib.md#math)、两种边界执行器、旧宿主接口、缓存与产物。
- `scripts/check_source_package.py` 验证普通包和隔离样例包在无 Rust 扩展的只读安装中能运行，并检查显式指定缺失执行器和损坏资源的诊断。

- `tests/unit/runtime/test_host_boundary.py`：投影、别名、循环、`len`；
- `test_collection_builtins.py`：五个助手的语义与错误；
- `test_math_string_modules.py`：数学/字符串 API 与错误；
- `test_native_modules.py`：导入、from-import、优先级、缓存；
- `test_io_os_modules.py`：文件读写、参数、退出码与 `ord`/`chr`；
- `test_runtime_errors.py` 和 `test_result_module.py` 验证错误分类、保护范围、结果身份和重新传播。
- `test_json_example.py`：JSON showcase 的文件输入与错误退出；
- `examples/05_stdlib/`、`examples/07_showcase/` 与 `benchmarks/test_stdlib.py`。
