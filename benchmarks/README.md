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

先提交版本号、实现和依赖变更。在同一干净检出中构建 Rust 程序并采集两份 JSON。
检查 `git status --short`，尤其注意未跟踪的源码和旧的构建产物。尽量使用独立检出，在安静的机器上串行测量。
[参考套件](reference/README.md)需要 Python、Node、Ruby、Lua 和 Rust VM。

```bash
cargo build --manifest-path rust/Cargo.toml --locked --release --bin oort-vm
uv run --frozen pytest benchmarks/ --benchmark-json=benchmark.json -q
uv run --frozen python benchmarks/reference/run.py --repeat 5 --runtime oort --runtime oort-vm --runtime oort-rust --runtime python --runtime node --runtime ruby --runtime lua --json > reference.json
# 采集完成后再向 history.json 追加发布里程碑
uv run --frozen python benchmarks/report.py --benchmark benchmark.json --reference reference.json
uv run --frozen python benchmarks/report.py --benchmark benchmark.json --reference reference.json --check
```

make 等价目标：`benchmark-json`、`benchmark-reference-json`、
`benchmark-report`、`benchmark-report-check`。只手工维护 `history.json` 中的里程碑。
将报告和里程碑作为后续提交，保留两份原始 JSON 供本地复验。

生成与 `--check` 都核对采集时的 `commit_info`。两个提交 ID 必须完整且相同，
两边的 `dirty` 都必须是 `false`。Git 检查覆盖已跟踪文件的暂存与未暂存修改。
参考套件还会比较运行前后的状态。生成报告时更新里程碑或报告本身不会影响原始测量。
旧 JSON 缺失来源时，正式快照需要重新采集。

本地实验可用 `--allow-dirty --output local.md`，报告会标明实验性质，禁止写入正式的
`benchmarks/RESULTS.md`。例如：

```bash
uv run --frozen python benchmarks/report.py --benchmark benchmark.json --reference reference.json --allow-dirty --output local.md
```

类型化路径单独生成，追加或替换 RESULTS 第 6 节。已退役的 M2 解释器只在读取
包含该项的历史数据时展示。该节不进入门禁。

```bash
uv run python benchmarks/typed_run.py --repeat 5 --json > typed.json
uv run python benchmarks/typed_report.py --typed typed.json
```

## 回退复验

发现明显回退时，先核对样例、计时范围、构建方式和运行时版本。把旧版记为 A、新版记为 B。
在同一机器上按 A、B、B、A 交替运行相同用例，每次单独保存 JSON，比较各次中位数。
如果两轮差异方向和幅度都稳定，再缩小到具体提交。公开结果要同时保留异常值、复测条件和结论范围。

### 0.7.0 动态 VM 复验

最初的发布快照记录了 `255eba3+dirty`。其中 fib(15) 的耗时从 0.6.0 的 29.43 ms
升至 54.07 ms。两次历史快照采集于不同日期，单凭这两个数值无法确定原因。

2026-12-30，在同一台 Windows 11、Ryzen 7 5800H、CPython 3.12.12 机器上，
分别从 `v0.6.0`（`3f5775f`）和 `v0.7.0`（`7bad2c8`）的干净检出加载对应源码。
每次用独立进程运行 `benchmarks/test_vm.py`，核对提交和 `dirty=false`。
下表为 Python 动态 VM 各次运行的中位数，单位为毫秒。

| 负载 | A 旧版 | B 新版 | B 新版 | A 旧版 |
|---|---:|---:|---:|---:|
| fib(15) | 32.55 | 31.93 | 30.88 | 30.81 |
| loop 10000 | 75.45 | 72.96 | 71.26 | 70.50 |
| method dispatch (5000) | 120.03 | 120.21 | 124.56 | 126.54 |

三项都没有复现方向稳定的大幅回退。原快照异常的原因仍未确定。
这一结论只覆盖这三个动态 VM 负载。[当前完整快照](RESULTS.md)另行采集，
历史表保留最初的读数。

完整复测直接运行 `v0.7.0` 标签中的代码。该版参考套件尚未记录 Git 状态，
复测时由外层脚本在采集前后核对提交和工作树，并把来源写入参考 JSON。
后续采集由 `reference/run.py` 自动记录。

### 0.8.0 动态 VM 复验

2026-12-31，在同一台 Windows 11、Ryzen 7 5800H、CPython 3.12.12 机器上，
分别加载 0.7.0 发布 wheel（A）和 `3c671ef` 构建的 0.8.0 候选 wheel（B）。
每版用一个独立进程，统一用 `3c671ef` 的 `benchmarks/test_vm.py` 构造输入，
各自编译并预热一次。每轮按表中顺序重复 10 次，只计 `vm.run`。第二轮重启两个进程。
每格为各版 20 次运行的中位数，单位为毫秒，括号内为 B 相对 A 的耗时变化。

| 负载 | ABBA 旧版 | ABBA 新版 | BAAB 旧版 | BAAB 新版 |
|---|---:|---:|---:|---:|
| fib(15) | 33.16 | 30.68（−7.5%） | 33.29 | 30.02（−9.8%） |
| loop 10000 | 72.79 | 75.30（+3.4%） | 69.93 | 72.36（+3.5%） |
| method dispatch (5000) | 124.04 | 104.49（−15.8%） | 119.54 | 108.11（−9.6%） |

两轮中 loop 耗时均有小幅增加，fib 和方法分派耗时均下降。数据仅覆盖上述三项，
尚未定位具体原因。[完整快照](RESULTS.md)另行采集，其中倍数以同版树遍历解释器为基准。

## 专项诊断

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

### 类型化 VM 吞吐与堆分配

从仓库根目录构建两个独立的 release 程序，确保计时期间没有分配计数器。
每次修改 Rust VM 后重新构建。Python 驱动每次从源码编译两个临时 bundle。

```bash
cargo build --manifest-path rust/Cargo.toml --locked --release --example typed_perf --example typed_heap
uv run --frozen python benchmarks/throughput.py --rows 200000 --repeat 5
```

加 `--json` 可保存每轮纳秒数、每条记录的中位耗时、校验和及分配数据。仅作本地诊断，
不向 CI 引入计时门禁。每个算例先预热一次，整轮计时一次，排除编译、加载、绑定、
输入构造和进程启动。每轮必须通过结果校验，缺行、重复行或校验和不符都会使脚本失败。

| 分类算例 | 计时范围 |
|---|---|
| `python.scalar` / `vm.scalar` | 宿主遍历预构造的参数对，逐条调用 `classify` 并累加返回值 |
| `python.batch` / `vm.batch` | 一次传入两个等长浮点列表，函数内用下标遍历并累加。VM 包含输入复制 |
| `vm.resident` | 事先将相同两列存入 VM 全局槽，计时调用同一个批量函数 |
| `vm.constant` / `vm.ingest` | 逐条调用常量函数，或整批传入两列只取长度。两者仍含调用及返回开销 |
| `vm.scan` | 遍历已预载的两列，每行只比较两个浮点数并累加判断结果 |
| `native.classify` | 原生 Rust 在两列切片上调用相同的分类规则并求和 |

[其他算例](../rust/oort-vm/examples/throughput.ort)在一次调用内计算 1 到 n 的和，
区分整数、浮点、普通函数、固定深度递归、捕获闭包、方法和单构造器 ADT。
Python 用带槽的数据类和模式匹配模拟 ADT。原生 Rust 使用机器整数，允许编译器内联
和消除临时对象，循环用 `black_box` 防止求和被整个折叠。只比较这里的有界输入。

`typed_heap` 预热后另跑一轮，统计 Rust 全局分配器的成功分配和重分配次数，
以及相对调用前的最大存活请求字节增量。计数包含宿主适配层。预载数据、已复用的帧、
进程驻留内存及 CPython 堆均不计入增量。零增量仍可能持有大量常驻数据。

### 独立 GC 原型

在仓库根目录运行。脚本用 Cargo 自动构建两个 release 版本的 `gc_lab`，不需要 Python 扩展。

```bash
uv run --frozen python benchmarks/gc_lab.py
uv run --frozen python benchmarks/gc_lab.py --repeat 3 --json
```

这是 [Design 22 第 5.4 节](../docs/design/22-gc-roots-safepoints.md#54-回收暂停与实例内存)
的独立实验，不加载字节码。每种配置默认运行三个独立进程。普通构建测 `Store::collect`
的墙钟时间，`gc-lab-heap` 构建复用 `typed_heap` 的分配计数器。两边校验对象规模、
回收总数和槽表容量。内存组还核对各进程结果是否一致。

- **暂停**。每组先收集一次，再预热五次，随后记录 100 次完整回收。汇总所有进程的热样本，
  按最近秩计算 p50、p95、p99。JSON 的 `runs` 保留每个进程的首次、热样本和清空根后的耗时，单位 ns。
- **内存**。`peak` 覆盖实例生命周期，`hot_peak` 只覆盖热样本及其补充分配，
  `hot_live` 是最后一次热回收后的存量，`idle` 是解除所有根并回收后的存量，
  `after_drop` 是销毁实例后的净增量。均相对创建实例前，以请求字节计。`table_bytes`
  单列最终槽表与空闲表容量，已包含在 `idle` 中。`allocations` 统计成功分配与重分配次数。
- **残留**。`drop` 记录直接销毁和先清扫再销毁两组分别在第 1、100、1,000 次后的净增字节。
  验证不依赖时间阈值。原始 JSON 留在本机。

#### 共享堆与分堆对照

```bash
uv run --frozen python benchmarks/gc_lab.py --layouts
uv run --frozen python benchmarks/gc_lab.py --layouts --repeat 3 --json
```

使用同一 Store 内的两种布局运行小负载、同步突发和错峰突发。突发组另测一次显式缩表。
详细负载及限制见 [Design 22 第 5.5 节](../docs/design/22-gc-roots-safepoints.md#55-共享堆与分堆)。
脚本逐项核对输入批次、回收总数和存活对象校验和。每个实例同时计入所有分配区的内存。

- `burst_tables`、`trimmed_tables` 和 `hot_tables` 分别为突发结束、可选缩表之后和小负载预热后的表容量，单位 B。
- `runs` 中的 `burst_ns` 和 `trim_ns` 单列突发回收和显式缩表耗时。暂停分位数只统计回落后的小负载。
- 两种布局在撤掉最后一个根后都要收回跨方言环，并在实例销毁后回到内存基线。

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

对同一份已校验的浮点列表，`echo_guards` 单测输入和输出的 Python 类型检查。
`consume_unguarded` 接收列表并返回长度，`emit_unguarded` 返回预先保存的列表，
`echo_unguarded` 测完整往返。这三项仅在基准内部跳过 Python 桩的守卫，
仍包含转换和一次 VM 调用。各项独立采样，不能直接相加。正常调用的守卫保持开启。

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
