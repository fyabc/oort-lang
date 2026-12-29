# 基准结果（当前快照）

> 本文件由 `benchmarks/report.py` 从机器可读结果生成，请勿手改数字。
> 手工维护的只有 `benchmarks/history.json` 的历史里程碑元数据。
> 快照日期：2026-12-29  
> 提交：`255eba3+dirty`  
> 环境：AMD Ryzen 7 5800H with Radeon Graphics / Windows 11 / Python 3.12.12  
> 版本：Oort 0.7.0

本文件是 Oort **当前结果的唯一人工入口**。运行方式、统计规则与 profiling
见 [README.md](README.md)；跨语言套件的 caveat 见
[reference/README.md](reference/README.md)；长期趋势由 GitHub Actions 的
benchmark 工作流维护。

生成命令：

```bash
uv run --frozen pytest benchmarks/ -q --benchmark-json=benchmark-070.json
uv run --frozen python benchmarks/reference/run.py --repeat 5 --runtime oort --runtime oort-vm --runtime oort-rust --runtime python --runtime node --runtime ruby --runtime lua --json > ref070.json
uv run --frozen python benchmarks/report.py --benchmark benchmark-070.json --reference ref070.json
```

## 1. pytest-benchmark 当前结果

中位数；微/宏基准只测 `interpreter.run(ast)`，启动与编译构造成本单独测量。

### 微基准

| 基准 | 中位数 |
|---|---:|
| arithmetic | 0.047 ms |
| variable lookup | 0.048 ms |
| function call | 0.035 ms |
| attribute | 0.048 ms |
| index | 0.019 ms |
| dict | 0.020 ms |
| closure | 0.050 ms |
| class instantiation | 0.056 ms |

### 宏基准

| 基准 | 中位数 |
|---|---:|
| recursion fib(10) | 71.76 ms |
| recursion fib(20) | 1055.3 ms |
| fibonacci (fib 10) | 12.74 ms |
| loop (1000) | 15.53 ms |
| method dispatch (1000) | 35.45 ms |

### 标准库与宿主边界

| 基准 | 中位数 |
|---|---:|
| map | 20.92 ms |
| filter | 37.60 ms |
| sorted | 5.87 ms |
| zip + enumerate | 13.38 ms |
| string join | 30.59 ms |
| host list equality projection | 4.65 ms |
| host `len` without projection | 0.034 ms |

### 迭代器

| 基准 | 中位数 |
|---|---:|
| builtin loop | 15.15 ms |
| user closure | 59.91 ms |
| infinite + break | 38.71 ms |

### 扩展方法/运算符

| 基准 | 中位数 |
|---|---:|
| member call | 69.50 ms |
| method call | 68.23 ms |
| operator call | 73.05 ms |

### 启动与编译

| 基准 | 中位数 |
|---|---:|
| compiler construction | 0.689 ms |
| empty program | 1.75 ms |
| empty program (vm) | 2.11 ms |
| runtime construction | 0.143 ms |
| HIR lowering (empty) | 0.017 ms |
| HIR lowering (fib) | 0.140 ms |
| bytecode compile (empty) | 0.017 ms |
| bytecode compile (fib) | 0.111 ms |

### 内存上限

- `Runtime` 峰值分配 < 32 MiB；
- 典型 1000 次循环程序峰值分配 < 16 MiB。

## 2. VM vs 树遍历解释器

同一 HIR 支持程序、同机、中位数：

| 基准 | 树遍历解释器 | 字节码 VM | 加速 |
|---|---:|---:|---:|
| fib(15) | 117.2 ms | 54.07 ms | **2.17×** |
| loop 10000 | 211.5 ms | 93.89 ms | **2.25×** |
| method dispatch (5000) | 266.2 ms | 154.7 ms | **1.72×** |

完整子集进入 VM 后的当前结论见下方历史表；目标与预算见
`docs/design/08-performance-benchmarking.md`。

## 3. 跨语言参考（仅手动，不进入 CI）

`exec` 为单次 workload 内部计时；`startup` 为空程序进程实际耗时：

| 运行时 | fib(20) | loop 20000 | methods 5000 | 启动 |
|---|---:|---:|---:|---:|
| Oort 树遍历 0.7.0 | 1095.3 ms | 394.8 ms | 177.5 ms | 674.6 ms |
| Oort VM 0.7.0 | 345.8 ms | 141.2 ms | 123.3 ms | 503.8 ms |
| Oort Rust VM (spike, kind=0) | 8.67 ms | 1.92 ms | 2.57 ms | 76.63 ms |
| Python 3.12.12 | 1.31 ms | 1.30 ms | 0.571 ms | 39.34 ms |
| Node 24.15.0 | 0.065 ms | 0.006 ms | 0.002 ms | 71.77 ms |
| Ruby 4.0.10 | 0.546 ms | 0.325 ms | 0.268 ms | 147.5 ms |
| Lua 5.4.8 | 0.375 ms | 0.075 ms | 0.160 ms | 7.43 ms |

当前 Oort（解释器及 VM）约为 CPython 的 **108–838 倍**耗时。Node 的优化 JIT 可能折叠简单循环/字段更新，其数字只作下限；Ruby/Lua 作语境参考。
本表是动态 kind=0 路径；typed kind=1 标量子集的 Rust/Python 结果见第 6 节，工作负载与执行路径不同，不作直接对比。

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
| 2026-12-30 | 0.7.0 | 54.07 ms（2.17×） | 93.89 ms（2.25×） | 泛型函数、类型化类与切片、类型推断解释、Rust 宿主接口与可选 GC。此表仍测 Python 动态 VM |

第一切片数字保留用于对照，不作为当前性能承诺。每次后端/优化改动后，
应重新生成当前快照并在 `benchmarks/history.json` 追加里程碑。

## 5. 维护规则

1. 在安静机器上运行上面的三条命令，确认 benchmark 结果校验通过；
2. reference 必须跑**完整运行时集**（oort/oort-vm/oort-rust/python/node/ruby/lua）；跨语言表与头部生成命令都按输入 JSON 的运行时生成，漏跑会让对应行消失。oort-rust 是 spike（需先构建 rust/），startup 含 Python 包装器开销、不作原生对比；
3. 只更新 `benchmarks/history.json` 中的历史里程碑元数据；
4. 当前表格由 `report.py` 生成，不要手改 RESULTS 数字；
5. 若结论跨过目标线，只在 design08/roadmap 写一句结论并链接本文件；
6. benchmark JSON、profile 与临时图表不提交仓库；长期趋势交给 CI。
