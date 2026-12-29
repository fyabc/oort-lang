# 基准结果（当前快照）

> 本文件由 `benchmarks/report.py` 从机器可读结果生成，请勿手改数字。
> 手工维护的只有 `benchmarks/history.json` 的历史里程碑元数据。
> 快照日期（UTC）：2026-12-29<br>
> 提交：`7bad2c8`<br>
> 环境：AMD Ryzen 7 5800H with Radeon Graphics / Windows 11 / Python 3.12.12<br>
> 版本：Oort 0.7.0

本文件是 Oort **当前结果的唯一人工入口**。运行方式、统计规则与 profiling
见 [README.md](README.md)；跨语言套件的 caveat 见
[reference/README.md](reference/README.md)；长期趋势由 GitHub Actions 的
benchmark 工作流维护。

完整采集和复验步骤见[基准说明](README.md#结果报告生成)。

```bash
cargo build --manifest-path rust/Cargo.toml --locked --release --bin oort-vm
uv run --frozen pytest benchmarks/ -q --benchmark-json=benchmark.json
uv run --frozen python benchmarks/reference/run.py --repeat 5 --runtime oort --runtime oort-vm --runtime oort-rust --runtime python --runtime node --runtime ruby --runtime lua --json > reference.json
uv run --frozen python benchmarks/report.py --benchmark benchmark.json --reference reference.json
```

## 1. pytest-benchmark 当前结果

中位数；微/宏基准只测 `interpreter.run(ast)`，启动与编译构造成本单独测量。

### 微基准

| 基准 | 中位数 |
|---|---:|
| arithmetic | 0.051 ms |
| variable lookup | 0.052 ms |
| function call | 0.038 ms |
| attribute | 0.072 ms |
| index | 0.029 ms |
| dict | 0.022 ms |
| closure | 0.051 ms |
| class instantiation | 0.060 ms |

### 宏基准

| 基准 | 中位数 |
|---|---:|
| recursion fib(10) | 79.56 ms |
| recursion fib(20) | 1443.0 ms |
| fibonacci (fib 10) | 14.58 ms |
| loop (1000) | 17.60 ms |
| method dispatch (1000) | 35.58 ms |

### 标准库与宿主边界

| 基准 | 中位数 |
|---|---:|
| map | 26.95 ms |
| filter | 34.63 ms |
| sorted | 2.92 ms |
| zip + enumerate | 6.18 ms |
| string join | 19.57 ms |
| host list equality projection | 2.65 ms |
| host `len` without projection | 0.035 ms |

### 迭代器

| 基准 | 中位数 |
|---|---:|
| builtin loop | 23.29 ms |
| user closure | 78.53 ms |
| infinite + break | 45.33 ms |

### 扩展方法/运算符

| 基准 | 中位数 |
|---|---:|
| member call | 78.04 ms |
| method call | 83.98 ms |
| operator call | 79.94 ms |

### 启动与编译

| 基准 | 中位数 |
|---|---:|
| compiler construction | 0.731 ms |
| empty program | 2.42 ms |
| empty program (vm) | 3.53 ms |
| runtime construction | 0.275 ms |
| HIR lowering (empty) | 0.018 ms |
| HIR lowering (fib) | 0.183 ms |
| bytecode compile (empty) | 0.018 ms |
| bytecode compile (fib) | 0.187 ms |

### 内存上限

- `Runtime` 峰值分配 < 32 MiB；
- 典型 1000 次循环程序峰值分配 < 16 MiB。

## 2. VM vs 树遍历解释器

同一 HIR 支持程序、同机、中位数：

| 基准 | 树遍历解释器 | 字节码 VM | 加速 |
|---|---:|---:|---:|
| fib(15) | 123.6 ms | 36.18 ms | **3.41×** |
| loop 10000 | 166.6 ms | 85.83 ms | **1.94×** |
| method dispatch (5000) | 232.7 ms | 156.3 ms | **1.49×** |

完整子集进入 VM 后的当前结论见下方历史表；目标与预算见
`docs/design/08-performance-benchmarking.md`。

## 3. 跨语言参考（仅手动，不进入 CI）

`exec` 为单次 workload 内部计时；`startup` 为空程序进程实际耗时：

| 运行时 | fib(20) | loop 20000 | methods 5000 | 启动 |
|---|---:|---:|---:|---:|
| Oort 树遍历 0.7.0 | 1511.7 ms | 485.0 ms | 208.3 ms | 777.6 ms |
| Oort VM 0.7.0 | 459.3 ms | 163.2 ms | 158.3 ms | 691.6 ms |
| Oort Rust VM (spike, kind=0) | 13.57 ms | 2.68 ms | 3.26 ms | 98.31 ms |
| Python 3.12.12 | 1.43 ms | 1.68 ms | 0.721 ms | 48.14 ms |
| Node 24.15.0 | 0.089 ms | 0.010 ms | 0.002 ms | 109.5 ms |
| Ruby 4.0.10 | 0.672 ms | 0.397 ms | 0.403 ms | 252.1 ms |
| Lua 5.4.8 | 0.483 ms | 0.088 ms | 0.193 ms | 10.99 ms |

当前 Oort（解释器及 VM）约为 CPython 的 **97–1060 倍**耗时。Node 的优化 JIT 可能折叠简单循环/字段更新，其数字只作下限；Ruby/Lua 作语境参考。
本表测量动态 kind=0 路径。类型化基准的工作负载和执行路径见[基准说明](README.md#类型化-vm-吞吐与堆分配)。

详细运行方式与 Node/JIT、Ruby/Lua 的 caveat 见
[reference/README.md](reference/README.md)。

## 4. 历史里程碑

| 日期 | 状态 | fib(15) | loop 10000 | 说明 |
|---|---|---:|---:|---|
| 2026-11-21 | VM 第一切片 | 18.74 ms（5.47×） | 76.23 ms（2.34×） | 仅标量/函数/分支/循环 |
| 2026-11-21 | 完整子集复测 | 37.83 ms（2.72×） | 95.04 ms（1.96×） | 加入集合、类、模块、ADT、参数绑定后 |
| 2026-11-22 | 0.4.0 | 34.65 ms（2.97×） | 94.19 ms（1.99×） | VM 动态子集完整（闭包/元类/super/扩展/协议） |
| 2026-11-22 | 热路径快赢 | 31.90 ms（2.88×） | 69.07 ms（2.21×） | STORE_G 快路径、惰性环境日志、循环不变量提升；loop 稳定过 2×（methods 1.35× 待调用点缓存） |
| 2026-11-22 | 属性路径优化 + 默认切 VM | 31.29 ms（2.92×） | 68.92 ms（2.05×） | get 去冗余 import/Type 检查、for_class 记忆化、动态字段直写、LOAD_K 整数快路径；methods 1.44×；默认后端切 VM（fib/loop 口径） |
| 2026-11-22 | 0.5.0 | 30.20 ms（3.08×） | 67.42 ms（2.16×） | 语义收口：泛型 ADT/模式匹配/相等/跨模块类型/单继承/静态接口；VM 未改动 |
| 2026-11-25 | 0.6.0 | 29.43 ms（3.12×） | 67.59 ms（2.11×） | typed 后端与模块 artifact/缓存、集合表面、闭包、大整数、诊断输出；Python VM 未做微优化 |
| 2026-12-30 | 0.7.0 | 54.07 ms（2.17×） | 93.89 ms（2.25×） | 原发布快照的工作树含未提交修改。[同机交替复验](README.md#070-动态-vm-复验)未复现大幅回退 |

里程碑保留最初的测量结果。当前快照可来自同一版本的后续复测。

## 5. 维护规则

1. 在安静机器上从同一干净提交采集两份数据。发布和异常复验步骤见[基准说明](README.md#结果报告生成)。
2. reference 必须跑**完整运行时集**（oort/oort-vm/oort-rust/python/node/ruby/lua）；跨语言表与头部生成命令都按输入 JSON 的运行时生成，漏跑会让对应行消失。oort-rust 是 spike（需先构建 rust/），startup 含 Python 包装器开销、不作原生对比；
3. 只更新 `benchmarks/history.json` 中的历史里程碑元数据；
4. 当前表格由 `report.py` 生成，不要手改 RESULTS 数字；
5. 若结论跨过目标线，只在 design08/roadmap 写一句结论并链接本文件；
6. benchmark JSON、profile 与临时图表不提交仓库；长期趋势交给 CI。
