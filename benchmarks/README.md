# 基准测试

基准套件使用 [pytest-benchmark](https://pytest-benchmark.readthedocs.io/)，
并走真实的编译流水线，而不是简化过的测试桩。

> 当前基线、VM/解释器对比与跨语言参考统一记录在
> [RESULTS.md](RESULTS.md)。本文件只讲运行方式、统计规则与 profiling。

| 文件 | 层级 | 覆盖内容 |
|------|------|---------|
| `test_micro.py` | 微基准 | 算术、局部变量、调用、属性、下标、字典 |
| `test_macro.py` | 宏基准 | 递归、循环、方法分派 |
| `test_stdlib.py` | 宏/微基准 | map/filter/sorted/zip/enumerate、字符串 join、宿主投影与 `len` |
| `test_iterators.py` | 宏/微基准 | 内置容器循环、用户 `__iter__` 闭包、无限迭代器 + `break` |
| `test_startup.py` | 启动 | 编译器/运行时构造、空程序 |
| `test_memory.py` | 内存 | 运行时与程序的峰值分配上限 |
| `test_ast_interpreter.py` | 宏基准 | 历史 Fibonacci 基线 |
| `test_vm.py` | 宏基准 | 同一 HIR 支持程序在解释器与字节码 VM 上的对比 |

## 运行

```bash
uv run pytest benchmarks/ -q
uv run pytest benchmarks/ --benchmark-json=benchmark.json -q
```

`bench_utils.compile_program` 只做一次解析、解析绑定并构造解释器；
微/宏基准随后只测 `interpreter.run(ast)`。启动测试单独测量构造过程，
编译期开销由启动/空程序基准覆盖，不混入每次微基准数字。

宿主边界有两类成本：每次调用的模式分派，以及 HOST 模式原生函数在
`HostBridge.to_host` 中的深拷贝。集合助手使用 CONTEXT 模式，不做投影；
`len` 使用 VALUE 模式，直接读取 Oort 容器。`test_stdlib.py` 为每条路径保留
基准（大嵌套列表上的 `len`、字符串 join、列表相等），供下一次宿主边界重构
对照。

迭代器协议有两类成本：内置容器会为快照分配一个原生迭代器；用户
`__iter__` 闭包会回调解释器，并在每一步分配一个 `(value, valid)` Tuple。
`test_iterators.py` 分别为内置路径、用户闭包和由 `break` 终止的无限迭代器
保留基准；不要声称树遍历解释器没有每步分配。

## 回归跟踪

`.github/workflows/benchmark.yml` 在推送到 `main` 和手动触发时运行，写出
`benchmark.json`，并用
[github-action-benchmark](https://github.com/benchmark-action/github-action-benchmark)
保存历史。相对历史回退达到 150% 时告警。PR 默认不写历史（fork 的 PR 无法
推送基准结果）。

跨语言数字**不进入** CI 或历史存储：不同运行时、JIT 预热和程序语义会让结果
不稳定且容易误读。它们只作为 P4 性能预算的可选手工校准，结果见
[RESULTS.md](RESULTS.md#3-跨语言参考仅手动不进入-ci)。主对比始终是 Oort
树遍历解释器 vs. Oort VM 上的同一程序。

本地比较时，在安静机器上保存基线后对比：

```bash
uv run pytest benchmarks/ --benchmark-json=baseline.json -q
# 修改后
uv run pytest benchmarks/ --benchmark-json=current.json \
  --benchmark-compare=baseline.json --benchmark-compare-fail=median:10% -q
```

## 结果报告生成

当前结果不手工维护。先产生机器可读输入，再由生成器写出
[RESULTS.md](RESULTS.md)：

```bash
uv run pytest benchmarks/ --benchmark-json=benchmark.json -q
uv run python benchmarks/reference/run.py --repeat 5 --json > reference.json
uv run python benchmarks/report.py --benchmark benchmark.json --reference reference.json
# 验证已提交 RESULTS 是否漂移
uv run python benchmarks/report.py --benchmark benchmark.json --reference reference.json --check
```

make 等价目标：`benchmark-json`、`benchmark-reference-json`、
`benchmark-report`、`benchmark-report-check`。生成器只读取 JSON；只有
`history.json` 的历史里程碑元数据是人工维护的。

类型化路径（M2–M4）单独生成，追加/替换 RESULTS 第 6 节；该节不进入门禁：

```bash
uv run python benchmarks/typed_run.py --repeat 5 --json > typed.json
uv run python benchmarks/typed_report.py --typed typed.json
```

### 静态库 vs 动态库（诊断）

`benchmarks/boundary_run.py` 对比同一个库的四种路径：动态库（Python VM）、
静态库（Python typed VM）、静态库（Rust typed VM），以及 object→core 的 B1
边界。Python 路径在进程内计时（编译 + 执行），B1 包含守卫与容器深拷贝；这是
研究诊断，不进入 CI，也不作为性能门禁。

```bash
uv run python benchmarks/boundary_run.py --repeat 3
uv run python benchmarks/boundary_run.py --repeat 3 --json
```

### Rust 宿主调用（诊断）

```bash
uv run --frozen python benchmarks/boundary_run.py --embed --repeat 5 --json
```

单独编译 `rust/oort-vm/examples/rules.ort`，由 release 模式下的 Rust 宿主校验结果并计时。
每轮记录每次操作的平均纳秒数，报告各轮中位数。排除编译、读盘、启动、输入构造和结果释放。
`load`、`initialize`、`bind` 分开计时，`first` 在新实例绑定后测首次分类，
`hot` 复用同一实例和句柄，`windows_12` 测十二个月的窗口计算。
`echo_empty`、`echo_12` 和 `echo_1024` 对比不同长度浮点列表的往返开销，
包含调度、类型检查和双向复制。与上面的端到端数据分开解读。

### Python 与 Rust 的 object → core 调用

按 [B3 实现笔记](../docs/implementation/10-typed-backend.md#b3-进程内-rust-边界) 构建扩展并设置 `PYTHONPATH`，然后运行

```bash
uv run --frozen python benchmarks/boundary_run.py --b3 --repeat 5 --check
```

两端使用同一份预编译规则和预构造的对象侧参数。计时包括已绑定的动态桩、参数与
返回值检查、复制、执行和结果封装，不含编译、模块初始化及外部驱动循环的字节码解释。
报告各轮单次平均耗时的中位数，单位 µs。`--check` 是手动相对性能门禁，
整数加法和 12 个月窗口计算两项的 Rust 耗时都须小于 Python typed VM。
分类和 1024 项浮点列表原样返回另列供诊断。默认四路径模式仍固定用 Python 测 B1。

### 编译缓存冷/热（诊断）

`benchmarks/cache_run.py` 对若干 typed 示例和一个自动生成的多模块程序
（默认 32 个库模块 + 1 个入口）测量 `-t tvm` 在空缓存与热缓存下的端到端
耗时。解析与类型检查仍每次执行，所以加速只反映 lowering、typed 字节码与
链接的缓存命中；`cold#`/`warm#` 列直接显示实际编译的 artifact 数。不进入 CI。

```bash
uv run --frozen python benchmarks/cache_run.py --repeat 5
uv run --frozen python benchmarks/cache_run.py --repeat 5 --modules 48
uv run --frozen python benchmarks/cache_run.py --repeat 5 --json
```

## 性能分析

基准告诉我们*是否*回退；profiler 告诉我们*在哪里*回退。

```bash
# 单程序热函数（cProfile，默认只看 oort_lang 帧；--repeat 计时）
uv run --frozen python scripts/profile_run.py -c 'fib(18)' -t vm --top 15

# 宏基准套件的采样 profile
uvx py-spy record -o profile.svg -- uv run pytest benchmarks/test_macro.py -q

# 行级 CPU + 内存归因
uvx scalene --cli --reduced-profile benchmarks/test_macro.py

# 内存套件的分配追踪
uvx memray run -o memory.bin -m pytest benchmarks/test_memory.py -q
uvx memray flamegraph memory.bin
```

不要提交生成的 profile 或 benchmark JSON 文件。
