window.BENCHMARK_DATA = {
  "lastUpdate": 1798733143224,
  "repoUrl": "https://github.com/fyabc/oort-lang",
  "entries": {
    "Benchmark": [
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "0098c1783d1d35449b7b00bb81556533009795e0",
          "message": "ci: keep the benchmark workflow on the history branch\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-19T07:08:58+08:00",
          "tree_id": "900fe30c49d038c10677a1135f5ea61222b345f9",
          "url": "https://github.com/fyabc/oort-lang.py/commit/0098c1783d1d35449b7b00bb81556533009795e0"
        },
        "date": 1795043368145,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 27.016233155250944,
            "unit": "iter/sec",
            "range": "stddev: 0.003808035823624118",
            "extra": "mean: 37.01478271428219 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.9286621238526944,
            "unit": "iter/sec",
            "range": "stddev: 0.008684021822855013",
            "extra": "mean: 518.494135200001 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 126.38304936511082,
            "unit": "iter/sec",
            "range": "stddev: 0.0002884431441083922",
            "extra": "mean: 7.912453489795753 msec\nrounds: 98"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 114.91352193492618,
            "unit": "iter/sec",
            "range": "stddev: 0.0012227514742590866",
            "extra": "mean: 8.702196078946088 msec\nrounds: 114"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 45.843765720295096,
            "unit": "iter/sec",
            "range": "stddev: 0.0006867089720850887",
            "extra": "mean: 21.813216787234794 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 36499.07109115412,
            "unit": "iter/sec",
            "range": "stddev: 0.000002431160571989017",
            "extra": "mean: 27.397957539866244 usec\nrounds: 19171"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 34963.56084851509,
            "unit": "iter/sec",
            "range": "stddev: 0.0000024508876940539235",
            "extra": "mean: 28.601205819185616 usec\nrounds: 16670"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 53887.69170011043,
            "unit": "iter/sec",
            "range": "stddev: 0.0000020166084841516483",
            "extra": "mean: 18.557113293423008 usec\nrounds: 16241"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 32873.17509681786,
            "unit": "iter/sec",
            "range": "stddev: 0.000007687031364354459",
            "extra": "mean: 30.41993957245707 usec\nrounds: 13752"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 70823.95015890386,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015446365320754592",
            "extra": "mean: 14.119517447930455 usec\nrounds: 26708"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 70091.64216742631,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015758903641043267",
            "extra": "mean: 14.267036255354423 usec\nrounds: 20549"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 31055.003629593557,
            "unit": "iter/sec",
            "range": "stddev: 0.000007136886279918227",
            "extra": "mean: 32.20093006355536 usec\nrounds: 11868"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 28359.925122207,
            "unit": "iter/sec",
            "range": "stddev: 0.000008326606531615136",
            "extra": "mean: 35.26102398687077 usec\nrounds: 12590"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6721.742100033236,
            "unit": "iter/sec",
            "range": "stddev: 0.00002821001532257228",
            "extra": "mean: 148.770956266688 usec\nrounds: 3407"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2093.9651884509685,
            "unit": "iter/sec",
            "range": "stddev: 0.00009057332205188951",
            "extra": "mean: 477.5628580242826 usec\nrounds: 1296"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9553.695684183807,
            "unit": "iter/sec",
            "range": "stddev: 0.00029152372883019977",
            "extra": "mean: 104.6715358178621 usec\nrounds: 9632"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "d210d446367dbb36b5015874a881bd007e91c1b6",
          "message": "feat: implement module loading and import keyword highlighting\n\n- Add the .ort module loader with relative/bare path resolution, canonical\n  path caching, eager hoisted initialization and circular-import diagnostics.\n- Isolate each module's global environment; resolve globals against the\n  defining module and expose read-only module namespaces with re-export.\n- Add -I/--module-path, pair diagnostics with their source inputs, and keep\n  imported-module errors attached to the module file and line.\n- Add spec 07, OP 0006 research/decisions, a multi-file example, and unit,\n  CLI, REPL and example tests.\n- Bump the VSCode extension to 0.1.1 and scope import/from/as as\n  keyword.control.import.oort with grammar tests.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-19T08:08:34+08:00",
          "tree_id": "919b37332d457f7026b96392600612222895e4c8",
          "url": "https://github.com/fyabc/oort-lang.py/commit/d210d446367dbb36b5015874a881bd007e91c1b6"
        },
        "date": 1795046989411,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 22.479563555812796,
            "unit": "iter/sec",
            "range": "stddev: 0.005420294187910256",
            "extra": "mean: 44.48484942855657 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.6862767249499255,
            "unit": "iter/sec",
            "range": "stddev: 0.007329288027320708",
            "extra": "mean: 593.0224768000016 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 96.70913808607439,
            "unit": "iter/sec",
            "range": "stddev: 0.00023861837417647888",
            "extra": "mean: 10.340284483871278 msec\nrounds: 93"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 103.43930271659175,
            "unit": "iter/sec",
            "range": "stddev: 0.0015567354265411412",
            "extra": "mean: 9.667505229998028 msec\nrounds: 100"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 41.7635891017568,
            "unit": "iter/sec",
            "range": "stddev: 0.0002321092526357802",
            "extra": "mean: 23.944302238093194 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 36029.96559043276,
            "unit": "iter/sec",
            "range": "stddev: 0.000002267201055980605",
            "extra": "mean: 27.75467541011296 usec\nrounds: 15136"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 31498.66028855332,
            "unit": "iter/sec",
            "range": "stddev: 0.0000031963332237441016",
            "extra": "mean: 31.747381978763148 usec\nrounds: 13129"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 47189.75358937668,
            "unit": "iter/sec",
            "range": "stddev: 0.000002583443603956502",
            "extra": "mean: 21.19104093446928 usec\nrounds: 10700"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 28012.234196726808,
            "unit": "iter/sec",
            "range": "stddev: 0.0001676892577947669",
            "extra": "mean: 35.69868768685536 usec\nrounds: 10704"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 67038.60633809488,
            "unit": "iter/sec",
            "range": "stddev: 0.000001713958750827581",
            "extra": "mean: 14.916777878059008 usec\nrounds: 19953"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 61020.56223963438,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018059258601292578",
            "extra": "mean: 16.38791848676994 usec\nrounds: 15887"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 25244.35404626551,
            "unit": "iter/sec",
            "range": "stddev: 0.00001350324953698635",
            "extra": "mean: 39.612817906423466 usec\nrounds: 9896"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 25508.515709372605,
            "unit": "iter/sec",
            "range": "stddev: 0.000009617259769154302",
            "extra": "mean: 39.20259459207065 usec\nrounds: 10059"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 5557.49251995208,
            "unit": "iter/sec",
            "range": "stddev: 0.000032836632573704174",
            "extra": "mean: 179.9372642266053 usec\nrounds: 2759"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1676.2416901426338,
            "unit": "iter/sec",
            "range": "stddev: 0.0007306526402897798",
            "extra": "mean: 596.5726815414719 usec\nrounds: 986"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 8529.448966986023,
            "unit": "iter/sec",
            "range": "stddev: 0.0003512685332997103",
            "extra": "mean: 117.2408679471074 usec\nrounds: 10049"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "48f699713b33edc216db8f47d95edad04847bd99",
          "message": "feat: add minimal standard library and host boundary\n\n- Add eager map/filter/zip/enumerate builtins and stable sorted with Oort\n  operator comparison.\n- Add native math and string modules behind a closed standard-library\n  registry, importable as bare module names.\n- Introduce HostBridge, HOST/VALUE/CONTEXT native call modes and\n  NativeContext so native functions can call Oort callables.\n- Rename py_value to host_value, make container projection alias/cycle aware,\n  and make len read Oort containers without host projection.\n- Add spec 08, OP 0012, host-boundary design notes, stdlib examples, tests,\n  benchmarks and the installed-wheel standard-library smoke test.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T02:45:27+08:00",
          "tree_id": "a43b8b9aaa3d901ac69473d02a3bfbea6c9c9a04",
          "url": "https://github.com/fyabc/oort-lang.py/commit/48f699713b33edc216db8f47d95edad04847bd99"
        },
        "date": 1795113966562,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 26.71471602205056,
            "unit": "iter/sec",
            "range": "stddev: 0.004372734485763497",
            "extra": "mean: 37.43255212500074 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.964760815003939,
            "unit": "iter/sec",
            "range": "stddev: 0.009216542283045597",
            "extra": "mean: 337.2953375999984 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 109.11017846038256,
            "unit": "iter/sec",
            "range": "stddev: 0.0006714925429309657",
            "extra": "mean: 9.16504779032229 msec\nrounds: 124"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 176.51072776478986,
            "unit": "iter/sec",
            "range": "stddev: 0.0012424110799336928",
            "extra": "mean: 5.6653780348838305 msec\nrounds: 172"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 76.0547244925157,
            "unit": "iter/sec",
            "range": "stddev: 0.001265684761256248",
            "extra": "mean: 13.148427092105328 msec\nrounds: 76"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 60623.38279886098,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011587492852218332",
            "extra": "mean: 16.49528538052463 usec\nrounds: 26964"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 57481.75462598073,
            "unit": "iter/sec",
            "range": "stddev: 0.0000046540810411791316",
            "extra": "mean: 17.3968245490547 usec\nrounds: 21345"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 92575.79575874915,
            "unit": "iter/sec",
            "range": "stddev: 0.0000030111741973997737",
            "extra": "mean: 10.801959538171099 usec\nrounds: 19055"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 60599.07675730076,
            "unit": "iter/sec",
            "range": "stddev: 0.000007909616349792935",
            "extra": "mean: 16.501901571949666 usec\nrounds: 16540"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 126865.51690273543,
            "unit": "iter/sec",
            "range": "stddev: 7.502348686846098e-7",
            "extra": "mean: 7.882362555355956 usec\nrounds: 29350"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 118248.00144240195,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012743466415039468",
            "extra": "mean: 8.456802548896315 usec\nrounds: 22912"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 58177.87429504775,
            "unit": "iter/sec",
            "range": "stddev: 0.000004569075786320439",
            "extra": "mean: 17.18866514318696 usec\nrounds: 14003"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 49563.495605283504,
            "unit": "iter/sec",
            "range": "stddev: 0.0001283587410749979",
            "extra": "mean: 20.17613947094965 usec\nrounds: 16369"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 9707.438569932914,
            "unit": "iter/sec",
            "range": "stddev: 0.000019519912400964633",
            "extra": "mean: 103.0137860565324 usec\nrounds: 4174"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2922.8723721508672,
            "unit": "iter/sec",
            "range": "stddev: 0.00005170582602825947",
            "extra": "mean: 342.12920465772015 usec\nrounds: 1417"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 13508.746488086146,
            "unit": "iter/sec",
            "range": "stddev: 0.00034592008116814127",
            "extra": "mean: 74.02611344301533 usec\nrounds: 16105"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 139.78295081305995,
            "unit": "iter/sec",
            "range": "stddev: 0.0018517861256071376",
            "extra": "mean: 7.153948276119593 msec\nrounds: 134"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 107.49400691453941,
            "unit": "iter/sec",
            "range": "stddev: 0.00015363031436673648",
            "extra": "mean: 9.302844211538478 msec\nrounds: 104"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1159.7893640722875,
            "unit": "iter/sec",
            "range": "stddev: 0.000027357651736246415",
            "extra": "mean: 862.2255307539376 usec\nrounds: 1008"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 375.82877382796585,
            "unit": "iter/sec",
            "range": "stddev: 0.002784245246112292",
            "extra": "mean: 2.660786160183004 msec\nrounds: 437"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 140.62236896097593,
            "unit": "iter/sec",
            "range": "stddev: 0.0020511343423133665",
            "extra": "mean: 7.111244159721913 msec\nrounds: 144"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1145.9747894831644,
            "unit": "iter/sec",
            "range": "stddev: 0.0010750008957623085",
            "extra": "mean: 872.6195455407887 usec\nrounds: 1054"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 401.45657711830745,
            "unit": "iter/sec",
            "range": "stddev: 0.0026701739989844217",
            "extra": "mean: 2.4909294229978567 msec\nrounds: 487"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "eae7f18b1d5c8fe44b1822cd0734ccdc1cf98c30",
          "message": "feat: add user-defined iterator protocol\n\n- Add __iter__ protocol returning a callable iterator that yields\n  (value, valid) tuples with a strict Bool flag.\n- Stream for loops through open_iterator/iterator_next instead of\n  snapshotting all items first, supporting infinite iterators and break.\n- Add a native Iterator type with a fast next_value path; builtin\n  containers implement __iter__ so the interpreter no longer dispatches\n  on container types.\n- Let eager collection helpers accept finite user iterables.\n- Add iterator tests, examples, benchmarks, OP 0013 and spec 09.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T03:16:35+08:00",
          "tree_id": "3e4ae93b70e5c3662054f25975be36e19e417d36",
          "url": "https://github.com/fyabc/oort-lang.py/commit/eae7f18b1d5c8fe44b1822cd0734ccdc1cf98c30"
        },
        "date": 1795115838014,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 23.965474785818298,
            "unit": "iter/sec",
            "range": "stddev: 0.005235357158976864",
            "extra": "mean: 41.72669262499884 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.8291674704284344,
            "unit": "iter/sec",
            "range": "stddev: 0.003853303052524342",
            "extra": "mean: 353.4608715999994 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 165.04048586019178,
            "unit": "iter/sec",
            "range": "stddev: 0.001126726544973743",
            "extra": "mean: 6.059119341463371 msec\nrounds: 164"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 46.84640493612773,
            "unit": "iter/sec",
            "range": "stddev: 0.004194625619606788",
            "extra": "mean: 21.34635520833328 msec\nrounds: 48"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 77.54215928187413,
            "unit": "iter/sec",
            "range": "stddev: 0.002004122667197071",
            "extra": "mean: 12.896210387498908 msec\nrounds: 80"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 107.02844531972752,
            "unit": "iter/sec",
            "range": "stddev: 0.00019789025701312738",
            "extra": "mean: 9.343310528455183 msec\nrounds: 123"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 161.83324589754662,
            "unit": "iter/sec",
            "range": "stddev: 0.0017345624561689997",
            "extra": "mean: 6.179200042944698 msec\nrounds: 163"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 69.53106387293226,
            "unit": "iter/sec",
            "range": "stddev: 0.0009666367067192574",
            "extra": "mean: 14.382060971014276 msec\nrounds: 69"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 55299.93039978612,
            "unit": "iter/sec",
            "range": "stddev: 0.000006643525711059596",
            "extra": "mean: 18.083205399547257 usec\nrounds: 18335"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 53620.347618213214,
            "unit": "iter/sec",
            "range": "stddev: 0.000002342684683842649",
            "extra": "mean: 18.649636647643256 usec\nrounds: 16967"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 85519.79265840391,
            "unit": "iter/sec",
            "range": "stddev: 0.000007642890231971792",
            "extra": "mean: 11.6931995379637 usec\nrounds: 15150"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 57316.66573682351,
            "unit": "iter/sec",
            "range": "stddev: 0.000007088504253108327",
            "extra": "mean: 17.446932530786466 usec\nrounds: 11546"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 102050.84141926664,
            "unit": "iter/sec",
            "range": "stddev: 0.000010910549833192497",
            "extra": "mean: 9.799037284676475 usec\nrounds: 26472"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 109988.07249747154,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017745908591723755",
            "extra": "mean: 9.091894941817337 usec\nrounds: 23368"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 54139.363068973515,
            "unit": "iter/sec",
            "range": "stddev: 0.000004738040156477451",
            "extra": "mean: 18.470848996246975 usec\nrounds: 13748"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 47877.164575869014,
            "unit": "iter/sec",
            "range": "stddev: 0.000005777664508780633",
            "extra": "mean: 20.886784103835982 usec\nrounds: 13173"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 9423.50413365391,
            "unit": "iter/sec",
            "range": "stddev: 0.000020135986723597455",
            "extra": "mean: 106.11763796322077 usec\nrounds: 3751"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2325.6503343504005,
            "unit": "iter/sec",
            "range": "stddev: 0.0012609082210315904",
            "extra": "mean: 429.9872535564636 usec\nrounds: 1195"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 12051.867108792467,
            "unit": "iter/sec",
            "range": "stddev: 0.0005349215130135636",
            "extra": "mean: 82.97469520473287 usec\nrounds: 13701"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 126.82871460105035,
            "unit": "iter/sec",
            "range": "stddev: 0.004551301552838059",
            "extra": "mean: 7.88464980620184 msec\nrounds: 129"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 94.48426544420244,
            "unit": "iter/sec",
            "range": "stddev: 0.0038904908254172466",
            "extra": "mean: 10.583772814432779 msec\nrounds: 97"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1064.3105824006398,
            "unit": "iter/sec",
            "range": "stddev: 0.000051870863128993425",
            "extra": "mean: 939.5753613051728 usec\nrounds: 858"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 191.96164191059827,
            "unit": "iter/sec",
            "range": "stddev: 0.010796861073633897",
            "extra": "mean: 5.209374071022621 msec\nrounds: 352"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 140.44661426695095,
            "unit": "iter/sec",
            "range": "stddev: 0.003325098287465492",
            "extra": "mean: 7.120143160583928 msec\nrounds: 137"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 986.7401271932721,
            "unit": "iter/sec",
            "range": "stddev: 0.0025379397205043774",
            "extra": "mean: 1.013438059770048 msec\nrounds: 870"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 258.62409540028494,
            "unit": "iter/sec",
            "range": "stddev: 0.007808126070495698",
            "extra": "mean: 3.866615747663619 msec\nrounds: 428"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "7d3f028a2bde0091194a78a208b3fab4930303d6",
          "message": "docs: document extension methods and add example\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T03:53:26+08:00",
          "tree_id": "c04a04b23818cabebc94c9db5d99d20ee7223346",
          "url": "https://github.com/fyabc/oort-lang.py/commit/7d3f028a2bde0091194a78a208b3fab4930303d6"
        },
        "date": 1795118209785,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 19.785673277080082,
            "unit": "iter/sec",
            "range": "stddev: 0.008787921236848139",
            "extra": "mean: 50.541620999999516 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.0858757638461434,
            "unit": "iter/sec",
            "range": "stddev: 0.007417161167667603",
            "extra": "mean: 479.4149379999993 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 33.29589115707871,
            "unit": "iter/sec",
            "range": "stddev: 0.00019727731683801211",
            "extra": "mean: 30.03373585294172 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 31.409725324150887,
            "unit": "iter/sec",
            "range": "stddev: 0.0004283139560787989",
            "extra": "mean: 31.837272999999833 msec\nrounds: 32"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 30.194422186402935,
            "unit": "iter/sec",
            "range": "stddev: 0.00041806567802315044",
            "extra": "mean: 33.11869966666615 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 113.59124572324251,
            "unit": "iter/sec",
            "range": "stddev: 0.002392803483897169",
            "extra": "mean: 8.803495318965277 msec\nrounds: 116"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 36.16189137617029,
            "unit": "iter/sec",
            "range": "stddev: 0.00021440453034496336",
            "extra": "mean: 27.65342082352952 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 56.64138014069695,
            "unit": "iter/sec",
            "range": "stddev: 0.0002112310546580697",
            "extra": "mean: 17.65493703571495 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 90.44234669421128,
            "unit": "iter/sec",
            "range": "stddev: 0.0005133436220535561",
            "extra": "mean: 11.056767504950251 msec\nrounds: 101"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 112.11927698779142,
            "unit": "iter/sec",
            "range": "stddev: 0.0031907641065027767",
            "extra": "mean: 8.919072855855903 msec\nrounds: 111"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 48.07596948861622,
            "unit": "iter/sec",
            "range": "stddev: 0.002874153050071718",
            "extra": "mean: 20.80041256862823 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 41408.795467733275,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018124424389073032",
            "extra": "mean: 24.149458797448574 usec\nrounds: 11759"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 40105.9106111048,
            "unit": "iter/sec",
            "range": "stddev: 0.000001935725918242873",
            "extra": "mean: 24.933980671744504 usec\nrounds: 15004"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 62548.66757074196,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015545966573972751",
            "extra": "mean: 15.987550795850435 usec\nrounds: 10365"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 42877.51105997991,
            "unit": "iter/sec",
            "range": "stddev: 0.00000776700427166163",
            "extra": "mean: 23.322249246257172 usec\nrounds: 9950"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 84433.2669130848,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013302856129067084",
            "extra": "mean: 11.843672956885527 usec\nrounds: 18759"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 79217.41671341822,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013092569100198854",
            "extra": "mean: 12.623486620595836 usec\nrounds: 18536"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 40450.971209275,
            "unit": "iter/sec",
            "range": "stddev: 0.000006116809162344036",
            "extra": "mean: 24.721285301815204 usec\nrounds: 7967"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 37011.88630908388,
            "unit": "iter/sec",
            "range": "stddev: 0.000008225846249398994",
            "extra": "mean: 27.018347339799554 usec\nrounds: 10638"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 8224.52610459345,
            "unit": "iter/sec",
            "range": "stddev: 0.000027165009327307618",
            "extra": "mean: 121.58755255716116 usec\nrounds: 3187"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1765.7757864745922,
            "unit": "iter/sec",
            "range": "stddev: 0.0011006134085206553",
            "extra": "mean: 566.3233167312372 usec\nrounds: 1285"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9146.646867482505,
            "unit": "iter/sec",
            "range": "stddev: 0.0006511015113586641",
            "extra": "mean: 109.32968272287056 usec\nrounds: 11003"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 94.9249884490181,
            "unit": "iter/sec",
            "range": "stddev: 0.004923760832662226",
            "extra": "mean: 10.53463388659853 msec\nrounds: 97"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 70.69546170425664,
            "unit": "iter/sec",
            "range": "stddev: 0.004436915795838838",
            "extra": "mean: 14.145179561643474 msec\nrounds: 73"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 782.124308116371,
            "unit": "iter/sec",
            "range": "stddev: 0.00003724834350573772",
            "extra": "mean: 1.2785691348838777 msec\nrounds: 645"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 163.87368294073605,
            "unit": "iter/sec",
            "range": "stddev: 0.010482401041544695",
            "extra": "mean: 6.102261095588143 msec\nrounds: 272"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 98.22985176287348,
            "unit": "iter/sec",
            "range": "stddev: 0.003967887974719501",
            "extra": "mean: 10.1802047142858 msec\nrounds: 98"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 683.0309227643287,
            "unit": "iter/sec",
            "range": "stddev: 0.0030879903824289957",
            "extra": "mean: 1.4640625580359523 msec\nrounds: 672"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 189.3503179788561,
            "unit": "iter/sec",
            "range": "stddev: 0.009432010334189493",
            "extra": "mean: 5.281216375415147 msec\nrounds: 301"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "0cfe53a6aeee2cdccc393682dc114bf70dca0b8d",
          "message": "feat: interrupt running REPL statements and add exit commands\n\nCtrl-C now interrupts an executing statement and returns to the prompt, and\nbare exit/quit close the REPL when no multi-line input is pending.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T04:11:04+08:00",
          "tree_id": "08871d6b81814fa0d2daa1029dbaed135e1cdb79",
          "url": "https://github.com/fyabc/oort-lang.py/commit/0cfe53a6aeee2cdccc393682dc114bf70dca0b8d"
        },
        "date": 1795119761150,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 17.14368313530698,
            "unit": "iter/sec",
            "range": "stddev: 0.005044668295019305",
            "extra": "mean: 58.33052280000004 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.6458444320646892,
            "unit": "iter/sec",
            "range": "stddev: 0.002653357246289674",
            "extra": "mean: 607.5908393999996 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.48925445039538,
            "unit": "iter/sec",
            "range": "stddev: 0.001251903149891544",
            "extra": "mean: 39.232218499999654 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 24.173840788162114,
            "unit": "iter/sec",
            "range": "stddev: 0.00034961256310530486",
            "extra": "mean: 41.36703012000055 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 23.326152752455805,
            "unit": "iter/sec",
            "range": "stddev: 0.00022833575852062665",
            "extra": "mean: 42.870335739129494 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 89.88139816950292,
            "unit": "iter/sec",
            "range": "stddev: 0.0016019884614915595",
            "extra": "mean: 11.125772633333417 msec\nrounds: 90"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 27.831846938756936,
            "unit": "iter/sec",
            "range": "stddev: 0.0001274324952147562",
            "extra": "mean: 35.930062500001064 msec\nrounds: 28"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 43.960379960235485,
            "unit": "iter/sec",
            "range": "stddev: 0.00012218473971940051",
            "extra": "mean: 22.747756068181246 msec\nrounds: 44"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 72.71735124042482,
            "unit": "iter/sec",
            "range": "stddev: 0.00016685176970284018",
            "extra": "mean: 13.75187603703699 msec\nrounds: 81"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 89.48712854658645,
            "unit": "iter/sec",
            "range": "stddev: 0.0019352652083333456",
            "extra": "mean: 11.174791461538586 msec\nrounds: 91"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 39.89487831217731,
            "unit": "iter/sec",
            "range": "stddev: 0.00023313361664593636",
            "extra": "mean: 25.06587417500068 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 31623.691521952966,
            "unit": "iter/sec",
            "range": "stddev: 0.0000020781048623693772",
            "extra": "mean: 31.62186170788462 usec\nrounds: 14708"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 30927.657654203475,
            "unit": "iter/sec",
            "range": "stddev: 0.000002265301045446749",
            "extra": "mean: 32.33351879346371 usec\nrounds: 12797"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 48740.41961706671,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017550098689873773",
            "extra": "mean: 20.51685249853378 usec\nrounds: 13688"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 33300.07158134875,
            "unit": "iter/sec",
            "range": "stddev: 0.000011653556091790256",
            "extra": "mean: 30.029965477914967 usec\nrounds: 11413"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 66311.94329322116,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014878288033210432",
            "extra": "mean: 15.080239702494534 usec\nrounds: 22991"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 62521.380740545355,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015431107659983671",
            "extra": "mean: 15.994528402209392 usec\nrounds: 18238"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 31117.041788291728,
            "unit": "iter/sec",
            "range": "stddev: 0.000010122037304141032",
            "extra": "mean: 32.13673095288465 usec\nrounds: 9634"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 28969.855313003216,
            "unit": "iter/sec",
            "range": "stddev: 0.000008570360819864957",
            "extra": "mean: 34.518639779023914 usec\nrounds: 9955"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6350.043755751265,
            "unit": "iter/sec",
            "range": "stddev: 0.000032917363343205204",
            "extra": "mean: 157.47922982330556 usec\nrounds: 2602"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1422.7000590113046,
            "unit": "iter/sec",
            "range": "stddev: 0.0008278524030944411",
            "extra": "mean: 702.8888441144389 usec\nrounds: 943"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7324.647922242696,
            "unit": "iter/sec",
            "range": "stddev: 0.0005212214573775777",
            "extra": "mean: 136.52533345163368 usec\nrounds: 8457"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 74.76713260656437,
            "unit": "iter/sec",
            "range": "stddev: 0.0026315957811042096",
            "extra": "mean: 13.37486092000006 msec\nrounds: 75"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 57.09150653684229,
            "unit": "iter/sec",
            "range": "stddev: 0.00013199307407671206",
            "extra": "mean: 17.515740267857183 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 598.4057780460754,
            "unit": "iter/sec",
            "range": "stddev: 0.00004817747932965066",
            "extra": "mean: 1.671106858735918 msec\nrounds: 538"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 185.09266903210857,
            "unit": "iter/sec",
            "range": "stddev: 0.005303205932204281",
            "extra": "mean: 5.402699119469324 msec\nrounds: 226"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 79.10254399369244,
            "unit": "iter/sec",
            "range": "stddev: 0.0002694791322756256",
            "extra": "mean: 12.641818448718148 msec\nrounds: 78"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 560.0738183962715,
            "unit": "iter/sec",
            "range": "stddev: 0.0019063833571625383",
            "extra": "mean: 1.785478926444774 msec\nrounds: 571"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 192.64532768950596,
            "unit": "iter/sec",
            "range": "stddev: 0.005068141702002248",
            "extra": "mean: 5.190886340164654 msec\nrounds: 244"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "97051410dac580c862f1d4426e0d6e56c93c7991",
          "message": "docs: add a GitHub Pages documentation site\n\nBuild the existing Markdown docs with MkDocs Material, add getting-started\nand examples landing pages, fix links that escaped docs/, and deploy through\nGitHub Actions Pages.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T04:24:19+08:00",
          "tree_id": "de4056657ccdedc90be3a94949b6769a62fefe9f",
          "url": "https://github.com/fyabc/oort-lang.py/commit/97051410dac580c862f1d4426e0d6e56c93c7991"
        },
        "date": 1795119907160,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 20.4639008058516,
            "unit": "iter/sec",
            "range": "stddev: 0.005174830608578617",
            "extra": "mean: 48.866538666667715 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.5870539554942147,
            "unit": "iter/sec",
            "range": "stddev: 0.006604200648046094",
            "extra": "mean: 630.0983003999988 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.001313458425322,
            "unit": "iter/sec",
            "range": "stddev: 0.0005502069300115505",
            "extra": "mean: 39.997898576924754 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 22.53085454814563,
            "unit": "iter/sec",
            "range": "stddev: 0.0003922955623109937",
            "extra": "mean: 44.38358065217298 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 20.880038374886073,
            "unit": "iter/sec",
            "range": "stddev: 0.0005221470433414668",
            "extra": "mean: 47.892632285713226 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 91.18033504230596,
            "unit": "iter/sec",
            "range": "stddev: 0.0021714290003040397",
            "extra": "mean: 10.967277094737794 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 26.683194276733172,
            "unit": "iter/sec",
            "range": "stddev: 0.0005388683967695208",
            "extra": "mean: 37.47677244444326 msec\nrounds: 27"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 42.83150444305142,
            "unit": "iter/sec",
            "range": "stddev: 0.00038487082583340594",
            "extra": "mean: 23.34730038095196 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 81.3307053679169,
            "unit": "iter/sec",
            "range": "stddev: 0.00015988505858249464",
            "extra": "mean: 12.295479247060323 msec\nrounds: 85"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 91.97252904091297,
            "unit": "iter/sec",
            "range": "stddev: 0.0021135952608015937",
            "extra": "mean: 10.872811810526173 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 38.54392305612894,
            "unit": "iter/sec",
            "range": "stddev: 0.0004391071863142833",
            "extra": "mean: 25.944427051282943 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 32792.170849865564,
            "unit": "iter/sec",
            "range": "stddev: 0.000002509227926225645",
            "extra": "mean: 30.495083859448105 usec\nrounds: 15526"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 31234.772159398075,
            "unit": "iter/sec",
            "range": "stddev: 0.0000030473585416213517",
            "extra": "mean: 32.0156009109583 usec\nrounds: 13829"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 43514.92906716039,
            "unit": "iter/sec",
            "range": "stddev: 0.0000024361885430296094",
            "extra": "mean: 22.980618868908476 usec\nrounds: 12783"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 28985.401926898165,
            "unit": "iter/sec",
            "range": "stddev: 0.000008665624657437881",
            "extra": "mean: 34.50012535696494 usec\nrounds: 10155"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 66136.25426361863,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017329416531129577",
            "extra": "mean: 15.120299919224445 usec\nrounds: 19822"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 60295.42899340054,
            "unit": "iter/sec",
            "range": "stddev: 0.0000024057211981316032",
            "extra": "mean: 16.585005143747335 usec\nrounds: 16525"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27155.341415331488,
            "unit": "iter/sec",
            "range": "stddev: 0.0000073559245889520074",
            "extra": "mean: 36.82516764217206 usec\nrounds: 10081"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 25470.091738512172,
            "unit": "iter/sec",
            "range": "stddev: 0.000007481630824435489",
            "extra": "mean: 39.261735303761995 usec\nrounds: 9101"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 5808.261706481138,
            "unit": "iter/sec",
            "range": "stddev: 0.00003023155857279577",
            "extra": "mean: 172.168550684304 usec\nrounds: 2851"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1450.2402969426116,
            "unit": "iter/sec",
            "range": "stddev: 0.000792437611094812",
            "extra": "mean: 689.5409002964504 usec\nrounds: 1013"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 8263.557086491232,
            "unit": "iter/sec",
            "range": "stddev: 0.0004397163903672762",
            "extra": "mean: 121.01326215011453 usec\nrounds: 10185"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 75.28031842027306,
            "unit": "iter/sec",
            "range": "stddev: 0.003181384159876803",
            "extra": "mean: 13.283684513888813 msec\nrounds: 72"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 56.421170326134245,
            "unit": "iter/sec",
            "range": "stddev: 0.0005941393744298112",
            "extra": "mean: 17.723843625001884 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 596.5224331384421,
            "unit": "iter/sec",
            "range": "stddev: 0.00009684349888854755",
            "extra": "mean: 1.6763828893052175 msec\nrounds: 533"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 237.66405567787473,
            "unit": "iter/sec",
            "range": "stddev: 0.004620997922083601",
            "extra": "mean: 4.20761985714567 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 78.53857652600182,
            "unit": "iter/sec",
            "range": "stddev: 0.0027578500414994185",
            "extra": "mean: 12.732596441557982 msec\nrounds: 77"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 735.9131290116624,
            "unit": "iter/sec",
            "range": "stddev: 0.001781679918564888",
            "extra": "mean: 1.3588560396293088 msec\nrounds: 757"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 233.01585599359723,
            "unit": "iter/sec",
            "range": "stddev: 0.004793142569146947",
            "extra": "mean: 4.2915534470215535 msec\nrounds: 302"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "56c7a2a8f92d6261acbc975653f1dc476b6c01cf",
          "message": "docs: use the Oort logo on the site and propose minimal IO\n\nReplace the default Material book icon with the Oort orbit/comet icon, and\nadd OP 0015 for file I/O, process arguments, exit codes and string ord/chr.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T04:29:28+08:00",
          "tree_id": "a260ab3ca8157d905fdb96c3ac0820cdf44500eb",
          "url": "https://github.com/fyabc/oort-lang.py/commit/56c7a2a8f92d6261acbc975653f1dc476b6c01cf"
        },
        "date": 1795120211556,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 21.815732041804672,
            "unit": "iter/sec",
            "range": "stddev: 0.004176429074060969",
            "extra": "mean: 45.83848014285 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.1071558718405607,
            "unit": "iter/sec",
            "range": "stddev: 0.0022974169038890947",
            "extra": "mean: 474.5733400000063 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 32.82192564252913,
            "unit": "iter/sec",
            "range": "stddev: 0.00012876033674160824",
            "extra": "mean: 30.467438470588892 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 30.778388218013536,
            "unit": "iter/sec",
            "range": "stddev: 0.00013512836776625152",
            "extra": "mean: 32.490330322584406 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 29.878765385626043,
            "unit": "iter/sec",
            "range": "stddev: 0.00016319746364793804",
            "extra": "mean: 33.46858503333863 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 115.49566013260888,
            "unit": "iter/sec",
            "range": "stddev: 0.0012709730358307241",
            "extra": "mean: 8.65833399152685 msec\nrounds: 118"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 35.91628903903856,
            "unit": "iter/sec",
            "range": "stddev: 0.00024058477466318916",
            "extra": "mean: 27.842520114287645 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 56.51989674416386,
            "unit": "iter/sec",
            "range": "stddev: 0.00013983236745834053",
            "extra": "mean: 17.692884410714324 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 92.92210092817922,
            "unit": "iter/sec",
            "range": "stddev: 0.00016274235096852923",
            "extra": "mean: 10.761702436892962 msec\nrounds: 103"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 116.85434409831119,
            "unit": "iter/sec",
            "range": "stddev: 0.001559459223955988",
            "extra": "mean: 8.557662170938942 msec\nrounds: 117"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 50.76391373852791,
            "unit": "iter/sec",
            "range": "stddev: 0.0002762559206530516",
            "extra": "mean: 19.699032764706583 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 40576.51465330253,
            "unit": "iter/sec",
            "range": "stddev: 0.0000024433983841648464",
            "extra": "mean: 24.644797823181438 usec\nrounds: 20764"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 39090.695152677654,
            "unit": "iter/sec",
            "range": "stddev: 0.000001920625057496231",
            "extra": "mean: 25.581535352448224 usec\nrounds: 17269"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 61959.352222058675,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013537429287201287",
            "extra": "mean: 16.139613539148357 usec\nrounds: 17549"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 42787.34155670168,
            "unit": "iter/sec",
            "range": "stddev: 0.000008263822251642457",
            "extra": "mean: 23.371398259805474 usec\nrounds: 14596"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 83534.65503265624,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010868960943052164",
            "extra": "mean: 11.971079543083878 usec\nrounds: 23899"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 76928.7740475724,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012488880680995617",
            "extra": "mean: 12.999037257263513 usec\nrounds: 20855"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 39926.53752648493,
            "unit": "iter/sec",
            "range": "stddev: 0.000008776877162034231",
            "extra": "mean: 25.045998525082684 usec\nrounds: 10848"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 33585.939736078995,
            "unit": "iter/sec",
            "range": "stddev: 0.00026898388793208315",
            "extra": "mean: 29.774364149345832 usec\nrounds: 10633"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 7741.082688080639,
            "unit": "iter/sec",
            "range": "stddev: 0.000037739948135061727",
            "extra": "mean: 129.18089630275537 usec\nrounds: 2488"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1921.8414903942687,
            "unit": "iter/sec",
            "range": "stddev: 0.00012071304466198525",
            "extra": "mean: 520.3342757444832 usec\nrounds: 1175"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9391.402794923057,
            "unit": "iter/sec",
            "range": "stddev: 0.00037089623901764065",
            "extra": "mean: 106.48036526988224 usec\nrounds: 11575"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 95.81949496942754,
            "unit": "iter/sec",
            "range": "stddev: 0.0024515274961883406",
            "extra": "mean: 10.436289612245014 msec\nrounds: 98"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 73.19061131826894,
            "unit": "iter/sec",
            "range": "stddev: 0.0003203073932671238",
            "extra": "mean: 13.662954605632489 msec\nrounds: 71"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 767.7143740215123,
            "unit": "iter/sec",
            "range": "stddev: 0.00005356859611703319",
            "extra": "mean: 1.302567769783582 msec\nrounds: 695"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 247.930518794491,
            "unit": "iter/sec",
            "range": "stddev: 0.0042179003147762495",
            "extra": "mean: 4.033388083331918 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 101.24180033551248,
            "unit": "iter/sec",
            "range": "stddev: 0.00236539972812489",
            "extra": "mean: 9.87734311999617 msec\nrounds: 100"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 736.1981342428049,
            "unit": "iter/sec",
            "range": "stddev: 0.001635696051212358",
            "extra": "mean: 1.3583299841265162 msec\nrounds: 756"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 245.69679461394384,
            "unit": "iter/sec",
            "range": "stddev: 0.004543683186056319",
            "extra": "mean: 4.070057167702455 msec\nrounds: 322"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "c505572346d4bd87971ba61655e0bf5d48471807",
          "message": "feat: add minimal IO, process args, and a JSON CLI example\n\nImplement OP 0015: io.read_file/write_file, os.args/script/exit, and\nstring.ord/chr. Add a recursive-descent JSON parser/formatter showcase with\nUnicode escapes, surrogate pairs, file input and error exit codes.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T04:48:12+08:00",
          "tree_id": "6039225a43118e40c51d89d382d56c286130c0c7",
          "url": "https://github.com/fyabc/oort-lang.py/commit/c505572346d4bd87971ba61655e0bf5d48471807"
        },
        "date": 1795121334874,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 24.016228712669307,
            "unit": "iter/sec",
            "range": "stddev: 0.00683188708086607",
            "extra": "mean: 41.6385108571384 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.888094643351301,
            "unit": "iter/sec",
            "range": "stddev: 0.0022516726655031336",
            "extra": "mean: 346.24904079999794 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 46.398541210068935,
            "unit": "iter/sec",
            "range": "stddev: 0.000209648740886379",
            "extra": "mean: 21.552401733332733 msec\nrounds: 45"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 43.64258702599054,
            "unit": "iter/sec",
            "range": "stddev: 0.00027104547743779343",
            "extra": "mean: 22.913398772727852 msec\nrounds: 44"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 41.21225871370195,
            "unit": "iter/sec",
            "range": "stddev: 0.00032516152836737456",
            "extra": "mean: 24.264624924999012 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 161.60877346207693,
            "unit": "iter/sec",
            "range": "stddev: 0.0024699011082451347",
            "extra": "mean: 6.187782869564688 msec\nrounds: 161"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 49.6827486790475,
            "unit": "iter/sec",
            "range": "stddev: 0.0005691879836284531",
            "extra": "mean: 20.127710857143576 msec\nrounds: 49"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 80.00683544714417,
            "unit": "iter/sec",
            "range": "stddev: 0.00025302501805990203",
            "extra": "mean: 12.498932052632446 msec\nrounds: 76"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 104.62702202383828,
            "unit": "iter/sec",
            "range": "stddev: 0.0005553912544677954",
            "extra": "mean: 9.557760324786456 msec\nrounds: 117"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 159.62917031617403,
            "unit": "iter/sec",
            "range": "stddev: 0.002664889362994061",
            "extra": "mean: 6.264519185430343 msec\nrounds: 151"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 71.23512981676228,
            "unit": "iter/sec",
            "range": "stddev: 0.00028695105928765624",
            "extra": "mean: 14.038017514283954 msec\nrounds: 70"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 57744.79345964931,
            "unit": "iter/sec",
            "range": "stddev: 0.0000019691359542017536",
            "extra": "mean: 17.31757860903557 usec\nrounds: 13529"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 55827.942427655245,
            "unit": "iter/sec",
            "range": "stddev: 0.000001333882967715564",
            "extra": "mean: 17.912177245218235 usec\nrounds: 13896"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 89316.70889210877,
            "unit": "iter/sec",
            "range": "stddev: 9.844347537669892e-7",
            "extra": "mean: 11.196113385771552 usec\nrounds: 13873"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 50832.17140563121,
            "unit": "iter/sec",
            "range": "stddev: 0.000013692941713880702",
            "extra": "mean: 19.67258081540895 usec\nrounds: 11749"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 118403.28942996985,
            "unit": "iter/sec",
            "range": "stddev: 8.128589269755208e-7",
            "extra": "mean: 8.445711304257763 usec\nrounds: 19789"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 111947.44453371334,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013818405204365981",
            "extra": "mean: 8.93276308508183 usec\nrounds: 17711"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 55090.14297605821,
            "unit": "iter/sec",
            "range": "stddev: 0.000005807507479126463",
            "extra": "mean: 18.152067610980662 usec\nrounds: 9954"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 48235.13735629307,
            "unit": "iter/sec",
            "range": "stddev: 0.000005685306041202544",
            "extra": "mean: 20.73177469390027 usec\nrounds: 11025"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 8523.756099820179,
            "unit": "iter/sec",
            "range": "stddev: 0.000024294241050007366",
            "extra": "mean: 117.31917106603936 usec\nrounds: 2993"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2417.2759313238703,
            "unit": "iter/sec",
            "range": "stddev: 0.00013795176199179443",
            "extra": "mean: 413.6888085640805 usec\nrounds: 1191"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 11764.91908293863,
            "unit": "iter/sec",
            "range": "stddev: 0.0006975851680807267",
            "extra": "mean: 84.99845965368263 usec\nrounds: 13917"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 131.90620202734772,
            "unit": "iter/sec",
            "range": "stddev: 0.0038097169322201824",
            "extra": "mean: 7.581144666667553 msec\nrounds: 132"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 97.48561475947378,
            "unit": "iter/sec",
            "range": "stddev: 0.0046247409619740885",
            "extra": "mean: 10.257923720000122 msec\nrounds: 100"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1079.969332921133,
            "unit": "iter/sec",
            "range": "stddev: 0.000040008209251243815",
            "extra": "mean: 925.9522187497403 usec\nrounds: 896"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 231.238148828089,
            "unit": "iter/sec",
            "range": "stddev: 0.010096384410887227",
            "extra": "mean: 4.324545949999958 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 133.17684726678155,
            "unit": "iter/sec",
            "range": "stddev: 0.004929749840671443",
            "extra": "mean: 7.508812684210697 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 894.4866319071024,
            "unit": "iter/sec",
            "range": "stddev: 0.0032290059910100033",
            "extra": "mean: 1.1179596925534105 msec\nrounds: 940"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 220.33667509125158,
            "unit": "iter/sec",
            "range": "stddev: 0.010334719944741314",
            "extra": "mean: 4.538509077464539 msec\nrounds: 426"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "4ba25572edbc43dcfb22843d56b0051da45ec570",
          "message": "docs: add Oort welcome page; test: speed up and add slow marker\n\nAdd the Oort-cloud welcome text to the docs homepage. Compile the JSON\nshowcase once per test module, move it out of the generic example matrix, and\nmark it slow. The default suite now skips slow tests and CI runs them in a\nparallel job.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T05:00:36+08:00",
          "tree_id": "88b1091ccfd2a11e857696be648c951a16001f4c",
          "url": "https://github.com/fyabc/oort-lang.py/commit/4ba25572edbc43dcfb22843d56b0051da45ec570"
        },
        "date": 1795122081765,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 21.519363930636153,
            "unit": "iter/sec",
            "range": "stddev: 0.006023764950203041",
            "extra": "mean: 46.46977500001034 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.6005975642776054,
            "unit": "iter/sec",
            "range": "stddev: 0.013868484284468614",
            "extra": "mean: 624.7666635999963 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 24.84270565162762,
            "unit": "iter/sec",
            "range": "stddev: 0.0003373013333073301",
            "extra": "mean: 40.25326443999802 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.921853874104983,
            "unit": "iter/sec",
            "range": "stddev: 0.00047164037157241656",
            "extra": "mean: 45.61657995454673 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 20.335110930603218,
            "unit": "iter/sec",
            "range": "stddev: 0.0010218163160154536",
            "extra": "mean: 49.17602876191127 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 91.45439665702906,
            "unit": "iter/sec",
            "range": "stddev: 0.0017540803564199089",
            "extra": "mean: 10.934411428574453 msec\nrounds: 91"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 25.9150418114075,
            "unit": "iter/sec",
            "range": "stddev: 0.000455197220230073",
            "extra": "mean: 38.58762826922438 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 41.714157556777494,
            "unit": "iter/sec",
            "range": "stddev: 0.0003887213756783996",
            "extra": "mean: 23.972676390237332 msec\nrounds: 41"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 90.10991375841189,
            "unit": "iter/sec",
            "range": "stddev: 0.00014681618897740203",
            "extra": "mean: 11.097558063156493 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 91.08984684087268,
            "unit": "iter/sec",
            "range": "stddev: 0.002185723622109421",
            "extra": "mean: 10.978171933332229 msec\nrounds: 90"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 38.48403834151185,
            "unit": "iter/sec",
            "range": "stddev: 0.0004837012120638894",
            "extra": "mean: 25.984798973690946 msec\nrounds: 38"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 30808.750588966457,
            "unit": "iter/sec",
            "range": "stddev: 0.000002999325041954794",
            "extra": "mean: 32.458310735850816 usec\nrounds: 13143"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 30807.343620960775,
            "unit": "iter/sec",
            "range": "stddev: 0.000003243773776071069",
            "extra": "mean: 32.45979310334363 usec\nrounds: 14123"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 41572.627985042105,
            "unit": "iter/sec",
            "range": "stddev: 0.0000028376372600530283",
            "extra": "mean: 24.054288806562855 usec\nrounds: 12981"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 28005.719635263245,
            "unit": "iter/sec",
            "range": "stddev: 0.000008781677837332273",
            "extra": "mean: 35.706991751101285 usec\nrounds: 10426"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 63844.32436582069,
            "unit": "iter/sec",
            "range": "stddev: 0.000001991410581430231",
            "extra": "mean: 15.663099420868079 usec\nrounds: 19503"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 60016.93408941647,
            "unit": "iter/sec",
            "range": "stddev: 0.0000021236593744141427",
            "extra": "mean: 16.661964080173536 usec\nrounds: 17205"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 26240.436113852975,
            "unit": "iter/sec",
            "range": "stddev: 0.000009888086985404442",
            "extra": "mean: 38.10912271660284 usec\nrounds: 10292"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 24278.310931397347,
            "unit": "iter/sec",
            "range": "stddev: 0.000009377813444256681",
            "extra": "mean: 41.189026815978934 usec\nrounds: 9994"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 5171.957440708919,
            "unit": "iter/sec",
            "range": "stddev: 0.000033602417022087626",
            "extra": "mean: 193.35039227680306 usec\nrounds: 2771"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1393.2199110054853,
            "unit": "iter/sec",
            "range": "stddev: 0.0007680008458540344",
            "extra": "mean: 717.761777663873 usec\nrounds: 976"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 8129.051493278927,
            "unit": "iter/sec",
            "range": "stddev: 0.0005257327074033423",
            "extra": "mean: 123.01558193188917 usec\nrounds: 3509"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 75.13071821488856,
            "unit": "iter/sec",
            "range": "stddev: 0.00016136201413384136",
            "extra": "mean: 13.310134972220075 msec\nrounds: 72"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 55.134999424470806,
            "unit": "iter/sec",
            "range": "stddev: 0.0012841042558338449",
            "extra": "mean: 18.137299545452898 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 580.6125275888609,
            "unit": "iter/sec",
            "range": "stddev: 0.000051969415264330155",
            "extra": "mean: 1.722319020832621 msec\nrounds: 528"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 212.93979259696926,
            "unit": "iter/sec",
            "range": "stddev: 0.005507857071538026",
            "extra": "mean: 4.696163116363591 msec\nrounds: 275"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 75.90026631668857,
            "unit": "iter/sec",
            "range": "stddev: 0.0027418032321529294",
            "extra": "mean: 13.175184337661868 msec\nrounds: 77"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 711.3681115397734,
            "unit": "iter/sec",
            "range": "stddev: 0.0018056489428529751",
            "extra": "mean: 1.4057419552241046 msec\nrounds: 737"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 224.34422505978978,
            "unit": "iter/sec",
            "range": "stddev: 0.005355741917754979",
            "extra": "mean: 4.457435887790252 msec\nrounds: 303"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "2600bad3ec3ea9ae2c57953ecd0abed477adfd07",
          "message": "release: 0.3.0\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T05:08:33+08:00",
          "tree_id": "a1d15ab61440575fd0f6e7417eac80558556eaae",
          "url": "https://github.com/fyabc/oort-lang.py/commit/2600bad3ec3ea9ae2c57953ecd0abed477adfd07"
        },
        "date": 1795122562801,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 37.51069697234313,
            "unit": "iter/sec",
            "range": "stddev: 0.003512823466300935",
            "extra": "mean: 26.659062100000597 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.1014972756616097,
            "unit": "iter/sec",
            "range": "stddev: 0.0015960561246774216",
            "extra": "mean: 475.85119979999604 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 31.757632260901836,
            "unit": "iter/sec",
            "range": "stddev: 0.00028671303534352896",
            "extra": "mean: 31.488493593747613 msec\nrounds: 32"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 28.272042584254383,
            "unit": "iter/sec",
            "range": "stddev: 0.0009910034020309613",
            "extra": "mean: 35.37063150000108 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 26.05416337493984,
            "unit": "iter/sec",
            "range": "stddev: 0.0006650910268968484",
            "extra": "mean: 38.38158169230829 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 116.51297382750852,
            "unit": "iter/sec",
            "range": "stddev: 0.00011364454969469633",
            "extra": "mean: 8.58273518518589 msec\nrounds: 108"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 33.626203056535545,
            "unit": "iter/sec",
            "range": "stddev: 0.00031254290920032437",
            "extra": "mean: 29.738712941175837 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 53.80912386752752,
            "unit": "iter/sec",
            "range": "stddev: 0.00020507041154736966",
            "extra": "mean: 18.584208924529165 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 160.84503154221485,
            "unit": "iter/sec",
            "range": "stddev: 0.00015866338170094038",
            "extra": "mean: 6.217164374999941 msec\nrounds: 168"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 115.36392519553748,
            "unit": "iter/sec",
            "range": "stddev: 0.0015865579211761",
            "extra": "mean: 8.668221008474166 msec\nrounds: 118"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 49.183888476316,
            "unit": "iter/sec",
            "range": "stddev: 0.0002880374582361456",
            "extra": "mean: 20.331861326530536 msec\nrounds: 49"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 41203.64876752429,
            "unit": "iter/sec",
            "range": "stddev: 0.0000020234262059890626",
            "extra": "mean: 24.269695279709683 usec\nrounds: 17393"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 39048.67682074195,
            "unit": "iter/sec",
            "range": "stddev: 0.000002028817829323982",
            "extra": "mean: 25.609062365688615 usec\nrounds: 17221"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 57236.560540849576,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018111866328100643",
            "extra": "mean: 17.471350314390445 usec\nrounds: 17176"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 36242.19960102415,
            "unit": "iter/sec",
            "range": "stddev: 0.000008869694074840068",
            "extra": "mean: 27.592144268521203 usec\nrounds: 12449"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 81627.53138496929,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013771302751386783",
            "extra": "mean: 12.25076861976666 usec\nrounds: 27068"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 75961.93108002485,
            "unit": "iter/sec",
            "range": "stddev: 0.00000134070209791726",
            "extra": "mean: 13.164488919410353 usec\nrounds: 21840"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 33978.80126026539,
            "unit": "iter/sec",
            "range": "stddev: 0.000005672592053334121",
            "extra": "mean: 29.430114156775566 usec\nrounds: 11747"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 29349.758160800222,
            "unit": "iter/sec",
            "range": "stddev: 0.00018496590505535113",
            "extra": "mean: 34.0718310018516 usec\nrounds: 12367"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6725.698619978645,
            "unit": "iter/sec",
            "range": "stddev: 0.000025269316424443913",
            "extra": "mean: 148.68343892625614 usec\nrounds: 2980"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1905.180128682745,
            "unit": "iter/sec",
            "range": "stddev: 0.00012468590588208758",
            "extra": "mean: 524.8847523364666 usec\nrounds: 1284"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 10515.714440814514,
            "unit": "iter/sec",
            "range": "stddev: 0.00035360035114345744",
            "extra": "mean: 95.09577362796314 usec\nrounds: 11808"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 94.39779511870388,
            "unit": "iter/sec",
            "range": "stddev: 0.002127850302842704",
            "extra": "mean: 10.593467768421013 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 71.59689665597975,
            "unit": "iter/sec",
            "range": "stddev: 0.00009711281518784518",
            "extra": "mean: 13.967085819444947 msec\nrounds: 72"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 760.4885965470409,
            "unit": "iter/sec",
            "range": "stddev: 0.000031615351585939664",
            "extra": "mean: 1.3149441090115594 msec\nrounds: 688"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 281.84882717957265,
            "unit": "iter/sec",
            "range": "stddev: 0.003954924062492792",
            "extra": "mean: 3.5480012814205395 msec\nrounds: 366"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 96.59553065405224,
            "unit": "iter/sec",
            "range": "stddev: 0.00228045394452615",
            "extra": "mean: 10.352445845361164 msec\nrounds: 97"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 944.0165125958339,
            "unit": "iter/sec",
            "range": "stddev: 0.0014540406016580445",
            "extra": "mean: 1.0593035043955152 msec\nrounds: 910"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 304.81793499231895,
            "unit": "iter/sec",
            "range": "stddev: 0.003407757233282239",
            "extra": "mean: 3.280646855721265 msec\nrounds: 402"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "46886b3ead29c8d3a8161a3193d5def3ec52aae1",
          "message": "docs: propose a unified equality protocol\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T05:21:12+08:00",
          "tree_id": "bcc16d09f6cedb424afa253a5d7f4eb6a61d3971",
          "url": "https://github.com/fyabc/oort-lang.py/commit/46886b3ead29c8d3a8161a3193d5def3ec52aae1"
        },
        "date": 1795123315271,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 21.456568111905682,
            "unit": "iter/sec",
            "range": "stddev: 0.0052070541093384715",
            "extra": "mean: 46.605775666665274 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.0999387988796503,
            "unit": "iter/sec",
            "range": "stddev: 0.004716325982259366",
            "extra": "mean: 476.2043544000022 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 32.374882268984365,
            "unit": "iter/sec",
            "range": "stddev: 0.0004933981126367728",
            "extra": "mean: 30.888143212122674 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 30.41087726212537,
            "unit": "iter/sec",
            "range": "stddev: 0.00014532190558146896",
            "extra": "mean: 32.88297116129006 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 29.115981699171474,
            "unit": "iter/sec",
            "range": "stddev: 0.00026588812449677",
            "extra": "mean: 34.345398700001795 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 113.16216681683846,
            "unit": "iter/sec",
            "range": "stddev: 0.0013470941557751268",
            "extra": "mean: 8.836875681415465 msec\nrounds: 113"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 35.4051647025062,
            "unit": "iter/sec",
            "range": "stddev: 0.00024009983029859544",
            "extra": "mean: 28.244466828570175 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 55.11134492215625,
            "unit": "iter/sec",
            "range": "stddev: 0.00022002849420445117",
            "extra": "mean: 18.14508430909246 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 92.2028911730103,
            "unit": "iter/sec",
            "range": "stddev: 0.00020083651092497523",
            "extra": "mean: 10.845646891089254 msec\nrounds: 101"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 111.19852907225969,
            "unit": "iter/sec",
            "range": "stddev: 0.0021699541781550996",
            "extra": "mean: 8.992924711712455 msec\nrounds: 111"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 50.92433651895195,
            "unit": "iter/sec",
            "range": "stddev: 0.00017830819647166003",
            "extra": "mean: 19.636976509803738 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 40040.30673779957,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015389126486223608",
            "extra": "mean: 24.974833648213842 usec\nrounds: 17998"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 38627.4353538739,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015255841692883634",
            "extra": "mean: 25.888335346077053 usec\nrounds: 15071"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 61068.17014654897,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012904431982209119",
            "extra": "mean: 16.375142690541406 usec\nrounds: 12860"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 41638.15352925219,
            "unit": "iter/sec",
            "range": "stddev: 0.000009339352407588757",
            "extra": "mean: 24.016434813745207 usec\nrounds: 13960"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 79989.26448716773,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011861421409199347",
            "extra": "mean: 12.501677649010324 usec\nrounds: 23462"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 76298.77235158996,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011024616479112755",
            "extra": "mean: 13.106370773463192 usec\nrounds: 22329"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 40045.18122612936,
            "unit": "iter/sec",
            "range": "stddev: 0.000005828657087098628",
            "extra": "mean: 24.971793593669716 usec\nrounds: 11395"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 36129.407968427484,
            "unit": "iter/sec",
            "range": "stddev: 0.000006704425914507651",
            "extra": "mean: 27.67828359860956 usec\nrounds: 11749"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6912.484654397536,
            "unit": "iter/sec",
            "range": "stddev: 0.0004608560919988009",
            "extra": "mean: 144.6657822761063 usec\nrounds: 3137"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1844.630356364209,
            "unit": "iter/sec",
            "range": "stddev: 0.00012727517687580506",
            "extra": "mean: 542.1140319792921 usec\nrounds: 1157"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9627.603612514406,
            "unit": "iter/sec",
            "range": "stddev: 0.0004029782079807546",
            "extra": "mean: 103.86800706046452 usec\nrounds: 11614"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 94.83377388922356,
            "unit": "iter/sec",
            "range": "stddev: 0.004535927536866357",
            "extra": "mean: 10.544766479167134 msec\nrounds: 96"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 73.17922763716591,
            "unit": "iter/sec",
            "range": "stddev: 0.00006892689048355202",
            "extra": "mean: 13.665079999998865 msec\nrounds: 73"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 767.0609856487324,
            "unit": "iter/sec",
            "range": "stddev: 0.0000386338983416812",
            "extra": "mean: 1.3036773069018266 msec\nrounds: 681"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 215.52887057503358,
            "unit": "iter/sec",
            "range": "stddev: 0.005879156487402138",
            "extra": "mean: 4.639749641576965 msec\nrounds: 279"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 102.56024464135496,
            "unit": "iter/sec",
            "range": "stddev: 0.00015769670016588193",
            "extra": "mean: 9.750366757576687 msec\nrounds: 99"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 732.328551638723,
            "unit": "iter/sec",
            "range": "stddev: 0.0017683424390934378",
            "extra": "mean: 1.3655073228570862 msec\nrounds: 700"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 239.81650470739768,
            "unit": "iter/sec",
            "range": "stddev: 0.005113424891186134",
            "extra": "mean: 4.169854786350545 msec\nrounds: 337"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "559dd42289ef8f95ea8a84c86e0804d6abeedcd5",
          "message": "docs: add OP 0016 and equality implementation to site nav\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T05:30:14+08:00",
          "tree_id": "6168ba70bd20c2933514326a80f4c09e70026c24",
          "url": "https://github.com/fyabc/oort-lang.py/commit/559dd42289ef8f95ea8a84c86e0804d6abeedcd5"
        },
        "date": 1795123855303,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 25.114373761963364,
            "unit": "iter/sec",
            "range": "stddev: 0.0051164773658932015",
            "extra": "mean: 39.817835374996946 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.889071605333563,
            "unit": "iter/sec",
            "range": "stddev: 0.0029489930207537234",
            "extra": "mean: 346.131953999992 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 46.82284035208275,
            "unit": "iter/sec",
            "range": "stddev: 0.0002602897230770101",
            "extra": "mean: 21.35709821276399 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 43.57857626794751,
            "unit": "iter/sec",
            "range": "stddev: 0.00043873529676049855",
            "extra": "mean: 22.947055311109605 msec\nrounds: 45"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 41.25280685355488,
            "unit": "iter/sec",
            "range": "stddev: 0.0017452408696305426",
            "extra": "mean: 24.240774780488103 msec\nrounds: 41"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 165.07040001368173,
            "unit": "iter/sec",
            "range": "stddev: 0.00013722431595421903",
            "extra": "mean: 6.05802130434721 msec\nrounds: 161"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 50.25746350749174,
            "unit": "iter/sec",
            "range": "stddev: 0.0003107201292959223",
            "extra": "mean: 19.89754217999746 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 80.40342380787513,
            "unit": "iter/sec",
            "range": "stddev: 0.00029384805854820164",
            "extra": "mean: 12.437281307690467 msec\nrounds: 78"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 104.40821972206841,
            "unit": "iter/sec",
            "range": "stddev: 0.00021133432905080042",
            "extra": "mean: 9.577789973451997 msec\nrounds: 113"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 158.78305286308674,
            "unit": "iter/sec",
            "range": "stddev: 0.003012015673704273",
            "extra": "mean: 6.2979013312098635 msec\nrounds: 157"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 70.6910255414302,
            "unit": "iter/sec",
            "range": "stddev: 0.00026901277281852175",
            "extra": "mean: 14.146067231885407 msec\nrounds: 69"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 58200.163848847405,
            "unit": "iter/sec",
            "range": "stddev: 0.0000034481465611808634",
            "extra": "mean: 17.182082211952466 usec\nrounds: 18951"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 56138.02380974657,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011975418833438992",
            "extra": "mean: 17.813238374564623 usec\nrounds: 16709"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 90087.27779233332,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010102462715729324",
            "extra": "mean: 11.100346514023567 usec\nrounds: 15705"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 56226.920327369095,
            "unit": "iter/sec",
            "range": "stddev: 0.000006021031964338672",
            "extra": "mean: 17.78507508819114 usec\nrounds: 14463"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 117823.50653537177,
            "unit": "iter/sec",
            "range": "stddev: 0.000001038921935705059",
            "extra": "mean: 8.487270744227853 usec\nrounds: 25260"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 112371.77134870655,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011621635288587028",
            "extra": "mean: 8.899032096742957 usec\nrounds: 20999"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 52933.72551878345,
            "unit": "iter/sec",
            "range": "stddev: 0.0000051749655393025416",
            "extra": "mean: 18.891547689103263 usec\nrounds: 9845"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 42099.614626487,
            "unit": "iter/sec",
            "range": "stddev: 0.0002598681710332924",
            "extra": "mean: 23.75318655223151 usec\nrounds: 11407"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 8619.900396645917,
            "unit": "iter/sec",
            "range": "stddev: 0.000020669835024898936",
            "extra": "mean: 116.010621235149 usec\nrounds: 3287"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2466.8879265305595,
            "unit": "iter/sec",
            "range": "stddev: 0.00010430837431738536",
            "extra": "mean: 405.3690438245421 usec\nrounds: 1255"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 11494.343745718288,
            "unit": "iter/sec",
            "range": "stddev: 0.0005567570781831742",
            "extra": "mean: 86.99931219409599 usec\nrounds: 5109"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 134.64445122169553,
            "unit": "iter/sec",
            "range": "stddev: 0.0030280809317597135",
            "extra": "mean: 7.426967772726663 msec\nrounds: 132"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 98.5668072779312,
            "unit": "iter/sec",
            "range": "stddev: 0.0035557286749795147",
            "extra": "mean: 10.1454031800003 msec\nrounds: 100"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1083.3558669957933,
            "unit": "iter/sec",
            "range": "stddev: 0.000030494196293866052",
            "extra": "mean: 923.0577231958472 usec\nrounds: 914"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 342.63966832964667,
            "unit": "iter/sec",
            "range": "stddev: 0.004856673932494692",
            "extra": "mean: 2.9185178846190114 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 142.30301507398994,
            "unit": "iter/sec",
            "range": "stddev: 0.0024340920566420644",
            "extra": "mean: 7.027257992250224 msec\nrounds: 129"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1100.903827856939,
            "unit": "iter/sec",
            "range": "stddev: 0.001974872779817518",
            "extra": "mean: 908.3445571686656 usec\nrounds: 1102"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 297.64718008591143,
            "unit": "iter/sec",
            "range": "stddev: 0.0062250935757819075",
            "extra": "mean: 3.3596824257208313 msec\nrounds: 451"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "95e051fc9482d03bfd12bef0797654d2e45ec36b",
          "message": "release: 0.3.1\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T05:35:36+08:00",
          "tree_id": "ba7853ee63f87eb3c805e5a5c18cfe90bbe977ea",
          "url": "https://github.com/fyabc/oort-lang.py/commit/95e051fc9482d03bfd12bef0797654d2e45ec36b"
        },
        "date": 1795124178911,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 24.5318927715254,
            "unit": "iter/sec",
            "range": "stddev: 0.005620548742567172",
            "extra": "mean: 40.763263125001004 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.8953378546608888,
            "unit": "iter/sec",
            "range": "stddev: 0.0014952794649210378",
            "extra": "mean: 345.3828361999996 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 46.84362987380854,
            "unit": "iter/sec",
            "range": "stddev: 0.0002451971386603712",
            "extra": "mean: 21.34761978723441 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 43.423202838827955,
            "unit": "iter/sec",
            "range": "stddev: 0.0001459217313431774",
            "extra": "mean: 23.029162627907876 msec\nrounds: 43"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 40.9034579814343,
            "unit": "iter/sec",
            "range": "stddev: 0.0004045483629460591",
            "extra": "mean: 24.44781075609526 msec\nrounds: 41"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 164.06883693022465,
            "unit": "iter/sec",
            "range": "stddev: 0.00009182617560284289",
            "extra": "mean: 6.095002675159335 msec\nrounds: 157"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 47.49667693134622,
            "unit": "iter/sec",
            "range": "stddev: 0.002398198468012176",
            "extra": "mean: 21.05410451020487 msec\nrounds: 49"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 79.59248646927277,
            "unit": "iter/sec",
            "range": "stddev: 0.00047064538189476576",
            "extra": "mean: 12.564000000000716 msec\nrounds: 77"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 105.62893392958921,
            "unit": "iter/sec",
            "range": "stddev: 0.00011329414539817254",
            "extra": "mean: 9.467103025640553 msec\nrounds: 117"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 158.72507022771072,
            "unit": "iter/sec",
            "range": "stddev: 0.0018041118565473566",
            "extra": "mean: 6.3002019691368005 msec\nrounds: 162"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 70.29575798118864,
            "unit": "iter/sec",
            "range": "stddev: 0.00027097524368400647",
            "extra": "mean: 14.225609463768825 msec\nrounds: 69"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 56742.35401927269,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015221352218458447",
            "extra": "mean: 17.623519807802605 usec\nrounds: 19563"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 54736.54246538631,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015226143165507991",
            "extra": "mean: 18.269330779019686 usec\nrounds: 16573"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 87875.09497938988,
            "unit": "iter/sec",
            "range": "stddev: 9.343888605105211e-7",
            "extra": "mean: 11.379788553679957 usec\nrounds: 14188"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 53366.403308134075,
            "unit": "iter/sec",
            "range": "stddev: 0.0000075404554785802605",
            "extra": "mean: 18.738381041459107 usec\nrounds: 12828"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 116807.88803573896,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010321919044159757",
            "extra": "mean: 8.561065667877125 usec\nrounds: 23695"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 110377.54295373723,
            "unit": "iter/sec",
            "range": "stddev: 0.000001106831703634025",
            "extra": "mean: 9.059813919024563 usec\nrounds: 20217"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 47011.884864881344,
            "unit": "iter/sec",
            "range": "stddev: 0.00025122459745377453",
            "extra": "mean: 21.27121690343066 usec\nrounds: 12033"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 46965.89469309407,
            "unit": "iter/sec",
            "range": "stddev: 0.000005117115987716872",
            "extra": "mean: 21.292046207884578 usec\nrounds: 11946"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 8528.670155439491,
            "unit": "iter/sec",
            "range": "stddev: 0.00002230136597145028",
            "extra": "mean: 117.25157401734091 usec\nrounds: 3587"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2423.642143702547,
            "unit": "iter/sec",
            "range": "stddev: 0.00010785494807730589",
            "extra": "mean: 412.6021667837155 usec\nrounds: 1421"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 11130.02391420539,
            "unit": "iter/sec",
            "range": "stddev: 0.0006493518882693265",
            "extra": "mean: 89.84706661085313 usec\nrounds: 4774"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 127.4800063836948,
            "unit": "iter/sec",
            "range": "stddev: 0.003970248761484469",
            "extra": "mean: 7.84436735114491 msec\nrounds: 131"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 98.00462344186758,
            "unit": "iter/sec",
            "range": "stddev: 0.003236041194484391",
            "extra": "mean: 10.203600247422612 msec\nrounds: 97"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1054.473600484561,
            "unit": "iter/sec",
            "range": "stddev: 0.000026061292215019522",
            "extra": "mean: 948.3404795914008 usec\nrounds: 882"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 227.770872524148,
            "unit": "iter/sec",
            "range": "stddev: 0.00860820630805077",
            "extra": "mean: 4.390377000000214 msec\nrounds: 367"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 134.85486870868363,
            "unit": "iter/sec",
            "range": "stddev: 0.003619997563614907",
            "extra": "mean: 7.415379285713603 msec\nrounds: 133"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1012.3458160214948,
            "unit": "iter/sec",
            "range": "stddev: 0.0020419794669483643",
            "extra": "mean: 987.80474436096 usec\nrounds: 1064"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 277.63810627279486,
            "unit": "iter/sec",
            "range": "stddev: 0.0064102210063095594",
            "extra": "mean: 3.6018110533337397 msec\nrounds: 450"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "c1b92185ff841137b4f82849bbb7a5f9a0bc707e",
          "message": "docs: document the oort-core thin probe\n\n- add OP 0017, the core probe spec and implementation notes\n- update roadmap, conformance, annotation/module docs, README and changelog\n- record the cross-language research behind the scope and dialect boundary\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-20T06:06:33+08:00",
          "tree_id": "8c462818f84c093ebd9f3a3f88e3f8e26f14c9c1",
          "url": "https://github.com/fyabc/oort-lang.py/commit/c1b92185ff841137b4f82849bbb7a5f9a0bc707e"
        },
        "date": 1795126039923,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 21.626116892520898,
            "unit": "iter/sec",
            "range": "stddev: 0.004681539865239575",
            "extra": "mean: 46.24038633333368 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.0789109189743806,
            "unit": "iter/sec",
            "range": "stddev: 0.001264467252487006",
            "extra": "mean: 481.021091800001 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 32.11953578405767,
            "unit": "iter/sec",
            "range": "stddev: 0.0013142137185937206",
            "extra": "mean: 31.1337002727276 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 29.606925694845575,
            "unit": "iter/sec",
            "range": "stddev: 0.0015164897048197965",
            "extra": "mean: 33.77588103225777 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 29.79910261512292,
            "unit": "iter/sec",
            "range": "stddev: 0.0001376166194229307",
            "extra": "mean: 33.55805753333338 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 113.86810623094752,
            "unit": "iter/sec",
            "range": "stddev: 0.0011992809372323519",
            "extra": "mean: 8.782090377193049 msec\nrounds: 114"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 35.32015961627496,
            "unit": "iter/sec",
            "range": "stddev: 0.0002017523403626149",
            "extra": "mean: 28.312442833333524 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 55.52606263499577,
            "unit": "iter/sec",
            "range": "stddev: 0.0002517081200791505",
            "extra": "mean: 18.009560781818188 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 91.53670986381722,
            "unit": "iter/sec",
            "range": "stddev: 0.00025912969489620084",
            "extra": "mean: 10.924578799999907 msec\nrounds: 100"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 114.00364887818347,
            "unit": "iter/sec",
            "range": "stddev: 0.0014989510155495208",
            "extra": "mean: 8.771649064220146 msec\nrounds: 109"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 50.13303085495507,
            "unit": "iter/sec",
            "range": "stddev: 0.00012506260902813476",
            "extra": "mean: 19.946928860000526 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 40320.48267144883,
            "unit": "iter/sec",
            "range": "stddev: 0.000001675299054685573",
            "extra": "mean: 24.801290404891557 usec\nrounds: 19979"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 38831.020098444445,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018322888537756301",
            "extra": "mean: 25.752606999888204 usec\nrounds: 16486"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 60425.7299751506,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013138114098087367",
            "extra": "mean: 16.549241530242806 usec\nrounds: 17592"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 42000.09285182781,
            "unit": "iter/sec",
            "range": "stddev: 0.000008481993532233266",
            "extra": "mean: 23.80947117254958 usec\nrounds: 14899"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 81115.48540989263,
            "unit": "iter/sec",
            "range": "stddev: 0.000001240294008975491",
            "extra": "mean: 12.328102272294887 usec\nrounds: 24777"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 75738.99401131786,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012216156467501318",
            "extra": "mean: 13.203238477798736 usec\nrounds: 23650"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 38639.05010367033,
            "unit": "iter/sec",
            "range": "stddev: 0.000006004309985036443",
            "extra": "mean: 25.880553412078054 usec\nrounds: 12441"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 34514.68677552463,
            "unit": "iter/sec",
            "range": "stddev: 0.000008019742086692464",
            "extra": "mean: 28.973173261103707 usec\nrounds: 12738"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 7295.773253961576,
            "unit": "iter/sec",
            "range": "stddev: 0.0000268850261313177",
            "extra": "mean: 137.06566325330957 usec\nrounds: 2539"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1695.9914985817957,
            "unit": "iter/sec",
            "range": "stddev: 0.000566319656536529",
            "extra": "mean: 589.6255970835996 usec\nrounds: 1303"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 8397.315842453016,
            "unit": "iter/sec",
            "range": "stddev: 0.00036303441486374",
            "extra": "mean: 119.08567198871503 usec\nrounds: 8518"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 93.90335982675073,
            "unit": "iter/sec",
            "range": "stddev: 0.0019112684666439071",
            "extra": "mean: 10.649246223404297 msec\nrounds: 94"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 71.52659286742873,
            "unit": "iter/sec",
            "range": "stddev: 0.00011660026816359432",
            "extra": "mean: 13.980814126760578 msec\nrounds: 71"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 750.9157484599041,
            "unit": "iter/sec",
            "range": "stddev: 0.00005170955820883655",
            "extra": "mean: 1.3317073214284785 msec\nrounds: 672"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 212.2712540201994,
            "unit": "iter/sec",
            "range": "stddev: 0.004141018445950682",
            "extra": "mean: 4.7109534666660124 msec\nrounds: 45"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 99.01919132902754,
            "unit": "iter/sec",
            "range": "stddev: 0.0019182497195779932",
            "extra": "mean: 10.099052381443247 msec\nrounds: 97"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 754.3149604432494,
            "unit": "iter/sec",
            "range": "stddev: 0.0013929505050201752",
            "extra": "mean: 1.325706173734618 msec\nrounds: 731"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 251.06689972141106,
            "unit": "iter/sec",
            "range": "stddev: 0.003908610493816504",
            "extra": "mean: 3.98300214448667 msec\nrounds: 263"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "31f316edd6c7ec17c6914e16767d55449bd5007e",
          "message": "feat: support oort-core module imports\n\n- resolve same-dialect core imports with typed module exports\n- support import/from, aliases, namespaces and re-exports\n- cache compiled units and detect circular imports at compile time\n- reject object/core, native and missing-export imports\n- add core module tests, examples and documentation\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T11:34:40+08:00",
          "tree_id": "cda2fdab0d79f8abe5b46db105eadde7d468d3bd",
          "url": "https://github.com/fyabc/oort-lang.py/commit/31f316edd6c7ec17c6914e16767d55449bd5007e"
        },
        "date": 1795232208636,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 21.91150739013432,
            "unit": "iter/sec",
            "range": "stddev: 0.0052111288764899975",
            "extra": "mean: 45.63811983333702 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.1351800556879468,
            "unit": "iter/sec",
            "range": "stddev: 0.002244213439460808",
            "extra": "mean: 468.3445769999963 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 33.53620695883549,
            "unit": "iter/sec",
            "range": "stddev: 0.0001726642646394886",
            "extra": "mean: 29.81851827272728 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 31.090006364132947,
            "unit": "iter/sec",
            "range": "stddev: 0.00019561399235850591",
            "extra": "mean: 32.16467659375111 msec\nrounds: 32"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 29.59948186775326,
            "unit": "iter/sec",
            "range": "stddev: 0.001292401118301963",
            "extra": "mean: 33.784375161290775 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 115.44613651493715,
            "unit": "iter/sec",
            "range": "stddev: 0.0013668895555426542",
            "extra": "mean: 8.66204820869526 msec\nrounds: 115"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 36.536557060666624,
            "unit": "iter/sec",
            "range": "stddev: 0.000175366644346751",
            "extra": "mean: 27.369847638888462 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 57.07656135787339,
            "unit": "iter/sec",
            "range": "stddev: 0.00023904737138816479",
            "extra": "mean: 17.520326666666925 msec\nrounds: 57"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 93.17116528886281,
            "unit": "iter/sec",
            "range": "stddev: 0.00019887632832766628",
            "extra": "mean: 10.732934346153709 msec\nrounds: 104"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 115.12141210652922,
            "unit": "iter/sec",
            "range": "stddev: 0.0018311308256962577",
            "extra": "mean: 8.686481356523284 msec\nrounds: 115"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 51.28998376464197,
            "unit": "iter/sec",
            "range": "stddev: 0.0002966560821905599",
            "extra": "mean: 19.496984139998403 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 40564.47515147999,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015448275254455804",
            "extra": "mean: 24.652112378274303 usec\nrounds: 20956"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 39616.39114013941,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015549066305780744",
            "extra": "mean: 25.24207711052201 usec\nrounds: 16418"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 63534.04406033514,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012846584016638777",
            "extra": "mean: 15.73959307627812 usec\nrounds: 17534"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 42537.30560065057,
            "unit": "iter/sec",
            "range": "stddev: 0.000008694797591972177",
            "extra": "mean: 23.50877625837932 usec\nrounds: 13529"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 84805.9415430369,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010107534693997788",
            "extra": "mean: 11.79162664555201 usec\nrounds: 23929"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 78929.13414448968,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012548501652211779",
            "extra": "mean: 12.6695929309116 usec\nrounds: 20144"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 40526.692966306924,
            "unit": "iter/sec",
            "range": "stddev: 0.000006212894825795313",
            "extra": "mean: 24.675095025182042 usec\nrounds: 8945"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 37348.60401973346,
            "unit": "iter/sec",
            "range": "stddev: 0.000007184161547209741",
            "extra": "mean: 26.774762437483375 usec\nrounds: 13407"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 7463.5802781229995,
            "unit": "iter/sec",
            "range": "stddev: 0.00002692885635166288",
            "extra": "mean: 133.98395444759495 usec\nrounds: 3249"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1691.387236705682,
            "unit": "iter/sec",
            "range": "stddev: 0.0006549378060240435",
            "extra": "mean: 591.230664568394 usec\nrounds: 1112"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9010.405411040314,
            "unit": "iter/sec",
            "range": "stddev: 0.00041845392256612153",
            "extra": "mean: 110.98279759695552 usec\nrounds: 10820"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 96.61152399928115,
            "unit": "iter/sec",
            "range": "stddev: 0.003013286561580843",
            "extra": "mean: 10.350732072163986 msec\nrounds: 97"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 73.42991090711885,
            "unit": "iter/sec",
            "range": "stddev: 0.00007814405403503952",
            "extra": "mean: 13.618428616437996 msec\nrounds: 73"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 780.2634321900135,
            "unit": "iter/sec",
            "range": "stddev: 0.00003776649676854484",
            "extra": "mean: 1.2816184364724594 msec\nrounds: 669"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 226.6827967233777,
            "unit": "iter/sec",
            "range": "stddev: 0.005050013985726717",
            "extra": "mean: 4.41145077815634 msec\nrounds: 293"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 101.8508363518557,
            "unit": "iter/sec",
            "range": "stddev: 0.002254701739106261",
            "extra": "mean: 9.81827971000044 msec\nrounds: 100"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 748.7985475917029,
            "unit": "iter/sec",
            "range": "stddev: 0.0018819421235867593",
            "extra": "mean: 1.3354726758167665 msec\nrounds: 765"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 241.47985661878556,
            "unit": "iter/sec",
            "range": "stddev: 0.00505496158808478",
            "extra": "mean: 4.141132159021692 msec\nrounds: 327"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "86f8fdf57c73f6fd0048a0bf52f0f9ec4ee9997c",
          "message": "docs: document oort-core ADTs and match\n\n- add ADT/match sections to spec 11, conformance and implementation notes\n- update OP 0017/0005/0010, roadmap, README and changelog\n- note keyword/token changes and deferred generic ADTs\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T12:30:42+08:00",
          "tree_id": "70b189b0d2ec38670b4fce35f4baae97c1aca080",
          "url": "https://github.com/fyabc/oort-lang.py/commit/86f8fdf57c73f6fd0048a0bf52f0f9ec4ee9997c"
        },
        "date": 1795235490631,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 23.683759502056777,
            "unit": "iter/sec",
            "range": "stddev: 0.004014918358443497",
            "extra": "mean: 42.223026285719406 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.7228538641739206,
            "unit": "iter/sec",
            "range": "stddev: 0.0014499301493435886",
            "extra": "mean: 367.2617223999964 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 43.729487422977336,
            "unit": "iter/sec",
            "range": "stddev: 0.00027754215171626475",
            "extra": "mean: 22.867864659089452 msec\nrounds: 44"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 40.34700534449006,
            "unit": "iter/sec",
            "range": "stddev: 0.00022044423094738413",
            "extra": "mean: 24.784986926831827 msec\nrounds: 41"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 38.24503960200829,
            "unit": "iter/sec",
            "range": "stddev: 0.00017942695321270508",
            "extra": "mean: 26.147181710526684 msec\nrounds: 38"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 153.26410649426572,
            "unit": "iter/sec",
            "range": "stddev: 0.00006637662879369786",
            "extra": "mean: 6.524684891158221 msec\nrounds: 147"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 46.52599921890862,
            "unit": "iter/sec",
            "range": "stddev: 0.00019604673800092997",
            "extra": "mean: 21.493358913043828 msec\nrounds: 46"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 74.46130725016098,
            "unit": "iter/sec",
            "range": "stddev: 0.00011370979267848185",
            "extra": "mean: 13.429793767122428 msec\nrounds: 73"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 100.89308853870591,
            "unit": "iter/sec",
            "range": "stddev: 0.0001340381630897669",
            "extra": "mean: 9.911481692984026 msec\nrounds: 114"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 152.57997665627306,
            "unit": "iter/sec",
            "range": "stddev: 0.0014835104138646064",
            "extra": "mean: 6.553939919998584 msec\nrounds: 150"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 67.15630156551912,
            "unit": "iter/sec",
            "range": "stddev: 0.00015288277153820097",
            "extra": "mean: 14.890635378786886 msec\nrounds: 66"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 52624.512454370844,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013099586438850274",
            "extra": "mean: 19.0025513465245 usec\nrounds: 23390"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 52041.45753620283,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011543493307750672",
            "extra": "mean: 19.215449515501103 usec\nrounds: 22918"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 83191.30795589957,
            "unit": "iter/sec",
            "range": "stddev: 9.424159995969549e-7",
            "extra": "mean: 12.020486569703998 usec\nrounds: 23119"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 53387.62872730445,
            "unit": "iter/sec",
            "range": "stddev: 0.000006977611720532826",
            "extra": "mean: 18.730931188344055 usec\nrounds: 17904"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 112096.650282365,
            "unit": "iter/sec",
            "range": "stddev: 7.907409859415138e-7",
            "extra": "mean: 8.920873170438703 usec\nrounds: 34913"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 106222.47705748797,
            "unit": "iter/sec",
            "range": "stddev: 8.480774233461287e-7",
            "extra": "mean: 9.414203356026018 usec\nrounds: 28128"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 50934.57313728318,
            "unit": "iter/sec",
            "range": "stddev: 0.00000458080858290985",
            "extra": "mean: 19.63302995206645 usec\nrounds: 16927"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 42384.96444690899,
            "unit": "iter/sec",
            "range": "stddev: 0.00014770892908813903",
            "extra": "mean: 23.59327212017815 usec\nrounds: 17518"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 8176.273963785234,
            "unit": "iter/sec",
            "range": "stddev: 0.00002147932054345341",
            "extra": "mean: 122.30509941683101 usec\nrounds: 3772"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2210.658434613067,
            "unit": "iter/sec",
            "range": "stddev: 0.00010596642731889984",
            "extra": "mean: 452.35391607434394 usec\nrounds: 1406"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 11133.971792520364,
            "unit": "iter/sec",
            "range": "stddev: 0.0002973825824226895",
            "extra": "mean: 89.81520868157624 usec\nrounds: 13154"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 125.42001658508855,
            "unit": "iter/sec",
            "range": "stddev: 0.001935099818902033",
            "extra": "mean: 7.973208960003376 msec\nrounds: 125"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 95.97303457163028,
            "unit": "iter/sec",
            "range": "stddev: 0.00006643769624792371",
            "extra": "mean: 10.419593425001494 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1001.496693661114,
            "unit": "iter/sec",
            "range": "stddev: 0.000026496129553123795",
            "extra": "mean: 998.5055430830805 usec\nrounds: 882"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 323.35507371431567,
            "unit": "iter/sec",
            "range": "stddev: 0.003131664947242752",
            "extra": "mean: 3.0925755656566576 msec\nrounds: 396"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 134.36512783555202,
            "unit": "iter/sec",
            "range": "stddev: 0.0012369566794179076",
            "extra": "mean: 7.442407238460628 msec\nrounds: 130"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1116.5828017657777,
            "unit": "iter/sec",
            "range": "stddev: 0.0008171528901862859",
            "extra": "mean: 895.589649436287 usec\nrounds: 1064"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 354.75605547781345,
            "unit": "iter/sec",
            "range": "stddev: 0.002765559864355622",
            "extra": "mean: 2.8188384230767283 msec\nrounds: 442"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "b5a951a8d6c29494e0e05adc499c72d67ad1e5b3",
          "message": "docs: document core function values and currying\n\n- document function type syntax, right-associative arrows and chained calls\n- note that multi-argument functions are not automatically curried\n- update spec, conformance, implementation notes, roadmap, README and changelog\n- add function value and currying examples to the examples index\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T12:56:12+08:00",
          "tree_id": "50bb2d2ad5a73dcce286ef25fda2ec3e06377ea6",
          "url": "https://github.com/fyabc/oort-lang.py/commit/b5a951a8d6c29494e0e05adc499c72d67ad1e5b3"
        },
        "date": 1795237025430,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 16.126847850512014,
            "unit": "iter/sec",
            "range": "stddev: 0.005742558422144803",
            "extra": "mean: 62.0083980000004 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.3607059584173677,
            "unit": "iter/sec",
            "range": "stddev: 0.015595677094158563",
            "extra": "mean: 734.9126339999984 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 20.907424350238554,
            "unit": "iter/sec",
            "range": "stddev: 0.0012922559973819034",
            "extra": "mean: 47.82989923809482 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 18.916206727728326,
            "unit": "iter/sec",
            "range": "stddev: 0.00196585990267557",
            "extra": "mean: 52.86472147368477 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 17.870618065502367,
            "unit": "iter/sec",
            "range": "stddev: 0.0011551016554070977",
            "extra": "mean: 55.95777361111035 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 83.27269024747983,
            "unit": "iter/sec",
            "range": "stddev: 0.0016805944514228616",
            "extra": "mean: 12.008738963855729 msec\nrounds: 83"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 21.586570631756228,
            "unit": "iter/sec",
            "range": "stddev: 0.0005623366851116161",
            "extra": "mean: 46.32509799999865 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 35.59603244151622,
            "unit": "iter/sec",
            "range": "stddev: 0.0005132346194018647",
            "extra": "mean: 28.09301855882354 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 62.77944407228119,
            "unit": "iter/sec",
            "range": "stddev: 0.0002395388828132919",
            "extra": "mean: 15.928780746268616 msec\nrounds: 67"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 82.29765417718264,
            "unit": "iter/sec",
            "range": "stddev: 0.0022779531483635824",
            "extra": "mean: 12.151014630952314 msec\nrounds: 84"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 32.06806533451018,
            "unit": "iter/sec",
            "range": "stddev: 0.0010125626228195093",
            "extra": "mean: 31.183671031250082 msec\nrounds: 32"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29906.220213640867,
            "unit": "iter/sec",
            "range": "stddev: 0.000002549257390697386",
            "extra": "mean: 33.43785984508596 usec\nrounds: 14591"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 26561.8740350078,
            "unit": "iter/sec",
            "range": "stddev: 0.00000292544092769068",
            "extra": "mean: 37.647946025270215 usec\nrounds: 13284"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 35820.26159835976,
            "unit": "iter/sec",
            "range": "stddev: 0.000002727812063290136",
            "extra": "mean: 27.917160717938224 usec\nrounds: 14653"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 24575.14155077312,
            "unit": "iter/sec",
            "range": "stddev: 0.000010098042488362159",
            "extra": "mean: 40.69152553746086 usec\nrounds: 12511"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 61257.768683479306,
            "unit": "iter/sec",
            "range": "stddev: 0.000001976640295931222",
            "extra": "mean: 16.324460088760812 usec\nrounds: 22763"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 55768.61793869744,
            "unit": "iter/sec",
            "range": "stddev: 0.0000022172548069390856",
            "extra": "mean: 17.93123152342112 usec\nrounds: 16115"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 23245.450044855206,
            "unit": "iter/sec",
            "range": "stddev: 0.000009989956419885103",
            "extra": "mean: 43.019171410764955 usec\nrounds: 9626"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 20979.44955309006,
            "unit": "iter/sec",
            "range": "stddev: 0.000010893993073719966",
            "extra": "mean: 47.66569291865478 usec\nrounds: 8939"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4355.6542669806,
            "unit": "iter/sec",
            "range": "stddev: 0.000037242451364897024",
            "extra": "mean: 229.5866335353595 usec\nrounds: 2475"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1239.0917598156964,
            "unit": "iter/sec",
            "range": "stddev: 0.0007673914176530738",
            "extra": "mean: 807.0427327744807 usec\nrounds: 1074"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6840.678526458207,
            "unit": "iter/sec",
            "range": "stddev: 0.0004489024800674863",
            "extra": "mean: 146.1843289568754 usec\nrounds: 8302"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 68.48705655359987,
            "unit": "iter/sec",
            "range": "stddev: 0.00029010215550893676",
            "extra": "mean: 14.601299140624802 msec\nrounds: 64"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 47.78363347906008,
            "unit": "iter/sec",
            "range": "stddev: 0.003377321889459715",
            "extra": "mean: 20.927667638297613 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 535.6748892721075,
            "unit": "iter/sec",
            "range": "stddev: 0.00007814258580686104",
            "extra": "mean: 1.8668039514766739 msec\nrounds: 474"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 171.6514090074965,
            "unit": "iter/sec",
            "range": "stddev: 0.006418612150645357",
            "extra": "mean: 5.825760509523852 msec\nrounds: 210"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 72.27749302748842,
            "unit": "iter/sec",
            "range": "stddev: 0.0032811383481922687",
            "extra": "mean: 13.835565652777722 msec\nrounds: 72"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 582.7971212516183,
            "unit": "iter/sec",
            "range": "stddev: 0.0015350335783521263",
            "extra": "mean: 1.7158629710668347 msec\nrounds: 553"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 184.34594201633269,
            "unit": "iter/sec",
            "range": "stddev: 0.004494964965376489",
            "extra": "mean: 5.424583742187295 msec\nrounds: 256"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "95f666b7c0cdd59317ff01834c11b7a3ed8741c8",
          "message": "docs: close the 0.3.1 review findings\n\n- Replace stale host-equality statements in spec/02 and document container\n  ordering, special-method restrictions, and zip's eager draining.\n- Record the 0.3.1 release decision in OP 0016 D5, add the equality/ordering\n  follow-up, and list OP 0016 in the roadmap.\n- Update interpreter/equality notes, README and CHANGELOG.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T13:35:25+08:00",
          "tree_id": "fd49d896ebbe69e4b7d2db1c248a8a7cb56b97f6",
          "url": "https://github.com/fyabc/oort-lang.py/commit/95f666b7c0cdd59317ff01834c11b7a3ed8741c8"
        },
        "date": 1795239379109,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 36.337474967294895,
            "unit": "iter/sec",
            "range": "stddev: 0.00425052932141907",
            "extra": "mean: 27.519798800000217 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.1107071640209467,
            "unit": "iter/sec",
            "range": "stddev: 0.004002238192554459",
            "extra": "mean: 473.77486420000423 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 31.964825937502905,
            "unit": "iter/sec",
            "range": "stddev: 0.000269833737233775",
            "extra": "mean: 31.284387468750285 msec\nrounds: 32"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 28.697505108573093,
            "unit": "iter/sec",
            "range": "stddev: 0.00026130133643866254",
            "extra": "mean: 34.84623475861879 msec\nrounds: 29"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 26.451498448192957,
            "unit": "iter/sec",
            "range": "stddev: 0.0004593573734234396",
            "extra": "mean: 37.80504162962894 msec\nrounds: 27"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 116.18621381231945,
            "unit": "iter/sec",
            "range": "stddev: 0.00010533959865560304",
            "extra": "mean: 8.606873115043948 msec\nrounds: 113"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 33.855103812036674,
            "unit": "iter/sec",
            "range": "stddev: 0.00042936988960177606",
            "extra": "mean: 29.537643882352093 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 54.3970602794092,
            "unit": "iter/sec",
            "range": "stddev: 0.0001725102072790662",
            "extra": "mean: 18.383346358489298 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 163.07485275547907,
            "unit": "iter/sec",
            "range": "stddev: 0.0002352043447802639",
            "extra": "mean: 6.132153321637149 msec\nrounds: 171"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 114.68398766783501,
            "unit": "iter/sec",
            "range": "stddev: 0.001670209955354372",
            "extra": "mean: 8.719613089286275 msec\nrounds: 112"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 49.23531508953797,
            "unit": "iter/sec",
            "range": "stddev: 0.00019989664926087626",
            "extra": "mean: 20.310624562500063 msec\nrounds: 48"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 41404.104588633185,
            "unit": "iter/sec",
            "range": "stddev: 0.000001891480398508266",
            "extra": "mean: 24.15219481100754 usec\nrounds: 17807"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 39574.08851747106,
            "unit": "iter/sec",
            "range": "stddev: 0.000002342358103622061",
            "extra": "mean: 25.269059565541802 usec\nrounds: 18232"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 56883.20143295274,
            "unit": "iter/sec",
            "range": "stddev: 0.000001766539280757601",
            "extra": "mean: 17.57988254544152 usec\nrounds: 14976"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 35229.23436228926,
            "unit": "iter/sec",
            "range": "stddev: 0.000008647752502129079",
            "extra": "mean: 28.38551612323539 usec\nrounds: 11164"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 83312.99914793875,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015250332214283278",
            "extra": "mean: 12.002928837363081 usec\nrounds: 26053"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 78490.08359077743,
            "unit": "iter/sec",
            "range": "stddev: 0.000001410900837184891",
            "extra": "mean: 12.740462925401951 usec\nrounds: 20742"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 34582.87741472659,
            "unit": "iter/sec",
            "range": "stddev: 0.0000056545023470707255",
            "extra": "mean: 28.916043856262966 usec\nrounds: 12655"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 31059.05554866767,
            "unit": "iter/sec",
            "range": "stddev: 0.000007278444529531008",
            "extra": "mean: 32.19672917719794 usec\nrounds: 7972"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6777.846680208029,
            "unit": "iter/sec",
            "range": "stddev: 0.00002463877889367735",
            "extra": "mean: 147.53948373014944 usec\nrounds: 2981"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1854.5672254985657,
            "unit": "iter/sec",
            "range": "stddev: 0.000601881187544233",
            "extra": "mean: 539.2093563667765 usec\nrounds: 1288"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9834.459079026328,
            "unit": "iter/sec",
            "range": "stddev: 0.0004407431179851149",
            "extra": "mean: 101.68327428731405 usec\nrounds: 4138"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 91.98561028959041,
            "unit": "iter/sec",
            "range": "stddev: 0.0026223900197353328",
            "extra": "mean: 10.871265590909118 msec\nrounds: 88"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 70.75677991792834,
            "unit": "iter/sec",
            "range": "stddev: 0.0001102021943317012",
            "extra": "mean: 14.132921271430275 msec\nrounds: 70"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 754.8080850645406,
            "unit": "iter/sec",
            "range": "stddev: 0.00003504075730306651",
            "extra": "mean: 1.3248400749635507 msec\nrounds: 667"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 257.0374037794212,
            "unit": "iter/sec",
            "range": "stddev: 0.0051387373605982275",
            "extra": "mean: 3.8904843625722205 msec\nrounds: 342"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 98.72691261667632,
            "unit": "iter/sec",
            "range": "stddev: 0.0023009564041375297",
            "extra": "mean: 10.128950389471475 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 867.849264374173,
            "unit": "iter/sec",
            "range": "stddev: 0.001701170730220073",
            "extra": "mean: 1.1522738349281474 msec\nrounds: 836"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1939.2284008180868,
            "unit": "iter/sec",
            "range": "stddev: 0.000018700058732517927",
            "extra": "mean: 515.6690153558694 usec\nrounds: 1628"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "afb329da924907b246a99b5e881b01973c0a1699",
          "message": "docs: document oort-core Float and String scalars\n\n- Update the core probe spec with Float/String types, numeric promotion,\n  `/` versus `//`, String operators and the remaining rejection list.\n- Align the conformance matrix, type-checker notes, roadmap, OP 0017 and\n  index/README/CHANGELOG with the scalar slice.\n- Add the scalar example to the examples page.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T13:52:16+08:00",
          "tree_id": "4e2b74ba3c8c390488961dc98b91be2a8f80952a",
          "url": "https://github.com/fyabc/oort-lang.py/commit/afb329da924907b246a99b5e881b01973c0a1699"
        },
        "date": 1795240381280,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 21.204753438477944,
            "unit": "iter/sec",
            "range": "stddev: 0.005813157007614127",
            "extra": "mean: 47.15923733333346 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.096525272223625,
            "unit": "iter/sec",
            "range": "stddev: 0.00512985815760688",
            "extra": "mean: 476.9797022000006 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 32.71917060614653,
            "unit": "iter/sec",
            "range": "stddev: 0.00015827059448878",
            "extra": "mean: 30.563121909090906 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 30.60081898728909,
            "unit": "iter/sec",
            "range": "stddev: 0.0003072174626603567",
            "extra": "mean: 32.67886393548415 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 29.576649160559676,
            "unit": "iter/sec",
            "range": "stddev: 0.0003287995638912524",
            "extra": "mean: 33.8104561666673 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 111.56467304862817,
            "unit": "iter/sec",
            "range": "stddev: 0.0014336017338299947",
            "extra": "mean: 8.963410842105242 msec\nrounds: 114"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 35.478720046177635,
            "unit": "iter/sec",
            "range": "stddev: 0.0001421790352439152",
            "extra": "mean: 28.185909714286236 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 56.20676761939147,
            "unit": "iter/sec",
            "range": "stddev: 0.00017511992068620254",
            "extra": "mean: 17.79145185454496 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 89.52378562762547,
            "unit": "iter/sec",
            "range": "stddev: 0.0017836616243489996",
            "extra": "mean: 11.170215747572426 msec\nrounds: 103"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 112.94881631452613,
            "unit": "iter/sec",
            "range": "stddev: 0.001986675581049123",
            "extra": "mean: 8.853567771930619 msec\nrounds: 114"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 51.046198647442296,
            "unit": "iter/sec",
            "range": "stddev: 0.00012193113601652679",
            "extra": "mean: 19.590097333332103 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 40144.46942909481,
            "unit": "iter/sec",
            "range": "stddev: 0.000003221506836334592",
            "extra": "mean: 24.910031549084252 usec\nrounds: 19430"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 38712.74260066743,
            "unit": "iter/sec",
            "range": "stddev: 0.0000034508745569981173",
            "extra": "mean: 25.831287912491103 usec\nrounds: 16637"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 63010.15316176451,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013539560685287753",
            "extra": "mean: 15.870458169379832 usec\nrounds: 17786"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 42570.58429814011,
            "unit": "iter/sec",
            "range": "stddev: 0.000008324652814718493",
            "extra": "mean: 23.490398745682462 usec\nrounds: 12118"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 83985.04786599572,
            "unit": "iter/sec",
            "range": "stddev: 9.678219355963094e-7",
            "extra": "mean: 11.90688134863688 usec\nrounds: 25596"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 79402.18980364826,
            "unit": "iter/sec",
            "range": "stddev: 0.000001062140944774181",
            "extra": "mean: 12.594111100372366 usec\nrounds: 20720"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 39797.477644165265,
            "unit": "iter/sec",
            "range": "stddev: 0.000006701008967405963",
            "extra": "mean: 25.127220597776017 usec\nrounds: 12380"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 36707.725724738164,
            "unit": "iter/sec",
            "range": "stddev: 0.0000072157598824596665",
            "extra": "mean: 27.242221637448853 usec\nrounds: 12349"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 7425.429049279952,
            "unit": "iter/sec",
            "range": "stddev: 0.00002712407906865319",
            "extra": "mean: 134.67235271704206 usec\nrounds: 3147"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1804.9507441314186,
            "unit": "iter/sec",
            "range": "stddev: 0.0006931728893557037",
            "extra": "mean: 554.0317392324308 usec\nrounds: 1277"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 8577.481490151871,
            "unit": "iter/sec",
            "range": "stddev: 0.0006469417568771829",
            "extra": "mean: 116.58433785583071 usec\nrounds: 11277"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 96.07527049614755,
            "unit": "iter/sec",
            "range": "stddev: 0.003087094562855613",
            "extra": "mean: 10.408505693877784 msec\nrounds: 98"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 72.64396800015358,
            "unit": "iter/sec",
            "range": "stddev: 0.00008507500225934051",
            "extra": "mean: 13.76576786110976 msec\nrounds: 72"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 770.2589838572521,
            "unit": "iter/sec",
            "range": "stddev: 0.00008156787443086737",
            "extra": "mean: 1.2982646369046758 msec\nrounds: 672"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 207.26094895846785,
            "unit": "iter/sec",
            "range": "stddev: 0.0061624804429662545",
            "extra": "mean: 4.824835575757137 msec\nrounds: 264"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 98.80066896690796,
            "unit": "iter/sec",
            "range": "stddev: 0.0029432388694770983",
            "extra": "mean: 10.121388958762388 msec\nrounds: 97"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 715.827687023941,
            "unit": "iter/sec",
            "range": "stddev: 0.0018389537683121333",
            "extra": "mean: 1.3969842437326048 msec\nrounds: 718"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1636.5688747626152,
            "unit": "iter/sec",
            "range": "stddev: 0.00001469835671114322",
            "extra": "mean: 611.0344730496297 usec\nrounds: 1410"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "d5fc4d50696efd9ebddd9fed7129936aa4d55d58",
          "message": "editor: release VSCode grammar 0.1.3 with enum names\n\n- Highlight `enum` declarations and their type names, matching the existing\n  `class` rule.\n- Cover `enum`, `match`, `=>` and `Unit` scopes with example-like snippets.\n- Bump the extension to 0.1.3 and update the packaging instructions.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T14:38:30+08:00",
          "tree_id": "f58b63e7aa5b467b03982bded7ccc05e77a8ff30",
          "url": "https://github.com/fyabc/oort-lang.py/commit/d5fc4d50696efd9ebddd9fed7129936aa4d55d58"
        },
        "date": 1795243163195,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 24.97764884014109,
            "unit": "iter/sec",
            "range": "stddev: 0.004379485291126865",
            "extra": "mean: 40.035793857143176 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.9047765650862427,
            "unit": "iter/sec",
            "range": "stddev: 0.0008073383534268005",
            "extra": "mean: 344.2605575999991 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 44.82294336742394,
            "unit": "iter/sec",
            "range": "stddev: 0.0009636996227645717",
            "extra": "mean: 22.310002977777938 msec\nrounds: 45"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 42.73681513403866,
            "unit": "iter/sec",
            "range": "stddev: 0.0019574303185812057",
            "extra": "mean: 23.399029545454553 msec\nrounds: 44"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 41.6854007410419,
            "unit": "iter/sec",
            "range": "stddev: 0.0027633967062311252",
            "extra": "mean: 23.989214022727076 msec\nrounds: 44"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 168.8445392992129,
            "unit": "iter/sec",
            "range": "stddev: 0.00015003375044865728",
            "extra": "mean: 5.922607886227692 msec\nrounds: 167"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 50.91086066687628,
            "unit": "iter/sec",
            "range": "stddev: 0.0012583621800949447",
            "extra": "mean: 19.642174319999697 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 78.87685201612852,
            "unit": "iter/sec",
            "range": "stddev: 0.0005473848234083396",
            "extra": "mean: 12.67799074683562 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 107.8790982286761,
            "unit": "iter/sec",
            "range": "stddev: 0.00015420991557530962",
            "extra": "mean: 9.2696362540986 msec\nrounds: 122"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 164.99246548323933,
            "unit": "iter/sec",
            "range": "stddev: 0.0015759302082486613",
            "extra": "mean: 6.060882823171004 msec\nrounds: 164"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 69.61798098179963,
            "unit": "iter/sec",
            "range": "stddev: 0.0017041736444921136",
            "extra": "mean: 14.364105162162517 msec\nrounds: 74"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 57442.32885408039,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012144489186530823",
            "extra": "mean: 17.408764929087056 usec\nrounds: 23980"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 55578.01709185427,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013604932118483191",
            "extra": "mean: 17.99272540341429 usec\nrounds: 23489"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 86182.38709240354,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010994458536902925",
            "extra": "mean: 11.60329893076429 usec\nrounds: 17770"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 49254.82355340742,
            "unit": "iter/sec",
            "range": "stddev: 0.000006345301609112392",
            "extra": "mean: 20.30258008975896 usec\nrounds: 13591"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 110849.80535861281,
            "unit": "iter/sec",
            "range": "stddev: 0.000006497698200680717",
            "extra": "mean: 9.021215659918179 usec\nrounds: 32695"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 115171.2269131153,
            "unit": "iter/sec",
            "range": "stddev: 7.098179746967378e-7",
            "extra": "mean: 8.68272420814268 usec\nrounds: 27499"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 47668.04521176671,
            "unit": "iter/sec",
            "range": "stddev: 0.00014638567797624471",
            "extra": "mean: 20.97841427223353 usec\nrounds: 15905"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 40862.32868055999,
            "unit": "iter/sec",
            "range": "stddev: 0.000006183972447109984",
            "extra": "mean: 24.472418295527635 usec\nrounds: 15348"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 8729.135156354245,
            "unit": "iter/sec",
            "range": "stddev: 0.00002036881452700651",
            "extra": "mean: 114.55888608530304 usec\nrounds: 2695"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2522.636591093322,
            "unit": "iter/sec",
            "range": "stddev: 0.00009509966529061525",
            "extra": "mean: 396.4106457230907 usec\nrounds: 1321"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 11685.568660248413,
            "unit": "iter/sec",
            "range": "stddev: 0.0005021219076900607",
            "extra": "mean: 85.5756385567925 usec\nrounds: 14218"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 130.46851914836773,
            "unit": "iter/sec",
            "range": "stddev: 0.0029300529460644644",
            "extra": "mean: 7.664684220588172 msec\nrounds: 136"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 103.85456521277155,
            "unit": "iter/sec",
            "range": "stddev: 0.00012435932804664583",
            "extra": "mean: 9.62884970873697 msec\nrounds: 103"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1044.3685886131796,
            "unit": "iter/sec",
            "range": "stddev: 0.00091921276764688",
            "extra": "mean: 957.5163509349734 usec\nrounds: 909"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 300.13567553424747,
            "unit": "iter/sec",
            "range": "stddev: 0.005198864276750108",
            "extra": "mean: 3.331826508861301 msec\nrounds: 395"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 138.16550116434914,
            "unit": "iter/sec",
            "range": "stddev: 0.0023017181692059204",
            "extra": "mean: 7.23769675912434 msec\nrounds: 137"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1059.7019023393818,
            "unit": "iter/sec",
            "range": "stddev: 0.002153928071004871",
            "extra": "mean: 943.6616069032387 usec\nrounds: 1043"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 2287.5529681337994,
            "unit": "iter/sec",
            "range": "stddev: 0.00001562814951185349",
            "extra": "mean: 437.14834757063863 usec\nrounds: 1873"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "1d7ddf531c1318ef514f07ebf6201cf192a27690",
          "message": "docs: document subscript and missing-attribute protocols\n\n- Add OP 0018 with the cross-language survey, `operator \"[]\"`/`\"[]=\"` and\n  `on_missing` decisions, alternatives and deferred follow-ups.\n- Update the expression/class specs, conformance matrix, interpreter and\n  class notes, registration, roadmap, README and CHANGELOG.\n- Register the new protocol example on the examples page.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T15:09:33+08:00",
          "tree_id": "3821fa3a237bddd7c2436464e9492a27fd615e11",
          "url": "https://github.com/fyabc/oort-lang.py/commit/1d7ddf531c1318ef514f07ebf6201cf192a27690"
        },
        "date": 1795245852282,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 15.5589584934006,
            "unit": "iter/sec",
            "range": "stddev: 0.0060560404737520935",
            "extra": "mean: 64.27165420000023 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.3650333320473105,
            "unit": "iter/sec",
            "range": "stddev: 0.009424362266311865",
            "extra": "mean: 732.5828435999988 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 20.911255996264202,
            "unit": "iter/sec",
            "range": "stddev: 0.0006952590494205625",
            "extra": "mean: 47.82113519047589 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 18.843371203950724,
            "unit": "iter/sec",
            "range": "stddev: 0.0008939991151450769",
            "extra": "mean: 53.06906015789462 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 17.583890987956828,
            "unit": "iter/sec",
            "range": "stddev: 0.001855847174901101",
            "extra": "mean: 56.8702342777772 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 81.63443293456565,
            "unit": "iter/sec",
            "range": "stddev: 0.0016224864837349816",
            "extra": "mean: 12.249732913580148 msec\nrounds: 81"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 21.362240831558633,
            "unit": "iter/sec",
            "range": "stddev: 0.0011451716582704732",
            "extra": "mean: 46.811568499999815 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 35.25368005363574,
            "unit": "iter/sec",
            "range": "stddev: 0.00032377162276089335",
            "extra": "mean: 28.36583297058853 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 61.16824520074814,
            "unit": "iter/sec",
            "range": "stddev: 0.0003348287276764736",
            "extra": "mean: 16.348351938462496 msec\nrounds: 65"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 82.14157739192599,
            "unit": "iter/sec",
            "range": "stddev: 0.002113850316603141",
            "extra": "mean: 12.17410271084341 msec\nrounds: 83"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 31.771507679846838,
            "unit": "iter/sec",
            "range": "stddev: 0.00037778211421110835",
            "extra": "mean: 31.47474177419398 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29003.155002787116,
            "unit": "iter/sec",
            "range": "stddev: 0.0000055468862930209085",
            "extra": "mean: 34.47900753914197 usec\nrounds: 13662"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 26176.230425811624,
            "unit": "iter/sec",
            "range": "stddev: 0.000003094624719798782",
            "extra": "mean: 38.202597690075685 usec\nrounds: 13507"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 34683.617733314524,
            "unit": "iter/sec",
            "range": "stddev: 0.000003186178744777205",
            "extra": "mean: 28.832055747156787 usec\nrounds: 14207"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 22027.714694395112,
            "unit": "iter/sec",
            "range": "stddev: 0.000011113586470198114",
            "extra": "mean: 45.39735573452143 usec\nrounds: 10803"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 60395.85646310412,
            "unit": "iter/sec",
            "range": "stddev: 0.000002867064235203139",
            "extra": "mean: 16.55742725680032 usec\nrounds: 20538"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 54442.083569662296,
            "unit": "iter/sec",
            "range": "stddev: 0.000002301917416600894",
            "extra": "mean: 18.36814343669329 usec\nrounds: 13065"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 22768.456568854515,
            "unit": "iter/sec",
            "range": "stddev: 0.000009109290014172468",
            "extra": "mean: 43.92041230269084 usec\nrounds: 9949"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 20356.96955743468,
            "unit": "iter/sec",
            "range": "stddev: 0.00000841905036802744",
            "extra": "mean: 49.123225201994 usec\nrounds: 8912"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4381.275999462629,
            "unit": "iter/sec",
            "range": "stddev: 0.00003523772702268185",
            "extra": "mean: 228.24400930748297 usec\nrounds: 2686"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1299.8092759624044,
            "unit": "iter/sec",
            "range": "stddev: 0.0007677245686298471",
            "extra": "mean: 769.3436402502823 usec\nrounds: 959"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6793.439046559673,
            "unit": "iter/sec",
            "range": "stddev: 0.00045779374356252645",
            "extra": "mean: 147.20084969429718 usec\nrounds: 8343"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 66.17895801869861,
            "unit": "iter/sec",
            "range": "stddev: 0.0035193225434116348",
            "extra": "mean: 15.110543138461834 msec\nrounds: 65"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 48.64598345298229,
            "unit": "iter/sec",
            "range": "stddev: 0.00035818897924579763",
            "extra": "mean: 20.556681744681512 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 527.1773878412181,
            "unit": "iter/sec",
            "range": "stddev: 0.00010953792340843274",
            "extra": "mean: 1.8968947133620089 msec\nrounds: 464"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 196.3170485433078,
            "unit": "iter/sec",
            "range": "stddev: 0.004436710079772128",
            "extra": "mean: 5.093801111111339 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 73.4608143533491,
            "unit": "iter/sec",
            "range": "stddev: 0.0025543174772042344",
            "extra": "mean: 13.612699624999594 msec\nrounds: 72"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 573.8305133501252,
            "unit": "iter/sec",
            "range": "stddev: 0.0015601655366255288",
            "extra": "mean: 1.7426748434164314 msec\nrounds: 562"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1098.2924713690227,
            "unit": "iter/sec",
            "range": "stddev: 0.00004445654104682984",
            "extra": "mean: 910.504283757403 usec\nrounds: 1022"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "5ff200ee394feb426f06dec6640840c17a711f3b",
          "message": "docs: record the first HIR/bytecode/VM slice\n\n- Turn OP 0004 into an accepted, in-progress proposal with the HIR, bytecode\n  and VM decisions, current limitations and benchmark numbers.\n- Record the VM speedups and remaining subset in the HIR and performance\n  design notes; update README, roadmap, benchmark/test indexes and CHANGELOG.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T16:13:14+08:00",
          "tree_id": "d272431eeb664c5a21cada085bb069e9a70d711e",
          "url": "https://github.com/fyabc/oort-lang.py/commit/5ff200ee394feb426f06dec6640840c17a711f3b"
        },
        "date": 1795249080230,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 29.196847326094215,
            "unit": "iter/sec",
            "range": "stddev: 0.00045807472360905944",
            "extra": "mean: 34.25027328571417 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.8985448278895174,
            "unit": "iter/sec",
            "range": "stddev: 0.004149908943205425",
            "extra": "mean: 526.7191932000003 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 29.307917931541915,
            "unit": "iter/sec",
            "range": "stddev: 0.00035757762181228947",
            "extra": "mean: 34.12047223333374 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 26.229543233148448,
            "unit": "iter/sec",
            "range": "stddev: 0.0003601899598716842",
            "extra": "mean: 38.12494907407374 msec\nrounds: 27"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 23.500063618098935,
            "unit": "iter/sec",
            "range": "stddev: 0.000990959194806741",
            "extra": "mean: 42.553076291667345 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 108.93448697361741,
            "unit": "iter/sec",
            "range": "stddev: 0.0002603520067684724",
            "extra": "mean: 9.179829343137108 msec\nrounds: 102"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 30.697503896647547,
            "unit": "iter/sec",
            "range": "stddev: 0.0004021817817687387",
            "extra": "mean: 32.575938531250074 msec\nrounds: 32"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 49.813098663534205,
            "unit": "iter/sec",
            "range": "stddev: 0.0002096459882960457",
            "extra": "mean: 20.075041039999633 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 87.66281619465764,
            "unit": "iter/sec",
            "range": "stddev: 0.0002337599648170319",
            "extra": "mean: 11.407345136841977 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 106.33549399935194,
            "unit": "iter/sec",
            "range": "stddev: 0.0017354682702248358",
            "extra": "mean: 9.404197623853559 msec\nrounds: 109"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 45.85444711734543,
            "unit": "iter/sec",
            "range": "stddev: 0.00036199711474412726",
            "extra": "mean: 21.808135586956592 msec\nrounds: 46"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 38897.17530780564,
            "unit": "iter/sec",
            "range": "stddev: 0.00000191546552163474",
            "extra": "mean: 25.70880769841727 usec\nrounds: 18965"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 37317.942813139605,
            "unit": "iter/sec",
            "range": "stddev: 0.0000021673516568083284",
            "extra": "mean: 26.796761145362527 usec\nrounds: 14109"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 46367.48038199326,
            "unit": "iter/sec",
            "range": "stddev: 0.000007082070070573605",
            "extra": "mean: 21.56683934002048 usec\nrounds: 17758"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 29780.59528843947,
            "unit": "iter/sec",
            "range": "stddev: 0.000009517594404737091",
            "extra": "mean: 33.57891238622051 usec\nrounds: 13297"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 77540.37514256571,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015199869725614852",
            "extra": "mean: 12.896507118535347 usec\nrounds: 26410"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 73764.35851067789,
            "unit": "iter/sec",
            "range": "stddev: 0.000001577752531828059",
            "extra": "mean: 13.556682660708603 usec\nrounds: 22175"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 31566.97731525285,
            "unit": "iter/sec",
            "range": "stddev: 0.000006650795360795423",
            "extra": "mean: 31.678674521580177 usec\nrounds: 14004"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 25960.918205549573,
            "unit": "iter/sec",
            "range": "stddev: 0.000007580865799144753",
            "extra": "mean: 38.5194387995966 usec\nrounds: 13129"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 5917.642673878323,
            "unit": "iter/sec",
            "range": "stddev: 0.000028755943346053133",
            "extra": "mean: 168.98620871689383 usec\nrounds: 3694"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1646.1600307430592,
            "unit": "iter/sec",
            "range": "stddev: 0.0005368091648501955",
            "extra": "mean: 607.4743532368542 usec\nrounds: 1591"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 8907.837642486265,
            "unit": "iter/sec",
            "range": "stddev: 0.0003593882720456787",
            "extra": "mean: 112.26068998277006 usec\nrounds: 10422"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 86.8863128762436,
            "unit": "iter/sec",
            "range": "stddev: 0.0018186625427229512",
            "extra": "mean: 11.509292625000082 msec\nrounds: 88"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 65.93865693775724,
            "unit": "iter/sec",
            "range": "stddev: 0.00016057877969036886",
            "extra": "mean: 15.165610681818245 msec\nrounds: 66"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 678.7837195584513,
            "unit": "iter/sec",
            "range": "stddev: 0.0006508520848661077",
            "extra": "mean: 1.4732233127961585 msec\nrounds: 633"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 261.56302815730584,
            "unit": "iter/sec",
            "range": "stddev: 0.003925518366574299",
            "extra": "mean: 3.8231702968303036 msec\nrounds: 347"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 94.17215563662319,
            "unit": "iter/sec",
            "range": "stddev: 0.00017854739715556805",
            "extra": "mean: 10.618850054347739 msec\nrounds: 92"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 811.5418654657194,
            "unit": "iter/sec",
            "range": "stddev: 0.0011879837741273827",
            "extra": "mean: 1.232222319702669 msec\nrounds: 807"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1776.4779164443732,
            "unit": "iter/sec",
            "range": "stddev: 0.000023530036498463072",
            "extra": "mean: 562.9115851895888 usec\nrounds: 1661"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 15.978153101090689,
            "unit": "iter/sec",
            "range": "stddev: 0.00029241676153618794",
            "extra": "mean: 62.585456133333636 msec\nrounds: 15"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 77.45514252816432,
            "unit": "iter/sec",
            "range": "stddev: 0.00011068029615039237",
            "extra": "mean: 12.910698597402735 msec\nrounds: 77"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 10.200259397696668,
            "unit": "iter/sec",
            "range": "stddev: 0.0076605305837221865",
            "extra": "mean: 98.03672249999948 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 24.068513757111305,
            "unit": "iter/sec",
            "range": "stddev: 0.005353351645189147",
            "extra": "mean: 41.54805776923135 msec\nrounds: 26"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "f9785c1a1474d298490467157a9c89e86b8358b0",
          "message": "docs: record slicing in the HIR/VM subset\n\n- Update the supported subset, HIR/bytecode instructions and VM coverage in\n  the design note and OP 0004 progress.\n- Refresh the roadmap and CHANGELOG.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T16:42:01+08:00",
          "tree_id": "d4a1aedc987009c4f469a0538f12e4953b150def",
          "url": "https://github.com/fyabc/oort-lang.py/commit/f9785c1a1474d298490467157a9c89e86b8358b0"
        },
        "date": 1795250847960,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 18.291313576637112,
            "unit": "iter/sec",
            "range": "stddev: 0.0006117470774930507",
            "extra": "mean: 54.670759199999 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.355425610173391,
            "unit": "iter/sec",
            "range": "stddev: 0.009807459212124572",
            "extra": "mean: 737.7756421999997 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 20.934148871417328,
            "unit": "iter/sec",
            "range": "stddev: 0.0006319587314639445",
            "extra": "mean: 47.76883961904757 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 18.452089790312428,
            "unit": "iter/sec",
            "range": "stddev: 0.002764514887487882",
            "extra": "mean: 54.194403526315604 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 17.536888292627516,
            "unit": "iter/sec",
            "range": "stddev: 0.0005202686718465912",
            "extra": "mean: 57.02265894117593 msec\nrounds: 17"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 80.2065806037127,
            "unit": "iter/sec",
            "range": "stddev: 0.001991012104975966",
            "extra": "mean: 12.467804916666784 msec\nrounds: 84"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 21.251808642764093,
            "unit": "iter/sec",
            "range": "stddev: 0.000483159678697607",
            "extra": "mean: 47.054818571429415 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 35.848805343832595,
            "unit": "iter/sec",
            "range": "stddev: 0.0013282769393281278",
            "extra": "mean: 27.894932352942114 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 53.00258556241244,
            "unit": "iter/sec",
            "range": "stddev: 0.0029942631653367977",
            "extra": "mean: 18.867004116666426 msec\nrounds: 60"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 82.3718997668238,
            "unit": "iter/sec",
            "range": "stddev: 0.002256321339375222",
            "extra": "mean: 12.140062361445755 msec\nrounds: 83"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 32.395581829293334,
            "unit": "iter/sec",
            "range": "stddev: 0.000576662128329421",
            "extra": "mean: 30.868406848484547 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29515.421885015832,
            "unit": "iter/sec",
            "range": "stddev: 0.0000026118496444961197",
            "extra": "mean: 33.88059313181196 usec\nrounds: 15317"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 25379.068211628433,
            "unit": "iter/sec",
            "range": "stddev: 0.000004371362573369709",
            "extra": "mean: 39.40254983600265 usec\nrounds: 12802"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 35040.05430420821,
            "unit": "iter/sec",
            "range": "stddev: 0.0000030242600162903326",
            "extra": "mean: 28.53876855664298 usec\nrounds: 13122"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 22313.931888253723,
            "unit": "iter/sec",
            "range": "stddev: 0.000009607626304018785",
            "extra": "mean: 44.81505119796525 usec\nrounds: 10977"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 60688.006021794936,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017644470094811915",
            "extra": "mean: 16.477720484684717 usec\nrounds: 21870"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 56004.19668062798,
            "unit": "iter/sec",
            "range": "stddev: 0.0000021601254652366223",
            "extra": "mean: 17.855804730181998 usec\nrounds: 18308"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 22841.782698377072,
            "unit": "iter/sec",
            "range": "stddev: 0.00000995584747631906",
            "extra": "mean: 43.779420074381974 usec\nrounds: 10222"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 19922.91836255781,
            "unit": "iter/sec",
            "range": "stddev: 0.000009573360600455674",
            "extra": "mean: 50.1934496644504 usec\nrounds: 9983"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4388.672188632596,
            "unit": "iter/sec",
            "range": "stddev: 0.00003631364536093714",
            "extra": "mean: 227.8593517625147 usec\nrounds: 2695"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1284.85503283555,
            "unit": "iter/sec",
            "range": "stddev: 0.0009246674113994066",
            "extra": "mean: 778.2979203444434 usec\nrounds: 929"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6711.415576208458,
            "unit": "iter/sec",
            "range": "stddev: 0.0005134161326345337",
            "extra": "mean: 148.99986279272235 usec\nrounds: 3287"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 68.90276612609111,
            "unit": "iter/sec",
            "range": "stddev: 0.00022098237972761537",
            "extra": "mean: 14.513205437500343 msec\nrounds: 64"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 48.32390017710391,
            "unit": "iter/sec",
            "range": "stddev: 0.00031542875956421483",
            "extra": "mean: 20.693693934783116 msec\nrounds: 46"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 537.9490036041482,
            "unit": "iter/sec",
            "range": "stddev: 0.000052597961129947567",
            "extra": "mean: 1.8589122636164481 msec\nrounds: 459"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 184.6754717530563,
            "unit": "iter/sec",
            "range": "stddev: 0.0050569142790074",
            "extra": "mean: 5.4149042669682546 msec\nrounds: 221"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 73.91900955919444,
            "unit": "iter/sec",
            "range": "stddev: 0.0027943036976987756",
            "extra": "mean: 13.528319791666021 msec\nrounds: 72"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 560.6403151236354,
            "unit": "iter/sec",
            "range": "stddev: 0.0017828039171506119",
            "extra": "mean: 1.7836747965216784 msec\nrounds: 575"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1102.142831010418,
            "unit": "iter/sec",
            "range": "stddev: 0.000021219562356622625",
            "extra": "mean: 907.3234174950121 usec\nrounds: 1006"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 11.343412554320032,
            "unit": "iter/sec",
            "range": "stddev: 0.0010823586121982234",
            "extra": "mean: 88.15689239999998 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 57.23969747229136,
            "unit": "iter/sec",
            "range": "stddev: 0.00005653783410859202",
            "extra": "mean: 17.470392824561674 msec\nrounds: 57"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 8.260074882167723,
            "unit": "iter/sec",
            "range": "stddev: 0.009955111435046914",
            "extra": "mean: 121.06427777777797 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 16.575934162393086,
            "unit": "iter/sec",
            "range": "stddev: 0.008451619449713677",
            "extra": "mean: 60.32842494444542 msec\nrounds: 18"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "02b263d907e916bf6780dbb5079ca35dacf34edf",
          "message": "docs: record attribute access in the HIR/VM subset\n\n- Update the supported subset, HIR/bytecode instructions and VM coverage in\n  the design note and OP 0004 progress.\n- Record the built-in attribute-assignment fix, refresh the roadmap and\n  CHANGELOG.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T16:51:44+08:00",
          "tree_id": "ee8713cd616e3a93eeb9145cfc48e4b47be7fb35",
          "url": "https://github.com/fyabc/oort-lang.py/commit/02b263d907e916bf6780dbb5079ca35dacf34edf"
        },
        "date": 1795251307554,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 27.552257303705368,
            "unit": "iter/sec",
            "range": "stddev: 0.0016588830774301449",
            "extra": "mean: 36.29466685713315 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.892273869968035,
            "unit": "iter/sec",
            "range": "stddev: 0.02247180084742459",
            "extra": "mean: 345.74872400000345 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 47.300890138546336,
            "unit": "iter/sec",
            "range": "stddev: 0.00033651032719109",
            "extra": "mean: 21.1412511914883 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 44.146437980690315,
            "unit": "iter/sec",
            "range": "stddev: 0.0004661289979414226",
            "extra": "mean: 22.651884177776715 msec\nrounds: 45"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 42.2426995585826,
            "unit": "iter/sec",
            "range": "stddev: 0.000485406852438933",
            "extra": "mean: 23.67272949999774 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 169.1515966724651,
            "unit": "iter/sec",
            "range": "stddev: 0.0001227475296859597",
            "extra": "mean: 5.911856699386287 msec\nrounds: 163"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 51.67746979005008,
            "unit": "iter/sec",
            "range": "stddev: 0.000530068060418039",
            "extra": "mean: 19.350792599999522 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 80.09495579417033,
            "unit": "iter/sec",
            "range": "stddev: 0.0001758843043868248",
            "extra": "mean: 12.485180746835303 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 94.244041904045,
            "unit": "iter/sec",
            "range": "stddev: 0.000706899964608058",
            "extra": "mean: 10.61075034343449 msec\nrounds: 99"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 166.48854586292322,
            "unit": "iter/sec",
            "range": "stddev: 0.0014032545794714411",
            "extra": "mean: 6.006419209303087 msec\nrounds: 172"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 72.40644929954573,
            "unit": "iter/sec",
            "range": "stddev: 0.00024096506139272347",
            "extra": "mean: 13.810924436620233 msec\nrounds: 71"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 58788.70262497599,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014597596735199126",
            "extra": "mean: 17.010070903914738 usec\nrounds: 26684"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 56410.498385456536,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010441490599509506",
            "extra": "mean: 17.72719668539243 usec\nrounds: 24679"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 91607.07391952524,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010308650116690008",
            "extra": "mean: 10.916187552049502 usec\nrounds: 22751"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 51479.79347397122,
            "unit": "iter/sec",
            "range": "stddev: 0.000006251399767586079",
            "extra": "mean: 19.425097354083434 usec\nrounds: 17914"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 119619.11511374214,
            "unit": "iter/sec",
            "range": "stddev: 8.566020569730517e-7",
            "extra": "mean: 8.359867894434185 usec\nrounds: 34480"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 112011.71452805045,
            "unit": "iter/sec",
            "range": "stddev: 9.381658216240628e-7",
            "extra": "mean: 8.927637651234914 usec\nrounds: 27537"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 55805.52718888517,
            "unit": "iter/sec",
            "range": "stddev: 0.000003817048959116106",
            "extra": "mean: 17.91937197574169 usec\nrounds: 13888"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 43778.6559704882,
            "unit": "iter/sec",
            "range": "stddev: 0.0000052481076127191",
            "extra": "mean: 22.84218137427777 usec\nrounds: 14539"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 8876.482963133432,
            "unit": "iter/sec",
            "range": "stddev: 0.000020139256287291206",
            "extra": "mean: 112.65723194121877 usec\nrounds: 4070"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2440.9893864953415,
            "unit": "iter/sec",
            "range": "stddev: 0.0000984375823701327",
            "extra": "mean: 409.66995003438063 usec\nrounds: 1461"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 11967.083478822227,
            "unit": "iter/sec",
            "range": "stddev: 0.00033670479777346454",
            "extra": "mean: 83.56254903458046 usec\nrounds: 14398"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 123.75417513421469,
            "unit": "iter/sec",
            "range": "stddev: 0.0017757707845302115",
            "extra": "mean: 8.080535455999552 msec\nrounds: 125"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 93.92786121093165,
            "unit": "iter/sec",
            "range": "stddev: 0.00007954632342515915",
            "extra": "mean: 10.64646833333427 msec\nrounds: 93"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 939.0327519000253,
            "unit": "iter/sec",
            "range": "stddev: 0.00013247558142679905",
            "extra": "mean: 1.0649255821765689 msec\nrounds: 864"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 311.24759370149053,
            "unit": "iter/sec",
            "range": "stddev: 0.0034830163936284604",
            "extra": "mean: 3.212876244624317 msec\nrounds: 372"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 126.31180641696022,
            "unit": "iter/sec",
            "range": "stddev: 0.0022454835347443147",
            "extra": "mean: 7.916916307086614 msec\nrounds: 127"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1033.3308350410787,
            "unit": "iter/sec",
            "range": "stddev: 0.0010182888482038947",
            "extra": "mean: 967.7442752013167 usec\nrounds: 992"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1957.4037360348686,
            "unit": "iter/sec",
            "range": "stddev: 0.000020457998648506985",
            "extra": "mean: 510.8808068516868 usec\nrounds: 1693"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 21.109530355202068,
            "unit": "iter/sec",
            "range": "stddev: 0.0006792275444939495",
            "extra": "mean: 47.371968166670634 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 86.70832322211946,
            "unit": "iter/sec",
            "range": "stddev: 0.00010951718245354916",
            "extra": "mean: 11.532918211765143 msec\nrounds: 85"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 13.83287808094846,
            "unit": "iter/sec",
            "range": "stddev: 0.00712977817629134",
            "extra": "mean: 72.29153572728043 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 26.566522137352262,
            "unit": "iter/sec",
            "range": "stddev: 0.005636677852048875",
            "extra": "mean: 37.64135910714523 msec\nrounds: 28"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "90ed153f0a7c3c280c4dfe7c9b479740c8b1aad3",
          "message": "docs: record lambda and closure support in the HIR/VM subset\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T17:09:24+08:00",
          "tree_id": "a45f5be238edcd049e7bac5ffb1e768e21021037",
          "url": "https://github.com/fyabc/oort-lang.py/commit/90ed153f0a7c3c280c4dfe7c9b479740c8b1aad3"
        },
        "date": 1795252420630,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 25.084235056187865,
            "unit": "iter/sec",
            "range": "stddev: 0.0002956204089022133",
            "extra": "mean: 39.8656765000022 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.132221463195903,
            "unit": "iter/sec",
            "range": "stddev: 0.0021299874582392155",
            "extra": "mean: 468.994434800004 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 32.655619292432455,
            "unit": "iter/sec",
            "range": "stddev: 0.0002411489964985727",
            "extra": "mean: 30.62260099999812 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 30.085555614382137,
            "unit": "iter/sec",
            "range": "stddev: 0.0017472273668260726",
            "extra": "mean: 33.23854187096877 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 29.689957776456055,
            "unit": "iter/sec",
            "range": "stddev: 0.00024681720168050203",
            "extra": "mean: 33.68142210000021 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 115.76965749693753,
            "unit": "iter/sec",
            "range": "stddev: 0.00011376332435466842",
            "extra": "mean: 8.637841914894265 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 35.58565293428246,
            "unit": "iter/sec",
            "range": "stddev: 0.00013083650937376843",
            "extra": "mean: 28.101212638889688 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 56.35469345380287,
            "unit": "iter/sec",
            "range": "stddev: 0.00016711999156664387",
            "extra": "mean: 17.744750946427498 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 84.32756217526266,
            "unit": "iter/sec",
            "range": "stddev: 0.00016379541033990184",
            "extra": "mean: 11.858519020408114 msec\nrounds: 98"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 116.3304889351918,
            "unit": "iter/sec",
            "range": "stddev: 0.00009314511733137037",
            "extra": "mean: 8.59619871929795 msec\nrounds: 114"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 50.74070096290467,
            "unit": "iter/sec",
            "range": "stddev: 0.00019806517001049462",
            "extra": "mean: 19.7080446470591 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 40883.766826177096,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018708021766275682",
            "extra": "mean: 24.45958573855575 usec\nrounds: 18259"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 39508.370010010694,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018099045164945079",
            "extra": "mean: 25.311092301368507 usec\nrounds: 17237"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 62548.28965713756,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013015669274270325",
            "extra": "mean: 15.987647391824202 usec\nrounds: 16429"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 40022.30397989525,
            "unit": "iter/sec",
            "range": "stddev: 0.000007096390408266343",
            "extra": "mean: 24.986067781163687 usec\nrounds: 13160"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 84351.96652635146,
            "unit": "iter/sec",
            "range": "stddev: 0.000001186985513459752",
            "extra": "mean: 11.855088164276538 usec\nrounds: 24840"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 78392.86292418679,
            "unit": "iter/sec",
            "range": "stddev: 0.000001199915213213559",
            "extra": "mean: 12.756263296150992 usec\nrounds: 21698"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 40013.83311282967,
            "unit": "iter/sec",
            "range": "stddev: 0.000006068571205538473",
            "extra": "mean: 24.991357293369852 usec\nrounds: 12340"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 35063.69849895628,
            "unit": "iter/sec",
            "range": "stddev: 0.000006747602788022616",
            "extra": "mean: 28.519524260390458 usec\nrounds: 11830"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 7353.138807022206,
            "unit": "iter/sec",
            "range": "stddev: 0.00003229832512923952",
            "extra": "mean: 135.9963447235629 usec\nrounds: 3307"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1788.657955647964,
            "unit": "iter/sec",
            "range": "stddev: 0.0008487471171337865",
            "extra": "mean: 559.0783843508734 usec\nrounds: 1163"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9085.463493806676,
            "unit": "iter/sec",
            "range": "stddev: 0.00038656975959085795",
            "extra": "mean: 110.06593121877316 usec\nrounds: 11224"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 96.21179695843682,
            "unit": "iter/sec",
            "range": "stddev: 0.0030169071707604176",
            "extra": "mean: 10.393735816326107 msec\nrounds: 98"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 73.32196881921965,
            "unit": "iter/sec",
            "range": "stddev: 0.0002284570298202559",
            "extra": "mean: 13.63847719999948 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 758.9753479121989,
            "unit": "iter/sec",
            "range": "stddev: 0.00013825792127443895",
            "extra": "mean: 1.3175658507892454 msec\nrounds: 697"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 226.12316178221934,
            "unit": "iter/sec",
            "range": "stddev: 0.004651068285902976",
            "extra": "mean: 4.4223687309091595 msec\nrounds: 275"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 101.581757834792,
            "unit": "iter/sec",
            "range": "stddev: 0.002241927651320547",
            "extra": "mean: 9.844287215686453 msec\nrounds: 102"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 727.8319929722214,
            "unit": "iter/sec",
            "range": "stddev: 0.0017242318236896355",
            "extra": "mean: 1.3739434507630475 msec\nrounds: 721"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1652.5231404335796,
            "unit": "iter/sec",
            "range": "stddev: 0.0000314519655061389",
            "extra": "mean: 605.1352477506763 usec\nrounds: 1445"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 18.48279021542617,
            "unit": "iter/sec",
            "range": "stddev: 0.0005255033281267653",
            "extra": "mean: 54.10438512500004 msec\nrounds: 16"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 31.651533626881463,
            "unit": "iter/sec",
            "range": "stddev: 0.00030819993293977084",
            "extra": "mean: 31.594045703703465 msec\nrounds: 27"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 10.982061546498537,
            "unit": "iter/sec",
            "range": "stddev: 0.009482695763196153",
            "extra": "mean: 91.0575847499994 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 20.498871456062872,
            "unit": "iter/sec",
            "range": "stddev: 0.00784707334028402",
            "extra": "mean: 48.783173363635775 msec\nrounds: 22"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "5e054f92ca8a3e47a9eac1378e0067b56af6a520",
          "message": "docs: record class and method support in the HIR/VM subset\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T19:18:12+08:00",
          "tree_id": "4735182eb691d554d75197deef56077e44304241",
          "url": "https://github.com/fyabc/oort-lang.py/commit/5e054f92ca8a3e47a9eac1378e0067b56af6a520"
        },
        "date": 1795259941054,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 17.988636707709738,
            "unit": "iter/sec",
            "range": "stddev: 0.001063772010013661",
            "extra": "mean: 55.590649600000575 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.3475881248300656,
            "unit": "iter/sec",
            "range": "stddev: 0.007460362542739439",
            "extra": "mean: 742.0664976000012 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 20.5271190171845,
            "unit": "iter/sec",
            "range": "stddev: 0.0014728690732674977",
            "extra": "mean: 48.71604238095171 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 18.578720054127125,
            "unit": "iter/sec",
            "range": "stddev: 0.0006174874075459923",
            "extra": "mean: 53.825021157894966 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 17.484780807237197,
            "unit": "iter/sec",
            "range": "stddev: 0.0007362612737496261",
            "extra": "mean: 57.19259572222294 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 82.83245298211054,
            "unit": "iter/sec",
            "range": "stddev: 0.0017649224913644191",
            "extra": "mean: 12.072562914634094 msec\nrounds: 82"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 21.638208776259535,
            "unit": "iter/sec",
            "range": "stddev: 0.0006188703561504126",
            "extra": "mean: 46.21454623809503 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 35.79512980454803,
            "unit": "iter/sec",
            "range": "stddev: 0.0002644875184815146",
            "extra": "mean: 27.93676138235271 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 54.89999141293314,
            "unit": "iter/sec",
            "range": "stddev: 0.00022438274047538348",
            "extra": "mean: 18.214939096774135 msec\nrounds: 62"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 83.07253320398411,
            "unit": "iter/sec",
            "range": "stddev: 0.0019489473817233137",
            "extra": "mean: 12.037673120482628 msec\nrounds: 83"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 31.809002234529597,
            "unit": "iter/sec",
            "range": "stddev: 0.0003481356572870185",
            "extra": "mean: 31.437641225805912 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29920.22801057612,
            "unit": "iter/sec",
            "range": "stddev: 0.0000029323198593334057",
            "extra": "mean: 33.422205193306766 usec\nrounds: 15366"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 26329.63706704031,
            "unit": "iter/sec",
            "range": "stddev: 0.000003227138746232975",
            "extra": "mean: 37.980014591686476 usec\nrounds: 13912"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 35880.69466826282,
            "unit": "iter/sec",
            "range": "stddev: 0.0000027989891740426355",
            "extra": "mean: 27.870140454234843 usec\nrounds: 13912"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 22488.917389756585,
            "unit": "iter/sec",
            "range": "stddev: 0.000010932909401161319",
            "extra": "mean: 44.4663468084723 usec\nrounds: 11280"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 61313.69897069301,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018689175311310895",
            "extra": "mean: 16.309568934635383 usec\nrounds: 22340"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 55668.888764263844,
            "unit": "iter/sec",
            "range": "stddev: 0.000001920238401371524",
            "extra": "mean: 17.963354796511428 usec\nrounds: 19118"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 22672.54986494832,
            "unit": "iter/sec",
            "range": "stddev: 0.000009928512817217097",
            "extra": "mean: 44.10619916844891 usec\nrounds: 9861"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 20147.79235653779,
            "unit": "iter/sec",
            "range": "stddev: 0.000009299772325457237",
            "extra": "mean: 49.63322940319604 usec\nrounds: 10305"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4319.629722264621,
            "unit": "iter/sec",
            "range": "stddev: 0.0000366808003130103",
            "extra": "mean: 231.5013240245364 usec\nrounds: 2435"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1293.6227759466924,
            "unit": "iter/sec",
            "range": "stddev: 0.0007509112119036994",
            "extra": "mean: 773.0228769883748 usec\nrounds: 943"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6674.149097272882,
            "unit": "iter/sec",
            "range": "stddev: 0.0004350504831462767",
            "extra": "mean: 149.83183405486238 usec\nrounds: 8316"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 64.74550927061046,
            "unit": "iter/sec",
            "range": "stddev: 0.0038459141425087745",
            "extra": "mean: 15.445086636362653 msec\nrounds: 66"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 49.03826130625069,
            "unit": "iter/sec",
            "range": "stddev: 0.0002966164914959399",
            "extra": "mean: 20.392240127659957 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 519.9489013444107,
            "unit": "iter/sec",
            "range": "stddev: 0.000267632500343316",
            "extra": "mean: 1.9232659159666279 msec\nrounds: 476"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 199.73844535918343,
            "unit": "iter/sec",
            "range": "stddev: 0.003905539766286446",
            "extra": "mean: 5.006547428572056 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 74.7577692698646,
            "unit": "iter/sec",
            "range": "stddev: 0.002496358633010606",
            "extra": "mean: 13.376536108108665 msec\nrounds: 74"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 571.4215449139244,
            "unit": "iter/sec",
            "range": "stddev: 0.0015242963487595786",
            "extra": "mean: 1.7500215189657122 msec\nrounds: 580"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1135.0547012662912,
            "unit": "iter/sec",
            "range": "stddev: 0.000014472875091054732",
            "extra": "mean: 881.014808259354 usec\nrounds: 1017"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 11.234641297423787,
            "unit": "iter/sec",
            "range": "stddev: 0.0010369628108139932",
            "extra": "mean: 89.01040749999822 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 13.967965447732903,
            "unit": "iter/sec",
            "range": "stddev: 0.007910965546024216",
            "extra": "mean: 71.59238786363886 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 8.26962844205664,
            "unit": "iter/sec",
            "range": "stddev: 0.007194583841969008",
            "extra": "mean: 120.92441722222071 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 15.164714427045507,
            "unit": "iter/sec",
            "range": "stddev: 0.00691781164515694",
            "extra": "mean: 65.9425539999982 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "7ae89f7aed0bdd4b713790047edb71753ec6ae16",
          "message": "docs: record OP 0019 and parameter binding in the HIR/VM\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T21:51:56+08:00",
          "tree_id": "05444e033710beb6f75c3fbc6bf0d55fc5ea64ae",
          "url": "https://github.com/fyabc/oort-lang.py/commit/7ae89f7aed0bdd4b713790047edb71753ec6ae16"
        },
        "date": 1795269166930,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 21.55705114544083,
            "unit": "iter/sec",
            "range": "stddev: 0.0005250754946601175",
            "extra": "mean: 46.38853399999903 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.2570618481984244,
            "unit": "iter/sec",
            "range": "stddev: 0.0042100437006439085",
            "extra": "mean: 795.5058070000007 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 21.095412935069593,
            "unit": "iter/sec",
            "range": "stddev: 0.00037662564558870154",
            "extra": "mean: 47.40367031818431 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 19.065880983954617,
            "unit": "iter/sec",
            "range": "stddev: 0.000490365878977999",
            "extra": "mean: 52.449713750000626 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 16.85814367910722,
            "unit": "iter/sec",
            "range": "stddev: 0.00054907216752203",
            "extra": "mean: 59.31851211111273 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 85.7818757473457,
            "unit": "iter/sec",
            "range": "stddev: 0.0019389795356801627",
            "extra": "mean: 11.657474160920788 msec\nrounds: 87"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 22.514987916651386,
            "unit": "iter/sec",
            "range": "stddev: 0.00042863186555133233",
            "extra": "mean: 44.41485839130436 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 34.60690269343753,
            "unit": "iter/sec",
            "range": "stddev: 0.00040585623713123973",
            "extra": "mean: 28.8959693636388 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 59.67351821941675,
            "unit": "iter/sec",
            "range": "stddev: 0.00019342585496323877",
            "extra": "mean: 16.757852223880057 msec\nrounds: 67"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 87.87354048490488,
            "unit": "iter/sec",
            "range": "stddev: 0.0025434038886108464",
            "extra": "mean: 11.379989863635714 msec\nrounds: 88"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 31.484954281347196,
            "unit": "iter/sec",
            "range": "stddev: 0.000663383852245327",
            "extra": "mean: 31.761202225802037 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29513.55064476772,
            "unit": "iter/sec",
            "range": "stddev: 0.0000028602224169539414",
            "extra": "mean: 33.88274125455942 usec\nrounds: 13550"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 29311.42924198344,
            "unit": "iter/sec",
            "range": "stddev: 0.0000031336526448073396",
            "extra": "mean: 34.1163848321554 usec\nrounds: 12065"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 31712.71612821019,
            "unit": "iter/sec",
            "range": "stddev: 0.0000031421379822989987",
            "extra": "mean: 31.533092150074317 usec\nrounds: 8497"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 20145.996489279205,
            "unit": "iter/sec",
            "range": "stddev: 0.000014476791170353197",
            "extra": "mean: 49.637653840163985 usec\nrounds: 6341"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 60900.065167092085,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018262380978474154",
            "extra": "mean: 16.420343677076378 usec\nrounds: 18433"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 55518.96727826438,
            "unit": "iter/sec",
            "range": "stddev: 0.000002273106965597565",
            "extra": "mean: 18.011862414297806 usec\nrounds: 15772"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 19759.31252005654,
            "unit": "iter/sec",
            "range": "stddev: 0.000007720195980916793",
            "extra": "mean: 50.60904821384639 usec\nrounds: 6803"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 18097.979826312778,
            "unit": "iter/sec",
            "range": "stddev: 0.000008220440925265027",
            "extra": "mean: 55.25478587096738 usec\nrounds: 6837"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4912.9274244670605,
            "unit": "iter/sec",
            "range": "stddev: 0.00004535676154187421",
            "extra": "mean: 203.54463105232557 usec\nrounds: 2499"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1354.0524657631838,
            "unit": "iter/sec",
            "range": "stddev: 0.0009064961625264491",
            "extra": "mean: 738.5238203723299 usec\nrounds: 913"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7422.948104470364,
            "unit": "iter/sec",
            "range": "stddev: 0.0005917254654494147",
            "extra": "mean: 134.71736376518172 usec\nrounds: 3527"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 50.23543625898734,
            "unit": "iter/sec",
            "range": "stddev: 0.0003192652069821876",
            "extra": "mean: 19.90626686000155 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 38.75440700583837,
            "unit": "iter/sec",
            "range": "stddev: 0.0044387706971894475",
            "extra": "mean: 25.80351699999821 msec\nrounds: 41"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 435.6581942431979,
            "unit": "iter/sec",
            "range": "stddev: 0.00005676361032978024",
            "extra": "mean: 2.2953774615375853 msec\nrounds: 403"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 198.47650598006487,
            "unit": "iter/sec",
            "range": "stddev: 0.006464244922439912",
            "extra": "mean: 5.0383797067671106 msec\nrounds: 266"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 52.770481965473294,
            "unit": "iter/sec",
            "range": "stddev: 0.0003698548642387036",
            "extra": "mean: 18.949988000001227 msec\nrounds: 54"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 680.9176662519908,
            "unit": "iter/sec",
            "range": "stddev: 0.0017640325737178805",
            "extra": "mean: 1.468606337539089 msec\nrounds: 634"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1468.7164169810467,
            "unit": "iter/sec",
            "range": "stddev: 0.000029002486364431017",
            "extra": "mean: 680.8666318685977 usec\nrounds: 1274"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 9.848353292254988,
            "unit": "iter/sec",
            "range": "stddev: 0.000503434806462642",
            "extra": "mean: 101.53981790909423 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 27.885270849355003,
            "unit": "iter/sec",
            "range": "stddev: 0.00025735858375393615",
            "extra": "mean: 35.86122600000245 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 8.746966038293483,
            "unit": "iter/sec",
            "range": "stddev: 0.0008529079741382412",
            "extra": "mean: 114.32535528571667 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 16.016805800772147,
            "unit": "iter/sec",
            "range": "stddev: 0.0091990629897943",
            "extra": "mean: 62.43442122222594 msec\nrounds: 18"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "36f2ea582d799ba62d3c01fea048974b663a001c",
          "message": "docs: consolidate benchmark reporting and translate English docs\n\nAdd a JSON-driven report generator with a checked-in canonical snapshot,\nhistory metadata and shared memory limits. Point design, proposal and\nroadmap docs at the single results file instead of duplicating numbers.\nTranslate the remaining English project docs and templates to Chinese.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T22:37:18+08:00",
          "tree_id": "9fcfb17ff64b534adcdc0d3ce373643d68209631",
          "url": "https://github.com/fyabc/oort-lang.py/commit/36f2ea582d799ba62d3c01fea048974b663a001c"
        },
        "date": 1795271888488,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 40.08958811346834,
            "unit": "iter/sec",
            "range": "stddev: 0.00020438399349157114",
            "extra": "mean: 24.94413255555609 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.1338830880801667,
            "unit": "iter/sec",
            "range": "stddev: 0.005175304398292777",
            "extra": "mean: 468.62923540000025 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 30.719764904295552,
            "unit": "iter/sec",
            "range": "stddev: 0.0005026720002669042",
            "extra": "mean: 32.55233245161228 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 27.710486874026117,
            "unit": "iter/sec",
            "range": "stddev: 0.0003722773678973873",
            "extra": "mean: 36.087420785714535 msec\nrounds: 28"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 26.088110901742425,
            "unit": "iter/sec",
            "range": "stddev: 0.0002928187729845172",
            "extra": "mean: 38.331637111110645 msec\nrounds: 27"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 112.1966537178184,
            "unit": "iter/sec",
            "range": "stddev: 0.00028765889132504496",
            "extra": "mean: 8.912921792793057 msec\nrounds: 111"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 33.04586938509228,
            "unit": "iter/sec",
            "range": "stddev: 0.00031490083830544455",
            "extra": "mean: 30.2609681212116 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 53.42805995296764,
            "unit": "iter/sec",
            "range": "stddev: 0.00022783181648962386",
            "extra": "mean: 18.71675671698155 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 155.76369760160674,
            "unit": "iter/sec",
            "range": "stddev: 0.00025691150187563206",
            "extra": "mean: 6.419981134228574 msec\nrounds: 149"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 110.13636013937726,
            "unit": "iter/sec",
            "range": "stddev: 0.0019360635410079123",
            "extra": "mean: 9.079653610619625 msec\nrounds: 113"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 47.10615690425044,
            "unit": "iter/sec",
            "range": "stddev: 0.0002681151373340729",
            "extra": "mean: 21.228647499999493 msec\nrounds: 48"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 38977.99497831399,
            "unit": "iter/sec",
            "range": "stddev: 0.0000021578338910220586",
            "extra": "mean: 25.6555012785128 usec\nrounds: 17208"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 37290.882737067586,
            "unit": "iter/sec",
            "range": "stddev: 0.000002434765105521725",
            "extra": "mean: 26.816206177012482 usec\nrounds: 14376"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 56347.581673274755,
            "unit": "iter/sec",
            "range": "stddev: 0.0000019438555953560267",
            "extra": "mean: 17.746990559388863 usec\nrounds: 11334"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 32849.65856864699,
            "unit": "iter/sec",
            "range": "stddev: 0.000009448715705286126",
            "extra": "mean: 30.441716704916967 usec\nrounds: 9153"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 81851.18636097903,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013815840296248482",
            "extra": "mean: 12.217293902006661 usec\nrounds: 22089"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 76145.22473222633,
            "unit": "iter/sec",
            "range": "stddev: 0.00000564790443698606",
            "extra": "mean: 13.132799903298178 usec\nrounds: 14488"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 35249.66047311547,
            "unit": "iter/sec",
            "range": "stddev: 0.000006339859886263584",
            "extra": "mean: 28.3690675762023 usec\nrounds: 9308"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 29791.76619077357,
            "unit": "iter/sec",
            "range": "stddev: 0.000006690574117340466",
            "extra": "mean: 33.566321432453286 usec\nrounds: 9215"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6398.322475273264,
            "unit": "iter/sec",
            "range": "stddev: 0.00042070999969986246",
            "extra": "mean: 156.29096593123674 usec\nrounds: 3082"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1900.9215767419919,
            "unit": "iter/sec",
            "range": "stddev: 0.00012965236655189085",
            "extra": "mean: 526.0606288208427 usec\nrounds: 1145"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9621.99940048757,
            "unit": "iter/sec",
            "range": "stddev: 0.0005003820186368338",
            "extra": "mean: 103.92850366934418 usec\nrounds: 11855"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 93.75994238782702,
            "unit": "iter/sec",
            "range": "stddev: 0.0029711324481736462",
            "extra": "mean: 10.665535563829776 msec\nrounds: 94"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 69.75185193366178,
            "unit": "iter/sec",
            "range": "stddev: 0.0029765833363843072",
            "extra": "mean: 14.336536913042256 msec\nrounds: 69"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 753.6271430366822,
            "unit": "iter/sec",
            "range": "stddev: 0.0000355044264495031",
            "extra": "mean: 1.326916113942735 msec\nrounds: 667"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 246.25243240012713,
            "unit": "iter/sec",
            "range": "stddev: 0.00573058464442698",
            "extra": "mean: 4.06087359322053 msec\nrounds: 354"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 100.08621085909812,
            "unit": "iter/sec",
            "range": "stddev: 0.002496565155864871",
            "extra": "mean: 9.991386340000474 msec\nrounds: 100"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 868.6602121229676,
            "unit": "iter/sec",
            "range": "stddev: 0.0018107195957887054",
            "extra": "mean: 1.1511981164142924 msec\nrounds: 859"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1946.66489931158,
            "unit": "iter/sec",
            "range": "stddev: 0.00001893802990719675",
            "extra": "mean: 513.6990965181736 usec\nrounds: 1637"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 21.87638133396584,
            "unit": "iter/sec",
            "range": "stddev: 0.0002200563546606672",
            "extra": "mean: 45.71139919047645 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 59.641698052931275,
            "unit": "iter/sec",
            "range": "stddev: 0.00017344837439605413",
            "extra": "mean: 16.76679290909042 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 11.020986813327845,
            "unit": "iter/sec",
            "range": "stddev: 0.007334060420330957",
            "extra": "mean: 90.73597645454807 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 21.965658096438535,
            "unit": "iter/sec",
            "range": "stddev: 0.005688738494948671",
            "extra": "mean: 45.5256107333355 msec\nrounds: 15"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "1b199eb727de475c45936ea2c90ec41788250bdd",
          "message": "feat: add multi-variable for and Oort VM reference results\n\n- lower multi-variable `for` to a new UNPACK instruction and opcode, with\n  tuple/list length checks matching the interpreter\n- register `oort-vm` in the manual cross-language suite and render it as\n  its own row in the generated RESULTS report\n- document the VM-vs-tree-walker ratio semantics and update roadmap/HIR docs\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T23:01:28+08:00",
          "tree_id": "f3a555c6eeff2e51fc353f1bf0c1d450a14aae7b",
          "url": "https://github.com/fyabc/oort-lang.py/commit/1b199eb727de475c45936ea2c90ec41788250bdd"
        },
        "date": 1795273365728,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 25.521765050561523,
            "unit": "iter/sec",
            "range": "stddev: 0.000428720839349507",
            "extra": "mean: 39.18224299999965 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.8989140654308814,
            "unit": "iter/sec",
            "range": "stddev: 0.008755921173031858",
            "extra": "mean: 526.6167743999994 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 29.0904862668619,
            "unit": "iter/sec",
            "range": "stddev: 0.0010776292671990204",
            "extra": "mean: 34.37549963333334 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 26.064581072654963,
            "unit": "iter/sec",
            "range": "stddev: 0.0005512582285223288",
            "extra": "mean: 38.36624103846143 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 24.6309645052983,
            "unit": "iter/sec",
            "range": "stddev: 0.000706961610601331",
            "extra": "mean: 40.59930336000008 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 106.19639477804063,
            "unit": "iter/sec",
            "range": "stddev: 0.00023678125409256004",
            "extra": "mean: 9.416515523809297 msec\nrounds: 105"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 31.424663634075383,
            "unit": "iter/sec",
            "range": "stddev: 0.0005971619140567995",
            "extra": "mean: 31.822138548386828 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 50.35163651080399,
            "unit": "iter/sec",
            "range": "stddev: 0.00029895852606425953",
            "extra": "mean: 19.860327673469545 msec\nrounds: 49"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 93.86932835024452,
            "unit": "iter/sec",
            "range": "stddev: 0.00013833433673818589",
            "extra": "mean: 10.653107011363794 msec\nrounds: 88"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 104.21074584787267,
            "unit": "iter/sec",
            "range": "stddev: 0.0022104027462403406",
            "extra": "mean: 9.595939380952178 msec\nrounds: 105"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 45.6422831376807,
            "unit": "iter/sec",
            "range": "stddev: 0.000494901573515518",
            "extra": "mean: 21.90950871111078 msec\nrounds: 45"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 36892.62553308796,
            "unit": "iter/sec",
            "range": "stddev: 0.0000033515504828677615",
            "extra": "mean: 27.105688075876525 usec\nrounds: 14869"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 35574.592509580856,
            "unit": "iter/sec",
            "range": "stddev: 0.0000029382892346884256",
            "extra": "mean: 28.109949530150843 usec\nrounds: 9471"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 53525.61673052991,
            "unit": "iter/sec",
            "range": "stddev: 0.0000023322531211107794",
            "extra": "mean: 18.682643210528777 usec\nrounds: 9905"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 30808.05625661589,
            "unit": "iter/sec",
            "range": "stddev: 0.000009710110337892892",
            "extra": "mean: 32.459042260585804 usec\nrounds: 7998"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 75591.96427855831,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018858414692682538",
            "extra": "mean: 13.22891936390189 usec\nrounds: 19557"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 72419.1989393056,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017882086348229426",
            "extra": "mean: 13.80849297764393 usec\nrounds: 11321"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 32636.957711394272,
            "unit": "iter/sec",
            "range": "stddev: 0.000007497024937393346",
            "extra": "mean: 30.6401107861496 usec\nrounds: 8548"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 26008.843592271533,
            "unit": "iter/sec",
            "range": "stddev: 0.000010305231449685596",
            "extra": "mean: 38.44846067270548 usec\nrounds: 7730"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6267.100062502963,
            "unit": "iter/sec",
            "range": "stddev: 0.000026706032995419278",
            "extra": "mean: 159.56343285200694 usec\nrounds: 2770"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1683.6281713185097,
            "unit": "iter/sec",
            "range": "stddev: 0.000827584313738773",
            "extra": "mean: 593.9553738975894 usec\nrounds: 1134"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 8705.363403681096,
            "unit": "iter/sec",
            "range": "stddev: 0.0005837425166189454",
            "extra": "mean: 114.87171225696864 usec\nrounds: 10492"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 86.2668501763512,
            "unit": "iter/sec",
            "range": "stddev: 0.003071621660985837",
            "extra": "mean: 11.591938246913477 msec\nrounds: 81"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 66.7173661089016,
            "unit": "iter/sec",
            "range": "stddev: 0.00028161826377312154",
            "extra": "mean: 14.988601294117595 msec\nrounds: 68"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 690.9033385458315,
            "unit": "iter/sec",
            "range": "stddev: 0.00004155449269856965",
            "extra": "mean: 1.447380471636937 msec\nrounds: 617"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 214.8798586573324,
            "unit": "iter/sec",
            "range": "stddev: 0.006967461622676883",
            "extra": "mean: 4.65376329940115 msec\nrounds: 334"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 92.77882518026537,
            "unit": "iter/sec",
            "range": "stddev: 0.0003175935175697464",
            "extra": "mean: 10.778321433333973 msec\nrounds: 90"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 802.8755455650103,
            "unit": "iter/sec",
            "range": "stddev: 0.0019405264333959384",
            "extra": "mean: 1.2455230521391292 msec\nrounds: 748"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1811.4071356279737,
            "unit": "iter/sec",
            "range": "stddev: 0.000024069692550265314",
            "extra": "mean: 552.0570060321214 usec\nrounds: 1492"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 16.729853056159094,
            "unit": "iter/sec",
            "range": "stddev: 0.0013340889498247358",
            "extra": "mean: 59.7733881249991 msec\nrounds: 16"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 48.067912707990125,
            "unit": "iter/sec",
            "range": "stddev: 0.0002520034391671153",
            "extra": "mean: 20.803898976744506 msec\nrounds: 43"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 10.07920571548709,
            "unit": "iter/sec",
            "range": "stddev: 0.011229064231807756",
            "extra": "mean: 99.21416709091088 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 19.15941889160641,
            "unit": "iter/sec",
            "range": "stddev: 0.008242614007549382",
            "extra": "mean: 52.19364979999952 msec\nrounds: 20"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "fa641ab0e9c801e94765c628c2400fec86d7ef42",
          "message": "feat: add class methods, operators and augmented assignment to VM\n\n- lower class methods into ClassSpec and bind them on the metaclass\n- lower operator methods into the type operator table, including\n  user-defined `\"[]\"` / `\"[]=\"` dispatch shared with the interpreter\n- lower augmented assignment for names, attributes and items\n- rename repository references from oort-lang.py to oort-lang\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T23:32:10+08:00",
          "tree_id": "7fef285e1c24f0e2aaedbc8a13bac1d2381a08a0",
          "url": "https://github.com/fyabc/oort-lang/commit/fa641ab0e9c801e94765c628c2400fec86d7ef42"
        },
        "date": 1795275182067,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 18.37556729005379,
            "unit": "iter/sec",
            "range": "stddev: 0.000290989195567239",
            "extra": "mean: 54.42008860000058 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.3992486949616705,
            "unit": "iter/sec",
            "range": "stddev: 0.0026983202464121144",
            "extra": "mean: 714.6692389999998 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 20.727693047954887,
            "unit": "iter/sec",
            "range": "stddev: 0.0005677764092681562",
            "extra": "mean: 48.244635699999705 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 18.58017578150825,
            "unit": "iter/sec",
            "range": "stddev: 0.0013549818619907656",
            "extra": "mean: 53.82080405263124 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 17.77688923179239,
            "unit": "iter/sec",
            "range": "stddev: 0.0004486569925068381",
            "extra": "mean: 56.25281155555544 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 81.0911932908791,
            "unit": "iter/sec",
            "range": "stddev: 0.001822736047660981",
            "extra": "mean: 12.331795345678765 msec\nrounds: 81"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 21.562316287839657,
            "unit": "iter/sec",
            "range": "stddev: 0.0009329828277536658",
            "extra": "mean: 46.37720672727367 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 32.160060515246045,
            "unit": "iter/sec",
            "range": "stddev: 0.0065435293532445605",
            "extra": "mean: 31.094468852940505 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 58.991898175957445,
            "unit": "iter/sec",
            "range": "stddev: 0.0010048080162074512",
            "extra": "mean: 16.951480303570854 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 81.43838550172447,
            "unit": "iter/sec",
            "range": "stddev: 0.002427048550156453",
            "extra": "mean: 12.279221817073289 msec\nrounds: 82"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 31.89218098750918,
            "unit": "iter/sec",
            "range": "stddev: 0.000307190192228965",
            "extra": "mean: 31.355647968750013 msec\nrounds: 32"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29864.15456213255,
            "unit": "iter/sec",
            "range": "stddev: 0.0000026940536149345897",
            "extra": "mean: 33.48495929859639 usec\nrounds: 15626"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 25358.116714737072,
            "unit": "iter/sec",
            "range": "stddev: 0.0000046827774722286175",
            "extra": "mean: 39.43510518739911 usec\nrounds: 9716"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 35907.84130740032,
            "unit": "iter/sec",
            "range": "stddev: 0.0000026262823137204962",
            "extra": "mean: 27.849070386581772 usec\nrounds: 12545"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 22862.37183694316,
            "unit": "iter/sec",
            "range": "stddev: 0.00001107791472287253",
            "extra": "mean: 43.739993694972036 usec\nrounds: 9992"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 60161.24641182768,
            "unit": "iter/sec",
            "range": "stddev: 0.000001998141410237582",
            "extra": "mean: 16.621996046335244 usec\nrounds: 21246"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 55458.14044012425,
            "unit": "iter/sec",
            "range": "stddev: 0.0000021567836156371854",
            "extra": "mean: 18.031617938572186 usec\nrounds: 18162"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 23556.872084657698,
            "unit": "iter/sec",
            "range": "stddev: 0.00000869062873141254",
            "extra": "mean: 42.45045761619972 usec\nrounds: 9296"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 19715.064427365924,
            "unit": "iter/sec",
            "range": "stddev: 0.00001441518405592969",
            "extra": "mean: 50.722634140212506 usec\nrounds: 8014"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3435.5816520869926,
            "unit": "iter/sec",
            "range": "stddev: 0.0001379382773047131",
            "extra": "mean: 291.0715276967834 usec\nrounds: 1715"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1305.4569749692657,
            "unit": "iter/sec",
            "range": "stddev: 0.000748242735851577",
            "extra": "mean: 766.0152875000289 usec\nrounds: 960"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6726.471580408928,
            "unit": "iter/sec",
            "range": "stddev: 0.00048733781583530807",
            "extra": "mean: 148.6663532352583 usec\nrounds: 7001"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 71.11389758601541,
            "unit": "iter/sec",
            "range": "stddev: 0.0003397523197677207",
            "extra": "mean: 14.061948985294409 msec\nrounds: 68"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 47.98903591041296,
            "unit": "iter/sec",
            "range": "stddev: 0.003560915687246381",
            "extra": "mean: 20.83809314000021 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 545.5749586220676,
            "unit": "iter/sec",
            "range": "stddev: 0.000061020822842829865",
            "extra": "mean: 1.8329287006237456 msec\nrounds: 481"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 185.8523146369468,
            "unit": "iter/sec",
            "range": "stddev: 0.004846359932852169",
            "extra": "mean: 5.380616334821818 msec\nrounds: 224"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 77.25257627530898,
            "unit": "iter/sec",
            "range": "stddev: 0.0007611779565065681",
            "extra": "mean: 12.944552119999836 msec\nrounds: 75"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 556.7788289415097,
            "unit": "iter/sec",
            "range": "stddev: 0.0017325512833933259",
            "extra": "mean: 1.7960453020476668 msec\nrounds: 586"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1120.7706099371792,
            "unit": "iter/sec",
            "range": "stddev: 0.000024401338470434432",
            "extra": "mean: 892.2432397259699 usec\nrounds: 1022"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 11.76358766213078,
            "unit": "iter/sec",
            "range": "stddev: 0.0009628655158484472",
            "extra": "mean: 85.00807990909013 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 32.56651628548087,
            "unit": "iter/sec",
            "range": "stddev: 0.000276843210660165",
            "extra": "mean: 30.706385393940028 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 8.267439786683777,
            "unit": "iter/sec",
            "range": "stddev: 0.0075072146342354",
            "extra": "mean: 120.95642977777506 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 14.586996188855728,
            "unit": "iter/sec",
            "range": "stddev: 0.007994304836087108",
            "extra": "mean: 68.55420999999895 msec\nrounds: 16"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "0e3324863946ba4aa62e70170b7f4993b0e87ba6",
          "message": "feat: complete the VM dynamic subset\n\n- give loop-created closures per-iteration cells via FRESH_LOCALS\n- support metaclasses, super proxies and extension methods/operators\n  with lexical extension scopes and imported-extension activation\n- run every example and core example on -t vm\n- update HIR design, bytecode proposal, roadmap and changelog\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-21T23:57:31+08:00",
          "tree_id": "2cb237ca4101c14130b213792a40f212f8fd9213",
          "url": "https://github.com/fyabc/oort-lang/commit/0e3324863946ba4aa62e70170b7f4993b0e87ba6"
        },
        "date": 1795276702943,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 21.01341161664131,
            "unit": "iter/sec",
            "range": "stddev: 0.0008135822975012943",
            "extra": "mean: 47.58865519999915 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.5763623179073794,
            "unit": "iter/sec",
            "range": "stddev: 0.0067610207349481635",
            "extra": "mean: 634.3719261999994 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 24.3478031873178,
            "unit": "iter/sec",
            "range": "stddev: 0.0003881808916361659",
            "extra": "mean: 41.07146720000088 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.093178946373413,
            "unit": "iter/sec",
            "range": "stddev: 0.001286410612014364",
            "extra": "mean: 47.408690863637304 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 20.131115343278022,
            "unit": "iter/sec",
            "range": "stddev: 0.0005907239258702563",
            "extra": "mean: 49.67434654999927 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 85.74983396269609,
            "unit": "iter/sec",
            "range": "stddev: 0.0020649632906278004",
            "extra": "mean: 11.661830160919399 msec\nrounds: 87"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 25.463025849563206,
            "unit": "iter/sec",
            "range": "stddev: 0.0006203181931210039",
            "extra": "mean: 39.27263028000084 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 40.25513896273649,
            "unit": "iter/sec",
            "range": "stddev: 0.000250924443232764",
            "extra": "mean: 24.841548825000537 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 75.23989740572034,
            "unit": "iter/sec",
            "range": "stddev: 0.00024866047093120673",
            "extra": "mean: 13.290820887323166 msec\nrounds: 71"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 84.87085539444318,
            "unit": "iter/sec",
            "range": "stddev: 0.002771305455020989",
            "extra": "mean: 11.782607767441847 msec\nrounds: 86"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 37.324661476165,
            "unit": "iter/sec",
            "range": "stddev: 0.00046796293695349926",
            "extra": "mean: 26.79193756756738 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 31261.358358407266,
            "unit": "iter/sec",
            "range": "stddev: 0.000003054687873165347",
            "extra": "mean: 31.988373266930203 usec\nrounds: 13055"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 28560.228691366043,
            "unit": "iter/sec",
            "range": "stddev: 0.000005089161714530153",
            "extra": "mean: 35.013725233310446 usec\nrounds: 10074"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 44337.27416840399,
            "unit": "iter/sec",
            "range": "stddev: 0.000002751623533930531",
            "extra": "mean: 22.554386095134117 usec\nrounds: 9565"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 25328.29079912286,
            "unit": "iter/sec",
            "range": "stddev: 0.000011040162642939948",
            "extra": "mean: 39.48154290911058 usec\nrounds: 8250"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 60534.54293643255,
            "unit": "iter/sec",
            "range": "stddev: 0.000001967751449226607",
            "extra": "mean: 16.519493688919102 usec\nrounds: 18222"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 59907.62385157181,
            "unit": "iter/sec",
            "range": "stddev: 0.000002105449849467378",
            "extra": "mean: 16.692366275077404 usec\nrounds: 14642"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27608.040664744538,
            "unit": "iter/sec",
            "range": "stddev: 0.000007123290502055864",
            "extra": "mean: 36.22133175415812 usec\nrounds: 7810"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 22999.72284564119,
            "unit": "iter/sec",
            "range": "stddev: 0.000008747667560969898",
            "extra": "mean: 43.478784797161836 usec\nrounds: 7788"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4947.062785495206,
            "unit": "iter/sec",
            "range": "stddev: 0.000036987333528025466",
            "extra": "mean: 202.1401472671827 usec\nrounds: 1976"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1336.7044870021662,
            "unit": "iter/sec",
            "range": "stddev: 0.0009926563694035466",
            "extra": "mean: 748.1085084428086 usec\nrounds: 1066"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7238.428445540154,
            "unit": "iter/sec",
            "range": "stddev: 0.0007364582560315509",
            "extra": "mean: 138.15153489790103 usec\nrounds: 3281"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 68.74332038577437,
            "unit": "iter/sec",
            "range": "stddev: 0.00364555915986488",
            "extra": "mean: 14.54686789041017 msec\nrounds: 73"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 55.05585734077522,
            "unit": "iter/sec",
            "range": "stddev: 0.0006233733711748199",
            "extra": "mean: 18.163371679245188 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 590.6351485381178,
            "unit": "iter/sec",
            "range": "stddev: 0.00004316863150508585",
            "extra": "mean: 1.6930926012024545 msec\nrounds: 499"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 195.27494517004453,
            "unit": "iter/sec",
            "range": "stddev: 0.007145025171020633",
            "extra": "mean: 5.12098466666681 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 77.10505239547959,
            "unit": "iter/sec",
            "range": "stddev: 0.003604366737887596",
            "extra": "mean: 12.969318727272231 msec\nrounds: 77"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 669.3904322988224,
            "unit": "iter/sec",
            "range": "stddev: 0.0021644800391182203",
            "extra": "mean: 1.4938964642291008 msec\nrounds: 629"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1460.8078541181944,
            "unit": "iter/sec",
            "range": "stddev: 0.000021798978275278842",
            "extra": "mean: 684.5527268907261 usec\nrounds: 1190"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 13.303779035962332,
            "unit": "iter/sec",
            "range": "stddev: 0.0004223480030256559",
            "extra": "mean: 75.16661223076791 msec\nrounds: 13"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 40.924396842213156,
            "unit": "iter/sec",
            "range": "stddev: 0.0003259492076548427",
            "extra": "mean: 24.435302097562225 msec\nrounds: 41"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 8.43794075508215,
            "unit": "iter/sec",
            "range": "stddev: 0.0010289369752570232",
            "extra": "mean: 118.51232771428296 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 14.89717915551635,
            "unit": "iter/sec",
            "range": "stddev: 0.010838731123756077",
            "extra": "mean: 67.12680229999819 msec\nrounds: 10"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "98aa94834570a2072b33e319c4f7f5a95a801a56",
          "message": "benchmarks: refresh 0.4.0 results\n\nRegenerate the current result snapshot and append the 0.4.0 milestone.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T00:10:58+08:00",
          "tree_id": "d3de3fe25907cb4d71c48caa55adbd971381211f",
          "url": "https://github.com/fyabc/oort-lang/commit/98aa94834570a2072b33e319c4f7f5a95a801a56"
        },
        "date": 1795277509585,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 24.809362275962414,
            "unit": "iter/sec",
            "range": "stddev: 0.0002723712519951362",
            "extra": "mean: 40.307364166667504 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.142904527374301,
            "unit": "iter/sec",
            "range": "stddev: 0.0016601947917206474",
            "extra": "mean: 466.65634760000216 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 33.01516207335349,
            "unit": "iter/sec",
            "range": "stddev: 0.00020858208483743253",
            "extra": "mean: 30.28911376470568 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 30.760016411679107,
            "unit": "iter/sec",
            "range": "stddev: 0.00029909073202633187",
            "extra": "mean: 32.509735580645376 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 29.77144710140509,
            "unit": "iter/sec",
            "range": "stddev: 0.0003563344977412202",
            "extra": "mean: 33.58923053333219 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 117.0487854433872,
            "unit": "iter/sec",
            "range": "stddev: 0.00013578861419337356",
            "extra": "mean: 8.543446189654556 msec\nrounds: 116"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 35.63769713937767,
            "unit": "iter/sec",
            "range": "stddev: 0.00016904256311834492",
            "extra": "mean: 28.060174485714892 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 56.433163752852934,
            "unit": "iter/sec",
            "range": "stddev: 0.00015413832312996415",
            "extra": "mean: 17.720076874999688 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 88.63273094671155,
            "unit": "iter/sec",
            "range": "stddev: 0.00019644756809573821",
            "extra": "mean: 11.282513686746578 msec\nrounds: 83"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 114.61237849780073,
            "unit": "iter/sec",
            "range": "stddev: 0.0018142211994379449",
            "extra": "mean: 8.725061054545595 msec\nrounds: 110"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 50.928365332672705,
            "unit": "iter/sec",
            "range": "stddev: 0.00014232308114813931",
            "extra": "mean: 19.635423078432435 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 40317.157394910806,
            "unit": "iter/sec",
            "range": "stddev: 0.0000019357142082746807",
            "extra": "mean: 24.803335964509962 usec\nrounds: 19636"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 38973.13773723311,
            "unit": "iter/sec",
            "range": "stddev: 0.0000016067252100257036",
            "extra": "mean: 25.65869873609501 usec\nrounds: 15903"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 63681.94646363942,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012956717701977786",
            "extra": "mean: 15.703037603773176 usec\nrounds: 15424"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 40199.95359061731,
            "unit": "iter/sec",
            "range": "stddev: 0.000010019596401463209",
            "extra": "mean: 24.87565060854698 usec\nrounds: 11832"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 83681.9486483161,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010312551161964915",
            "extra": "mean: 11.950008528154925 usec\nrounds: 24976"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 78518.52819048482,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011780876999781544",
            "extra": "mean: 12.735847487793128 usec\nrounds: 23008"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 40470.4003074892,
            "unit": "iter/sec",
            "range": "stddev: 0.000006461266723124683",
            "extra": "mean: 24.70941706536434 usec\nrounds: 11075"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 35463.98734833523,
            "unit": "iter/sec",
            "range": "stddev: 0.000006409545094818498",
            "extra": "mean: 28.197618902177467 usec\nrounds: 10803"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 7617.09206905697,
            "unit": "iter/sec",
            "range": "stddev: 0.00002601186847651963",
            "extra": "mean: 131.28369605276472 usec\nrounds: 3040"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1795.4647423975343,
            "unit": "iter/sec",
            "range": "stddev: 0.000820845539655878",
            "extra": "mean: 556.9588621744095 usec\nrounds: 1306"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 8821.64669155648,
            "unit": "iter/sec",
            "range": "stddev: 0.0005531896321511795",
            "extra": "mean: 113.35752098949243 usec\nrounds: 11077"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 97.45610847117295,
            "unit": "iter/sec",
            "range": "stddev: 0.0029476138750005455",
            "extra": "mean: 10.261029459182593 msec\nrounds: 98"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 74.1715240920382,
            "unit": "iter/sec",
            "range": "stddev: 0.0002414098065382133",
            "extra": "mean: 13.482263068494005 msec\nrounds: 73"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 786.5043910429681,
            "unit": "iter/sec",
            "range": "stddev: 0.00005635722028095902",
            "extra": "mean: 1.271448718390395 msec\nrounds: 696"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 224.1191607072793,
            "unit": "iter/sec",
            "range": "stddev: 0.005066061442928249",
            "extra": "mean: 4.461912122302181 msec\nrounds: 278"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 103.20564571195426,
            "unit": "iter/sec",
            "range": "stddev: 0.002811505121229881",
            "extra": "mean: 9.689392407766027 msec\nrounds: 103"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 737.38339092996,
            "unit": "iter/sec",
            "range": "stddev: 0.0017756464149898275",
            "extra": "mean: 1.356146629148831 msec\nrounds: 693"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1614.667052137515,
            "unit": "iter/sec",
            "range": "stddev: 0.00003122149010014847",
            "extra": "mean: 619.3227258066538 usec\nrounds: 1426"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 18.17443590089677,
            "unit": "iter/sec",
            "range": "stddev: 0.0006817985380277844",
            "extra": "mean: 55.022340470586904 msec\nrounds: 17"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 49.27045372204523,
            "unit": "iter/sec",
            "range": "stddev: 0.0001670671202090129",
            "extra": "mean: 20.296139459997846 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 11.041604436107244,
            "unit": "iter/sec",
            "range": "stddev: 0.01074291196949059",
            "extra": "mean: 90.56654816666783 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 17.774989761278672,
            "unit": "iter/sec",
            "range": "stddev: 0.007379577907303877",
            "extra": "mean: 56.25882284210461 msec\nrounds: 19"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "27da7ca9a452af3612808de3dc214a13d4fa09f3",
          "message": "ci: add Trusted Publishing workflow for PyPI\n\n- upgrade actions/setup-node to v7\n- build, check and publish distributions via PyPI OIDC\n- support manual TestPyPI/PyPI runs and release-triggered PyPI publishes\n- document the publisher setup and release checklist\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T00:22:23+08:00",
          "tree_id": "672c4834ab16ac7766477810b4952047d4839663",
          "url": "https://github.com/fyabc/oort-lang/commit/27da7ca9a452af3612808de3dc214a13d4fa09f3"
        },
        "date": 1795278188450,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 27.543762040656503,
            "unit": "iter/sec",
            "range": "stddev: 0.0010208721669690444",
            "extra": "mean: 36.30586114285807 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.901897785806733,
            "unit": "iter/sec",
            "range": "stddev: 0.005087154967308609",
            "extra": "mean: 525.7906115999958 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 29.403876481815594,
            "unit": "iter/sec",
            "range": "stddev: 0.0009266944712197889",
            "extra": "mean: 34.009121233332465 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 25.94418641589889,
            "unit": "iter/sec",
            "range": "stddev: 0.0008168350626797013",
            "extra": "mean: 38.544280555554 msec\nrounds: 27"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 24.67566759019354,
            "unit": "iter/sec",
            "range": "stddev: 0.000522602583466318",
            "extra": "mean: 40.52575259999912 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 110.88408087240212,
            "unit": "iter/sec",
            "range": "stddev: 0.00013808882853578468",
            "extra": "mean: 9.018427100917508 msec\nrounds: 109"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 31.06952259295151,
            "unit": "iter/sec",
            "range": "stddev: 0.00045872655420543964",
            "extra": "mean: 32.18588238709731 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 50.38454300686691,
            "unit": "iter/sec",
            "range": "stddev: 0.0003221211172462367",
            "extra": "mean: 19.847356755100666 msec\nrounds: 49"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 91.27765916299954,
            "unit": "iter/sec",
            "range": "stddev: 0.0002237446420476134",
            "extra": "mean: 10.95558331764671 msec\nrounds: 85"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 107.08828140821967,
            "unit": "iter/sec",
            "range": "stddev: 0.0019301324472387564",
            "extra": "mean: 9.33808990909106 msec\nrounds: 110"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 45.804846117074234,
            "unit": "iter/sec",
            "range": "stddev: 0.0003424559897032602",
            "extra": "mean: 21.83175110869414 msec\nrounds: 46"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 37094.36966629191,
            "unit": "iter/sec",
            "range": "stddev: 0.0000027582921157300524",
            "extra": "mean: 26.958269111894676 usec\nrounds: 16822"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 36139.38602510841,
            "unit": "iter/sec",
            "range": "stddev: 0.0000026806796683451972",
            "extra": "mean: 27.670641645799797 usec\nrounds: 14388"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 54611.43541534352,
            "unit": "iter/sec",
            "range": "stddev: 0.000001991362266687737",
            "extra": "mean: 18.31118322370706 usec\nrounds: 12160"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 30072.060827172852,
            "unit": "iter/sec",
            "range": "stddev: 0.000012631400042588213",
            "extra": "mean: 33.25345761127248 usec\nrounds: 8599"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 76433.74513908672,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014757178771115532",
            "extra": "mean: 13.083226501335199 usec\nrounds: 22746"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 72902.02113018566,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015318625753748972",
            "extra": "mean: 13.717040824070404 usec\nrounds: 18445"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 33277.5218648767,
            "unit": "iter/sec",
            "range": "stddev: 0.000005932826184566715",
            "extra": "mean: 30.050314565504536 usec\nrounds: 9804"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 27536.18818849489,
            "unit": "iter/sec",
            "range": "stddev: 0.000007148207767574269",
            "extra": "mean: 36.315847101081985 usec\nrounds: 9176"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6046.832981528879,
            "unit": "iter/sec",
            "range": "stddev: 0.000028964080591618163",
            "extra": "mean: 165.37582616465127 usec\nrounds: 2790"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1631.5243759488098,
            "unit": "iter/sec",
            "range": "stddev: 0.0006801226200238552",
            "extra": "mean: 612.9237262657824 usec\nrounds: 1264"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 8927.85465773263,
            "unit": "iter/sec",
            "range": "stddev: 0.0004460833661343069",
            "extra": "mean: 112.00899189525626 usec\nrounds: 4195"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 87.48251815963027,
            "unit": "iter/sec",
            "range": "stddev: 0.002898045838041203",
            "extra": "mean: 11.43085522727283 msec\nrounds: 88"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 62.820459433191985,
            "unit": "iter/sec",
            "range": "stddev: 0.002854451116174256",
            "extra": "mean: 15.918380874999416 msec\nrounds: 64"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 697.4207067139358,
            "unit": "iter/sec",
            "range": "stddev: 0.000038476363582591804",
            "extra": "mean: 1.4338547599364218 msec\nrounds: 629"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 254.1283459467771,
            "unit": "iter/sec",
            "range": "stddev: 0.00424347041290874",
            "extra": "mean: 3.9350195125790224 msec\nrounds: 318"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 91.51761938244015,
            "unit": "iter/sec",
            "range": "stddev: 0.000155070003911277",
            "extra": "mean: 10.926857655913569 msec\nrounds: 93"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 788.1917818593656,
            "unit": "iter/sec",
            "range": "stddev: 0.0017995625750891011",
            "extra": "mean: 1.268726752822737 msec\nrounds: 797"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 1784.9081085852808,
            "unit": "iter/sec",
            "range": "stddev: 0.000018204388165856978",
            "extra": "mean: 560.2529313358325 usec\nrounds: 1602"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 16.088487016448745,
            "unit": "iter/sec",
            "range": "stddev: 0.0007247578434592831",
            "extra": "mean: 62.156248687499804 msec\nrounds: 16"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 51.56783853204742,
            "unit": "iter/sec",
            "range": "stddev: 0.00074850094626574",
            "extra": "mean: 19.391931647058247 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 10.419745395548809,
            "unit": "iter/sec",
            "range": "stddev: 0.007221485279235529",
            "extra": "mean: 95.97163481817782 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 19.245875604047292,
            "unit": "iter/sec",
            "range": "stddev: 0.006186966369552047",
            "extra": "mean: 51.95918442856952 msec\nrounds: 14"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "bb2b6738a896965bd564cc5cc3b2fbbbf22252c2",
          "message": "docs: add PyPI badge and installation instructions\n\n- link the PyPI package from the README and docs home\n- make pip install oort-lang the recommended install path\n- refresh the VM implementation status in the README\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T00:56:19+08:00",
          "tree_id": "2549bbfa83fdd175a9f7dd123f524475d2619fe6",
          "url": "https://github.com/fyabc/oort-lang/commit/bb2b6738a896965bd564cc5cc3b2fbbbf22252c2"
        },
        "date": 1795280227051,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 17.62847851087579,
            "unit": "iter/sec",
            "range": "stddev: 0.000268749229805602",
            "extra": "mean: 56.726393000000286 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.3757246511631605,
            "unit": "iter/sec",
            "range": "stddev: 0.006397364940831238",
            "extra": "mean: 726.8896426000005 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 20.081807680710785,
            "unit": "iter/sec",
            "range": "stddev: 0.0013295404997318292",
            "extra": "mean: 49.79631395238047 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 18.376105491998768,
            "unit": "iter/sec",
            "range": "stddev: 0.0007401551079741503",
            "extra": "mean: 54.41849473684263 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 17.080286117376456,
            "unit": "iter/sec",
            "range": "stddev: 0.0018748871326925746",
            "extra": "mean: 58.54702861111091 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 81.4109499379958,
            "unit": "iter/sec",
            "range": "stddev: 0.001755119582768868",
            "extra": "mean: 12.283359925926671 msec\nrounds: 81"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 21.226256548221354,
            "unit": "iter/sec",
            "range": "stddev: 0.0008338157383280567",
            "extra": "mean: 47.11146299999821 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 34.997895396091124,
            "unit": "iter/sec",
            "range": "stddev: 0.00031826275980832453",
            "extra": "mean: 28.573146718750664 msec\nrounds: 32"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 58.956891820878745,
            "unit": "iter/sec",
            "range": "stddev: 0.0002907893482092543",
            "extra": "mean: 16.961545446428442 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 80.73127853331796,
            "unit": "iter/sec",
            "range": "stddev: 0.0029476650110555032",
            "extra": "mean: 12.38677273749973 msec\nrounds: 80"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 31.108656587411275,
            "unit": "iter/sec",
            "range": "stddev: 0.00044145118791017064",
            "extra": "mean: 32.14539326666615 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29665.1671302494,
            "unit": "iter/sec",
            "range": "stddev: 0.000002684093745196206",
            "extra": "mean: 33.7095690581937 usec\nrounds: 15248"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 25875.992526126884,
            "unit": "iter/sec",
            "range": "stddev: 0.0000034899455691164673",
            "extra": "mean: 38.645860598015865 usec\nrounds: 9799"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 35984.42208362592,
            "unit": "iter/sec",
            "range": "stddev: 0.000003375445438772147",
            "extra": "mean: 27.789802978523657 usec\nrounds: 12288"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 22246.28817364019,
            "unit": "iter/sec",
            "range": "stddev: 0.000010266452547457712",
            "extra": "mean: 44.95131916815265 usec\nrounds: 8848"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 57621.82814347911,
            "unit": "iter/sec",
            "range": "stddev: 0.0000022790457163688226",
            "extra": "mean: 17.354534422441212 usec\nrounds: 19159"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 53000.8144392549,
            "unit": "iter/sec",
            "range": "stddev: 0.0000023405485595551394",
            "extra": "mean: 18.867634593542263 usec\nrounds: 14945"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 21191.96637268858,
            "unit": "iter/sec",
            "range": "stddev: 0.00002316477329008044",
            "extra": "mean: 47.18769284613262 usec\nrounds: 8429"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 17920.88832339803,
            "unit": "iter/sec",
            "range": "stddev: 0.000030628741157048466",
            "extra": "mean: 55.80080529235658 usec\nrounds: 8654"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4336.1375075360575,
            "unit": "iter/sec",
            "range": "stddev: 0.00003632885042272758",
            "extra": "mean: 230.6199926229356 usec\nrounds: 2440"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1273.0944718552314,
            "unit": "iter/sec",
            "range": "stddev: 0.0009061047631700822",
            "extra": "mean: 785.4876618407891 usec\nrounds: 967"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6431.772130673339,
            "unit": "iter/sec",
            "range": "stddev: 0.0007142162233263042",
            "extra": "mean: 155.4781450093616 usec\nrounds: 3186"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 67.26917077269383,
            "unit": "iter/sec",
            "range": "stddev: 0.0010536228992151177",
            "extra": "mean: 14.865650765624183 msec\nrounds: 64"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 44.864187535271185,
            "unit": "iter/sec",
            "range": "stddev: 0.0038573466650514603",
            "extra": "mean: 22.2894931333332 msec\nrounds: 45"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 516.2949954091646,
            "unit": "iter/sec",
            "range": "stddev: 0.00005812324213699438",
            "extra": "mean: 1.9368771901565662 msec\nrounds: 447"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 169.85863553838524,
            "unit": "iter/sec",
            "range": "stddev: 0.00630773982412371",
            "extra": "mean: 5.887248515981494 msec\nrounds: 219"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 70.52069891405503,
            "unit": "iter/sec",
            "range": "stddev: 0.002800769770897157",
            "extra": "mean: 14.18023382352917 msec\nrounds: 68"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 557.8463104902544,
            "unit": "iter/sec",
            "range": "stddev: 0.0019262119298890338",
            "extra": "mean: 1.7926084320987365 msec\nrounds: 567"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 982.7514232686189,
            "unit": "iter/sec",
            "range": "stddev: 0.00003343502597198763",
            "extra": "mean: 1.0175513118810986 msec\nrounds: 1010"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 11.318466212418254,
            "unit": "iter/sec",
            "range": "stddev: 0.001092542698664793",
            "extra": "mean: 88.35119363636323 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 37.334475657668534,
            "unit": "iter/sec",
            "range": "stddev: 0.00023610661090830453",
            "extra": "mean: 26.78489472222169 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 8.034019678730678,
            "unit": "iter/sec",
            "range": "stddev: 0.010654826685138322",
            "extra": "mean: 124.47069337499971 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 13.502268580955212,
            "unit": "iter/sec",
            "range": "stddev: 0.008567638695211354",
            "extra": "mean: 74.06162853333313 msec\nrounds: 15"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "6e7009f8f35165ba0c1035f2cea2a2f61e13b749",
          "message": "feat(core): infer function return types (OP 0005 first slice)\n\nTop-level def and do-lambdas in oort-core may now omit the return\nannotation; the checker infers it by joining the collected return\nexpression types with the fall-through body type. Lambdas also accept a\nreturn type pushed down from an expected function type via the existing\ndefault_return hook (val f: (Int) -> Int = do(x: Int) { x }).\n\nDesign decisions (user-confirmed):\n- Self-recursive functions still require an explicit return annotation:\n  inference cannot see through the recursive call (the placeholder\n  Unknown collapses through arithmetic/join), matching Kotlin/Scala,\n  which both mandate result types on recursive functions. Detected via\n  _mark_recursive_call hitting an active inference frame.\n- Scope is top-level def + lambda; class methods keep requiring\n  annotations (two-pass checking + inter-method recursion makes\n  inference substantially harder) and __init__ stays Unit.\n\nImplementation reuses the existing infer mode (expected=Unknown),\njoin_types, Never/saw_never and Unknown cascade suppression. A\n_ReturnInfer frame stack parallel to function-body nesting collects\nreturn types; the frozen FunctionType is rebuilt and backfilled into\nNameInfo.type and node.metadata so inferred types export across modules.\n\nDocs: new design/14-core-typechecking.md documents the as-implemented\nbidirectional checking / local inference algorithm with a cross-language\nreturn-inference comparison (registered in mkdocs + design index);\nspec 11, implementation 09, OP 0005, OP 0017, roadmap, conformance 06 and\nexamples.md updated. mathlib.ort drops return annotations on add/square\nto demonstrate inferred cross-module exports. 1044 tests pass.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T04:40:21+08:00",
          "tree_id": "b902ee8dc4fbb6d4b66cfd9fb92940945c8a69a2",
          "url": "https://github.com/fyabc/oort-lang/commit/6e7009f8f35165ba0c1035f2cea2a2f61e13b749"
        },
        "date": 1795293834205,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 18.493452014198372,
            "unit": "iter/sec",
            "range": "stddev: 0.00037212147367563176",
            "extra": "mean: 54.073193000000686 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.544962033243997,
            "unit": "iter/sec",
            "range": "stddev: 0.013748149215566855",
            "extra": "mean: 647.2650967999997 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.31984904905902,
            "unit": "iter/sec",
            "range": "stddev: 0.0002647227735062999",
            "extra": "mean: 39.49470623076893 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.64305197656832,
            "unit": "iter/sec",
            "range": "stddev: 0.005731748349570202",
            "extra": "mean: 46.204204521739456 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 21.2187880296445,
            "unit": "iter/sec",
            "range": "stddev: 0.0002715058199410804",
            "extra": "mean: 47.12804513636277 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 97.65282468607847,
            "unit": "iter/sec",
            "range": "stddev: 0.0017083898959445625",
            "extra": "mean: 10.240359182795471 msec\nrounds: 93"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 25.044172460591003,
            "unit": "iter/sec",
            "range": "stddev: 0.00033670353572185755",
            "extra": "mean: 39.92944871999981 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 38.87196984696415,
            "unit": "iter/sec",
            "range": "stddev: 0.00030117670841378055",
            "extra": "mean: 25.725477868420878 msec\nrounds: 38"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 64.13316391870163,
            "unit": "iter/sec",
            "range": "stddev: 0.0006587883221013108",
            "extra": "mean: 15.592556781818056 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 98.001830971301,
            "unit": "iter/sec",
            "range": "stddev: 0.0019341055263834238",
            "extra": "mean: 10.203890989473875 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 43.12430328452647,
            "unit": "iter/sec",
            "range": "stddev: 0.000306460789242628",
            "extra": "mean: 23.188780428571288 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 30457.429510777103,
            "unit": "iter/sec",
            "range": "stddev: 0.000003008117163636978",
            "extra": "mean: 32.83271162611272 usec\nrounds: 15577"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 30951.070480061026,
            "unit": "iter/sec",
            "range": "stddev: 0.0000028606992213263546",
            "extra": "mean: 32.309060219555555 usec\nrounds: 16307"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 41974.86901096894,
            "unit": "iter/sec",
            "range": "stddev: 0.0000024179432489189625",
            "extra": "mean: 23.823778931595438 usec\nrounds: 15312"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27448.61747881181,
            "unit": "iter/sec",
            "range": "stddev: 0.00000950726870176439",
            "extra": "mean: 36.43170738096088 usec\nrounds: 12600"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 74802.90667399274,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014471699070144452",
            "extra": "mean: 13.36846446834234 usec\nrounds: 26596"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 70003.59729827347,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014514311371311742",
            "extra": "mean: 14.284980180935122 usec\nrounds: 22655"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27478.025719572215,
            "unit": "iter/sec",
            "range": "stddev: 0.000008706945906032422",
            "extra": "mean: 36.39271650028749 usec\nrounds: 11418"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23065.12234399255,
            "unit": "iter/sec",
            "range": "stddev: 0.000010766470588099787",
            "extra": "mean: 43.35550382460712 usec\nrounds: 11766"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3980.5083553328514,
            "unit": "iter/sec",
            "range": "stddev: 0.00004065791013602784",
            "extra": "mean: 251.2241931762959 usec\nrounds: 2081"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1327.289724417077,
            "unit": "iter/sec",
            "range": "stddev: 0.0008015335339547992",
            "extra": "mean: 753.4150092506616 usec\nrounds: 1081"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1195.5332768897385,
            "unit": "iter/sec",
            "range": "stddev: 0.0001895255423462224",
            "extra": "mean: 836.4468135939875 usec\nrounds: 971"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7145.136715851396,
            "unit": "iter/sec",
            "range": "stddev: 0.0004285590586010774",
            "extra": "mean: 139.9553346238306 usec\nrounds: 9040"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 82719.72065320029,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015035259518296138",
            "extra": "mean: 12.089015679736965 usec\nrounds: 28253"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 10324.100801412353,
            "unit": "iter/sec",
            "range": "stddev: 0.000007447831689378453",
            "extra": "mean: 96.86073579049118 usec\nrounds: 4504"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 84741.8944472336,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012875772574621149",
            "extra": "mean: 11.800538641753779 usec\nrounds: 30731"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 13277.668871579772,
            "unit": "iter/sec",
            "range": "stddev: 0.000005460600907176547",
            "extra": "mean: 75.31442527087366 usec\nrounds: 6276"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 80.2785323373752,
            "unit": "iter/sec",
            "range": "stddev: 0.0027038338193300458",
            "extra": "mean: 12.45663032051261 msec\nrounds: 78"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 56.400535791304634,
            "unit": "iter/sec",
            "range": "stddev: 0.000521602470461171",
            "extra": "mean: 17.730328018518076 msec\nrounds: 54"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 615.6223091976302,
            "unit": "iter/sec",
            "range": "stddev: 0.00005089502484831235",
            "extra": "mean: 1.6243725821166999 msec\nrounds: 548"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 207.38962525810732,
            "unit": "iter/sec",
            "range": "stddev: 0.004078168047423536",
            "extra": "mean: 4.821841973799063 msec\nrounds: 229"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 86.808542753592,
            "unit": "iter/sec",
            "range": "stddev: 0.0022120567895605116",
            "extra": "mean: 11.51960358139547 msec\nrounds: 86"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 627.6186921268887,
            "unit": "iter/sec",
            "range": "stddev: 0.001207817559110618",
            "extra": "mean: 1.5933241194763925 msec\nrounds: 611"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 43653.673659182066,
            "unit": "iter/sec",
            "range": "stddev: 0.0000023087175054324924",
            "extra": "mean: 22.90757950424319 usec\nrounds: 19848"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.43187218787213,
            "unit": "iter/sec",
            "range": "stddev: 0.0019066739169810406",
            "extra": "mean: 80.43840741666781 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 42.252578935450025,
            "unit": "iter/sec",
            "range": "stddev: 0.0001681288599803848",
            "extra": "mean: 23.667194410256396 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.618341413764508,
            "unit": "iter/sec",
            "range": "stddev: 0.007263859414348033",
            "extra": "mean: 103.96802909999963 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 18.401965009862053,
            "unit": "iter/sec",
            "range": "stddev: 0.0052772173053590695",
            "extra": "mean: 54.34202268421205 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.880017799344367,
            "unit": "iter/sec",
            "range": "stddev: 0.0011616999053701564",
            "extra": "mean: 112.61238688889028 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.056531670509143,
            "unit": "iter/sec",
            "range": "stddev: 0.0007136431630392462",
            "extra": "mean: 90.44427581818258 msec\nrounds: 11"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "9b7008033d1929651d93d6fc38971c9911c1fff3",
          "message": "docs: fix MD038 trailing space in code span (OP 0020)\n\nThe Quality and security CI job failed markdownlint on a code span with\na trailing space (`x = `); drop the space. No content change.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T04:59:27+08:00",
          "tree_id": "ad1f412a855c6ad6b5432c8428c61ad6bf2797a6",
          "url": "https://github.com/fyabc/oort-lang/commit/9b7008033d1929651d93d6fc38971c9911c1fff3"
        },
        "date": 1795294928860,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 16.602331470056885,
            "unit": "iter/sec",
            "range": "stddev: 0.001955729899308753",
            "extra": "mean: 60.23250420000039 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.5725096346462353,
            "unit": "iter/sec",
            "range": "stddev: 0.00848894855184353",
            "extra": "mean: 635.9261513999996 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.37170478653867,
            "unit": "iter/sec",
            "range": "stddev: 0.0008637630546839122",
            "extra": "mean: 39.413985319999654 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.93264659120848,
            "unit": "iter/sec",
            "range": "stddev: 0.0015995244474296462",
            "extra": "mean: 45.594132739130615 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 21.061026958239328,
            "unit": "iter/sec",
            "range": "stddev: 0.0014572929307759567",
            "extra": "mean: 47.4810654761917 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 99.09687162196803,
            "unit": "iter/sec",
            "range": "stddev: 0.0017912973390455736",
            "extra": "mean: 10.09113591208784 msec\nrounds: 91"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.63640765798477,
            "unit": "iter/sec",
            "range": "stddev: 0.0005777600248496628",
            "extra": "mean: 40.59033337499981 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 38.120036469251566,
            "unit": "iter/sec",
            "range": "stddev: 0.0006858983764408162",
            "extra": "mean: 26.232923486487774 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 64.53798391340938,
            "unit": "iter/sec",
            "range": "stddev: 0.00025761159335111595",
            "extra": "mean: 15.494751142857208 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 98.35292564920677,
            "unit": "iter/sec",
            "range": "stddev: 0.002277848623799209",
            "extra": "mean: 10.16746571999981 msec\nrounds: 100"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 43.1062696710888,
            "unit": "iter/sec",
            "range": "stddev: 0.00038425134733179533",
            "extra": "mean: 23.1984815116279 msec\nrounds: 43"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 30915.83913245031,
            "unit": "iter/sec",
            "range": "stddev: 0.0000034904824153965484",
            "extra": "mean: 32.345879266474974 usec\nrounds: 15323"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 30873.91190125097,
            "unit": "iter/sec",
            "range": "stddev: 0.0000032676995040547416",
            "extra": "mean: 32.38980545123216 usec\nrounds: 13575"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 42812.62482663281,
            "unit": "iter/sec",
            "range": "stddev: 0.000003077180918627751",
            "extra": "mean: 23.357596130801152 usec\nrounds: 13336"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27942.159595678964,
            "unit": "iter/sec",
            "range": "stddev: 0.000010752885785576979",
            "extra": "mean: 35.78821445693274 usec\nrounds: 8342"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 74880.05988658164,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015226055049630706",
            "extra": "mean: 13.354690174055245 usec\nrounds: 22461"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 71057.6885885743,
            "unit": "iter/sec",
            "range": "stddev: 0.000001813448396331157",
            "extra": "mean: 14.07307245511494 usec\nrounds: 21779"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27609.45593422254,
            "unit": "iter/sec",
            "range": "stddev: 0.0000071315904954511284",
            "extra": "mean: 36.21947503719106 usec\nrounds: 9414"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23705.395064458826,
            "unit": "iter/sec",
            "range": "stddev: 0.000008662916404940882",
            "extra": "mean: 42.1844899560137 usec\nrounds: 9558"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4175.781435999378,
            "unit": "iter/sec",
            "range": "stddev: 0.00003436391643117852",
            "extra": "mean: 239.47613526393124 usec\nrounds: 2521"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1347.1513881508142,
            "unit": "iter/sec",
            "range": "stddev: 0.0008239289676550602",
            "extra": "mean: 742.3070701598457 usec\nrounds: 1126"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1190.5735496771335,
            "unit": "iter/sec",
            "range": "stddev: 0.00018402003256920863",
            "extra": "mean: 839.9313089654861 usec\nrounds: 725"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7001.645903748789,
            "unit": "iter/sec",
            "range": "stddev: 0.0005580211888795088",
            "extra": "mean: 142.8235608808187 usec\nrounds: 7720"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 84041.54892757525,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014718388774622455",
            "extra": "mean: 11.898876362473676 usec\nrounds: 21652"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 10251.091817828179,
            "unit": "iter/sec",
            "range": "stddev: 0.000005476471595128505",
            "extra": "mean: 97.55058463732134 usec\nrounds: 4218"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 84734.34390830353,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012226389675818138",
            "extra": "mean: 11.801590168470108 usec\nrounds: 25225"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 13248.909138238121,
            "unit": "iter/sec",
            "range": "stddev: 0.000004345696752398904",
            "extra": "mean: 75.47791214854561 usec\nrounds: 7433"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 77.81737646892599,
            "unit": "iter/sec",
            "range": "stddev: 0.0043930745359642255",
            "extra": "mean: 12.850600282050369 msec\nrounds: 78"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 56.45115089773694,
            "unit": "iter/sec",
            "range": "stddev: 0.00037530535916459594",
            "extra": "mean: 17.714430690908888 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 621.3463960126797,
            "unit": "iter/sec",
            "range": "stddev: 0.0000468373339490055",
            "extra": "mean: 1.6094082244899561 msec\nrounds: 539"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 174.70176388214435,
            "unit": "iter/sec",
            "range": "stddev: 0.00719963856046",
            "extra": "mean: 5.724040660943816 msec\nrounds: 233"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 89.77507355496445,
            "unit": "iter/sec",
            "range": "stddev: 0.00008308323762260897",
            "extra": "mean: 11.138949380952093 msec\nrounds: 84"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 597.7649793602925,
            "unit": "iter/sec",
            "range": "stddev: 0.0019746316118686522",
            "extra": "mean: 1.6728982702703084 msec\nrounds: 592"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 41506.34043130797,
            "unit": "iter/sec",
            "range": "stddev: 0.000005517951190727167",
            "extra": "mean: 24.09270462316418 usec\nrounds: 16958"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.627302957121914,
            "unit": "iter/sec",
            "range": "stddev: 0.0005402398432435287",
            "extra": "mean: 79.19347491666784 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 44.01858489132727,
            "unit": "iter/sec",
            "range": "stddev: 0.00020907869490369288",
            "extra": "mean: 22.717677146341526 msec\nrounds: 41"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.600678063423963,
            "unit": "iter/sec",
            "range": "stddev: 0.011165042706157422",
            "extra": "mean: 104.15930972727173 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 18.821566796208593,
            "unit": "iter/sec",
            "range": "stddev: 0.007788277095507597",
            "extra": "mean: 53.13053959999969 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.3594248630985,
            "unit": "iter/sec",
            "range": "stddev: 0.010202826803726162",
            "extra": "mean: 119.62545466666717 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.632280669189518,
            "unit": "iter/sec",
            "range": "stddev: 0.0006230906832380923",
            "extra": "mean: 85.96766433333276 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "19f62aaff6843f29978156eef6671ea6ad7f9b51",
          "message": "feat(core): infer class method return types in dependency order (OP 0005)\n\nSecond slice of return-type inference: class methods may now omit the\nreturn annotation. Because method forward/mutual calls are legal (all\nsignatures are installed before bodies are checked), naive source-order\ninference would let a method see the Unknown placeholder of a method it\ncalls and silently collapse. Instead methods are inferred in dependency\n(topological) order:\n\n- _method_dependencies scans a method body for same-class method\n  references (this.m(), calls on other instances, method-as-value);\n  matching by attribute name is a conservative, sound approximation.\n- _infer_and_check_methods runs Kahn's algorithm callees-first,\n  backfilling class_type.methods (mutable tuple on the shared ClassType)\n  and the method metadata after each inference, so later methods see\n  concrete return types.\n- Methods on a recursive call cycle (including self-recursion) cannot be\n  ordered and require an explicit annotation, matching the def-slice\n  recursion rule and Kotlin/Scala.\n- Annotated methods and __init__ are checked last so their call sites see\n  inferred types. __init__, the constructor type, definite assignment and\n  slot initializers are unaffected.\n\nReuses the existing infer mode / _ReturnInfer / join_types machinery.\nFlips the method-annotation rejection test, adds forward/backward call,\nself/mutual recursion, annotated-calls-inferred and cross-module class\nexport tests, an astm metadata test, and drops annotations from the\ntest_vm Point differential. Docs synced (design 14, spec 11, impl 09,\nOP 0005/0017, roadmap, conformance 06, CHANGELOG); markdownlint guidance\nadded to AGENTS.md. 1053 tests pass.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T05:15:17+08:00",
          "tree_id": "64819bc80233f5f202311849976893c468e9e1cd",
          "url": "https://github.com/fyabc/oort-lang/commit/19f62aaff6843f29978156eef6671ea6ad7f9b51"
        },
        "date": 1795295843155,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 32.11664103338102,
            "unit": "iter/sec",
            "range": "stddev: 0.00024639060737659816",
            "extra": "mean: 31.136506428571767 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 3.2974406131209246,
            "unit": "iter/sec",
            "range": "stddev: 0.015608006843153761",
            "extra": "mean: 303.26550720000114 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 59.10718905502833,
            "unit": "iter/sec",
            "range": "stddev: 0.00019191336500487934",
            "extra": "mean: 16.918415779661046 msec\nrounds: 59"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 53.90331647811131,
            "unit": "iter/sec",
            "range": "stddev: 0.00027973391079247025",
            "extra": "mean: 18.551734203702907 msec\nrounds: 54"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 51.91897369208544,
            "unit": "iter/sec",
            "range": "stddev: 0.00016405457785231104",
            "extra": "mean: 19.260781346154396 msec\nrounds: 52"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 206.11295022388413,
            "unit": "iter/sec",
            "range": "stddev: 0.0000814617078049367",
            "extra": "mean: 4.8517087301587765 msec\nrounds: 189"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 60.89788004857746,
            "unit": "iter/sec",
            "range": "stddev: 0.00006032301465854783",
            "extra": "mean: 16.420932866666504 msec\nrounds: 60"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 91.31286942230784,
            "unit": "iter/sec",
            "range": "stddev: 0.00006885562503632523",
            "extra": "mean: 10.951358842696699 msec\nrounds: 89"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 116.1743749230391,
            "unit": "iter/sec",
            "range": "stddev: 0.00016516223635940078",
            "extra": "mean: 8.607750208791398 msec\nrounds: 91"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 205.75436915520464,
            "unit": "iter/sec",
            "range": "stddev: 0.0011336637582925778",
            "extra": "mean: 4.860164107842978 msec\nrounds: 204"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 102.69921848884812,
            "unit": "iter/sec",
            "range": "stddev: 0.0007137047576310711",
            "extra": "mean: 9.737172441176735 msec\nrounds: 102"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 59899.319255930764,
            "unit": "iter/sec",
            "range": "stddev: 0.00000255343139683685",
            "extra": "mean: 16.69468054765894 usec\nrounds: 26367"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 69163.4158297039,
            "unit": "iter/sec",
            "range": "stddev: 8.704875370632609e-7",
            "extra": "mean: 14.458510876071072 usec\nrounds: 26756"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 107339.75551317605,
            "unit": "iter/sec",
            "range": "stddev: 8.041640978054191e-7",
            "extra": "mean: 9.316212760306215 usec\nrounds: 18730"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 69300.2971121095,
            "unit": "iter/sec",
            "range": "stddev: 0.000005973460721110595",
            "extra": "mean: 14.429952564016649 usec\nrounds: 18467"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 153214.74767613588,
            "unit": "iter/sec",
            "range": "stddev: 6.844780974716187e-7",
            "extra": "mean: 6.526786847659026 usec\nrounds: 38822"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 141840.13784980608,
            "unit": "iter/sec",
            "range": "stddev: 0.000001599620190560704",
            "extra": "mean: 7.050190553670329 usec\nrounds: 37496"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 66985.79691640758,
            "unit": "iter/sec",
            "range": "stddev: 0.0000049058893754114336",
            "extra": "mean: 14.928537780149318 usec\nrounds: 16821"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 60201.70593975605,
            "unit": "iter/sec",
            "range": "stddev: 0.000005261054571497598",
            "extra": "mean: 16.610824965669604 usec\nrounds: 16751"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 8652.62599294474,
            "unit": "iter/sec",
            "range": "stddev: 0.000020417986951928293",
            "extra": "mean: 115.57185076708382 usec\nrounds: 5019"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2723.710008540654,
            "unit": "iter/sec",
            "range": "stddev: 0.00008937843550208232",
            "extra": "mean: 367.14628094192506 usec\nrounds: 1826"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 2230.416890501283,
            "unit": "iter/sec",
            "range": "stddev: 0.0006410276668389125",
            "extra": "mean: 448.3466764705371 usec\nrounds: 1530"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 13350.07034770079,
            "unit": "iter/sec",
            "range": "stddev: 0.0002998510043724761",
            "extra": "mean: 74.90597232487427 usec\nrounds: 15429"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 166091.88264428757,
            "unit": "iter/sec",
            "range": "stddev: 7.718886292974775e-7",
            "extra": "mean: 6.020763833122781 usec\nrounds: 31880"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 22959.498950821995,
            "unit": "iter/sec",
            "range": "stddev: 0.0000020013548490562705",
            "extra": "mean: 43.55495745538463 usec\nrounds: 7451"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 172809.159494363,
            "unit": "iter/sec",
            "range": "stddev: 6.434542928656496e-7",
            "extra": "mean: 5.786730303682888 usec\nrounds: 25855"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 27925.776187521755,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017944674826812742",
            "extra": "mean: 35.8092105760998 usec\nrounds: 12689"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 157.84237032668662,
            "unit": "iter/sec",
            "range": "stddev: 0.0025420830340011436",
            "extra": "mean: 6.3354345093164675 msec\nrounds: 161"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 117.46527987332595,
            "unit": "iter/sec",
            "range": "stddev: 0.0018021124346479561",
            "extra": "mean: 8.513153853448403 msec\nrounds: 116"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1264.0559308254112,
            "unit": "iter/sec",
            "range": "stddev: 0.00002500533671423918",
            "extra": "mean: 791.1042348790797 usec\nrounds: 992"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 372.6600260175434,
            "unit": "iter/sec",
            "range": "stddev: 0.0032565001942691644",
            "extra": "mean: 2.683410964912357 msec\nrounds: 456"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 172.69966372720728,
            "unit": "iter/sec",
            "range": "stddev: 0.001338354898635732",
            "extra": "mean: 5.790399230768502 msec\nrounds: 169"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1263.322726289507,
            "unit": "iter/sec",
            "range": "stddev: 0.000939605672221799",
            "extra": "mean: 791.5633742591573 usec\nrounds: 1181"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 95659.38786765015,
            "unit": "iter/sec",
            "range": "stddev: 8.967986846455479e-7",
            "extra": "mean: 10.453757046653417 usec\nrounds: 28808"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 26.595923313266603,
            "unit": "iter/sec",
            "range": "stddev: 0.0006714271637752267",
            "extra": "mean: 37.59974745833242 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 77.60073961287354,
            "unit": "iter/sec",
            "range": "stddev: 0.0003372793455846043",
            "extra": "mean: 12.886475115942135 msec\nrounds: 69"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 19.49320670100672,
            "unit": "iter/sec",
            "range": "stddev: 0.006729735150878881",
            "extra": "mean: 51.299922857143635 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 32.78906102662885,
            "unit": "iter/sec",
            "range": "stddev: 0.00421185305441403",
            "extra": "mean: 30.49797611428622 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 20.182856856112398,
            "unit": "iter/sec",
            "range": "stddev: 0.004227109717787323",
            "extra": "mean: 49.54699957142831 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 19.568185350239546,
            "unit": "iter/sec",
            "range": "stddev: 0.00482934464419931",
            "extra": "mean: 51.10335895238025 msec\nrounds: 21"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "3dabb5588dc8caf5b8328db9fb215d59ebc87626",
          "message": "docs(spec): add formal HIR/bytecode/VM spec (spec 12), wrap up backend\n\nElevate the type-erased backend's behavior from design 13 + opcodes.py +\ndifferential tests into a normative spec, docs/spec/12-hir-bytecode-vm.md.\nThis closes the 'formal spec pending' item design 13 reserved until the\ndefault backend and optimization direction stabilized (both now true:\ndefault is VM, Python micro-optimization frozen). Generic ADT does not\naffect this spec: ADT lowering uses only constructor names + arities, and\ntype parameters are erased before HIR.\n\nThe spec covers the execution targets, HIR instruction set, scopes /\nregisters / frame-capture closures and the cell protocol, the scratch\nwindow calling convention, 32-bit ABC/ABx/AsBx/Ax encoding with the opcode\ntable and constant-pool descriptors, VM semantics, structural validation,\nthe three-tier explicit rejections (with the VM-vs-interpreter timing\ndifference), and differential consistency anchored by tests/unit/backend.\nImplementation details (caches, hot-path inlining) are deliberately left\nout; typed IR/VM is scoped out to design 02.\n\nAlso corrects the stale '-t eval is still the default' statements in\ndesign 13/02 and spec index/11 (default is now VM), registers spec 12 in\nmkdocs nav + spec index, and cross-links design 00-INDEX/02/13. mkdocs\nstrict and markdownlint pass; backend tests unchanged (153 pass).\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T05:55:53+08:00",
          "tree_id": "13eabee988f5aaf883a3ef4cb626f367cc5da7ca",
          "url": "https://github.com/fyabc/oort-lang/commit/3dabb5588dc8caf5b8328db9fb215d59ebc87626"
        },
        "date": 1795298226165,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 28.974860814698122,
            "unit": "iter/sec",
            "range": "stddev: 0.0020633681776790363",
            "extra": "mean: 34.51267657143425 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 3.1691878173745214,
            "unit": "iter/sec",
            "range": "stddev: 0.016329450806004422",
            "extra": "mean: 315.5382570000029 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 57.023026104647734,
            "unit": "iter/sec",
            "range": "stddev: 0.0003510128288340155",
            "extra": "mean: 17.536775375000552 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 52.10314409973795,
            "unit": "iter/sec",
            "range": "stddev: 0.00029123819336627057",
            "extra": "mean: 19.192699735850095 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 48.963411927225536,
            "unit": "iter/sec",
            "range": "stddev: 0.001462168996653288",
            "extra": "mean: 20.42341333333353 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 196.58471673313096,
            "unit": "iter/sec",
            "range": "stddev: 0.00010115971219958487",
            "extra": "mean: 5.086865431952815 msec\nrounds: 169"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 54.732937535331125,
            "unit": "iter/sec",
            "range": "stddev: 0.002375607884222409",
            "extra": "mean: 18.2705340701745 msec\nrounds: 57"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 86.45103128300102,
            "unit": "iter/sec",
            "range": "stddev: 0.00012383617969844124",
            "extra": "mean: 11.5672419999995 msec\nrounds: 84"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 104.51748854211358,
            "unit": "iter/sec",
            "range": "stddev: 0.002357011303833463",
            "extra": "mean: 9.567776780218619 msec\nrounds: 91"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 196.71379813457213,
            "unit": "iter/sec",
            "range": "stddev: 0.0019974644524194465",
            "extra": "mean: 5.0835274875629155 msec\nrounds: 201"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 97.86416719513386,
            "unit": "iter/sec",
            "range": "stddev: 0.0013552829836732867",
            "extra": "mean: 10.218244620690172 msec\nrounds: 87"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 61662.195771553656,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011961482045985868",
            "extra": "mean: 16.21739199338285 usec\nrounds: 20508"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 64649.91939060462,
            "unit": "iter/sec",
            "range": "stddev: 0.000001237810609338154",
            "extra": "mean: 15.467923385304745 usec\nrounds: 18965"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 106843.13541504553,
            "unit": "iter/sec",
            "range": "stddev: 8.370546692573282e-7",
            "extra": "mean: 9.359515668604958 usec\nrounds: 14009"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 70250.52877966533,
            "unit": "iter/sec",
            "range": "stddev: 0.000005991291151940377",
            "extra": "mean: 14.234768298134993 usec\nrounds: 11053"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 155782.40971895502,
            "unit": "iter/sec",
            "range": "stddev: 6.406724978010309e-7",
            "extra": "mean: 6.419209985287086 usec\nrounds: 29664"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 148382.99827269043,
            "unit": "iter/sec",
            "range": "stddev: 8.257543898054378e-7",
            "extra": "mean: 6.739316576972335 usec\nrounds: 24130"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 63822.791408462734,
            "unit": "iter/sec",
            "range": "stddev: 0.000012570655030112572",
            "extra": "mean: 15.668383941405022 usec\nrounds: 11757"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 57699.37659680694,
            "unit": "iter/sec",
            "range": "stddev: 0.000005772068331089213",
            "extra": "mean: 17.33120978044223 usec\nrounds: 11431"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 8633.692860041489,
            "unit": "iter/sec",
            "range": "stddev: 0.000020182755915458813",
            "extra": "mean: 115.82529239929374 usec\nrounds: 3355"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2651.7056142384554,
            "unit": "iter/sec",
            "range": "stddev: 0.00010031497024902919",
            "extra": "mean: 377.1157682928504 usec\nrounds: 1312"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 2039.9237588684123,
            "unit": "iter/sec",
            "range": "stddev: 0.0010433250902093822",
            "extra": "mean: 490.21439926496106 usec\nrounds: 1633"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 11918.730861383969,
            "unit": "iter/sec",
            "range": "stddev: 0.0007545483718187563",
            "extra": "mean: 83.90155056189286 usec\nrounds: 14151"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 167237.33215794273,
            "unit": "iter/sec",
            "range": "stddev: 5.65605375053199e-7",
            "extra": "mean: 5.97952614465039 usec\nrounds: 21840"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 21453.716891884407,
            "unit": "iter/sec",
            "range": "stddev: 0.000017103805745942808",
            "extra": "mean: 46.61196961997218 usec\nrounds: 5135"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 171769.5158310982,
            "unit": "iter/sec",
            "range": "stddev: 6.271750016682379e-7",
            "extra": "mean: 5.821754780885015 usec\nrounds: 25414"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 27631.067151690095,
            "unit": "iter/sec",
            "range": "stddev: 0.000003882351624855588",
            "extra": "mean: 36.19114652757209 usec\nrounds: 8524"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 153.64387530218315,
            "unit": "iter/sec",
            "range": "stddev: 0.004465941848816493",
            "extra": "mean: 6.508557520000219 msec\nrounds: 150"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 115.46306716294106,
            "unit": "iter/sec",
            "range": "stddev: 0.0006077659935086473",
            "extra": "mean: 8.660778070175493 msec\nrounds: 114"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1195.7038729502258,
            "unit": "iter/sec",
            "range": "stddev: 0.001147106501509552",
            "extra": "mean: 836.3274742371162 usec\nrounds: 1048"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 225.80152882995026,
            "unit": "iter/sec",
            "range": "stddev: 0.009145359000078583",
            "extra": "mean: 4.428667977501135 msec\nrounds: 400"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 167.8171798422294,
            "unit": "iter/sec",
            "range": "stddev: 0.0031690072205869334",
            "extra": "mean: 5.958865480519538 msec\nrounds: 154"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1082.669624164597,
            "unit": "iter/sec",
            "range": "stddev: 0.00271228731719158",
            "extra": "mean: 923.6427971012984 usec\nrounds: 1035"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 86374.28325416803,
            "unit": "iter/sec",
            "range": "stddev: 0.000009500166165089913",
            "extra": "mean: 11.577520094231804 usec\nrounds: 23763"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 25.206611498243262,
            "unit": "iter/sec",
            "range": "stddev: 0.0029026234510235163",
            "extra": "mean: 39.67213126086756 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 73.22419888713613,
            "unit": "iter/sec",
            "range": "stddev: 0.0010022207722142323",
            "extra": "mean: 13.656687477610328 msec\nrounds: 67"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 18.590261752573777,
            "unit": "iter/sec",
            "range": "stddev: 0.011106374859444101",
            "extra": "mean: 53.79160408333424 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 30.071620898456555,
            "unit": "iter/sec",
            "range": "stddev: 0.012675437691096083",
            "extra": "mean: 33.25394408823921 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 18.770575859457725,
            "unit": "iter/sec",
            "range": "stddev: 0.010186329725006727",
            "extra": "mean: 53.27487059999498 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 19.201800817297677,
            "unit": "iter/sec",
            "range": "stddev: 0.00921708280118072",
            "extra": "mean: 52.078448761907985 msec\nrounds: 21"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "8056c816fa8fbcf9f1f76d0683df4b95ef3169e0",
          "message": "docs(design 14): explain why join does not merge to Object\n\nAdd a subsection to the type-lattice section answering a natural question:\nwhy if c { 1 } else { \"s\" } errors instead of inferring Object. The static\nmodel has no top type and no subtyping, so LUB reduces to equality; an\nObject value would be unusable (no downcast/type-test) and only defer the\nerror; it aligns with the explicit-over-implicit stance; and the idiomatic\nstatic expression of 'Int or String' is a sum type/ADT, not Object. Notes\nthe cross-language pattern (Rust/Haskell error, TypeScript infers a union\nbecause it has union types).\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T06:24:38+08:00",
          "tree_id": "03460a3ee686e4691525acffba72e3f115fffb1a",
          "url": "https://github.com/fyabc/oort-lang/commit/8056c816fa8fbcf9f1f76d0683df4b95ef3169e0"
        },
        "date": 1795299931510,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 18.463258396434785,
            "unit": "iter/sec",
            "range": "stddev: 0.00029703675585101696",
            "extra": "mean: 54.16162079999367 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.573158522615868,
            "unit": "iter/sec",
            "range": "stddev: 0.004843895380737963",
            "extra": "mean: 635.6638480000015 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.978946012674793,
            "unit": "iter/sec",
            "range": "stddev: 0.0004715516125900732",
            "extra": "mean: 38.49270865385043 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.93986273893812,
            "unit": "iter/sec",
            "range": "stddev: 0.0007720631880658863",
            "extra": "mean: 45.579136565208955 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 21.02779618116153,
            "unit": "iter/sec",
            "range": "stddev: 0.00039619776175955034",
            "extra": "mean: 47.556101047616394 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 95.71568091452744,
            "unit": "iter/sec",
            "range": "stddev: 0.0017176957471202847",
            "extra": "mean: 10.447608902171254 msec\nrounds: 92"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.649357295017907,
            "unit": "iter/sec",
            "range": "stddev: 0.0005615457669782521",
            "extra": "mean: 40.56900908333697 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 38.62487607626178,
            "unit": "iter/sec",
            "range": "stddev: 0.0002711994384244326",
            "extra": "mean: 25.89005070270203 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 64.16462640264805,
            "unit": "iter/sec",
            "range": "stddev: 0.0004562393381767628",
            "extra": "mean: 15.584911127273864 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 98.22784085205937,
            "unit": "iter/sec",
            "range": "stddev: 0.0018422374146176252",
            "extra": "mean: 10.180413122447604 msec\nrounds: 98"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 43.68398323433496,
            "unit": "iter/sec",
            "range": "stddev: 0.0002416313479415593",
            "extra": "mean: 22.891685372088844 msec\nrounds: 43"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 31450.227213369682,
            "unit": "iter/sec",
            "range": "stddev: 0.00000250305410309623",
            "extra": "mean: 31.79627266968977 usec\nrounds: 15847"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 31582.03279142587,
            "unit": "iter/sec",
            "range": "stddev: 0.0000026802305050024418",
            "extra": "mean: 31.6635729753117 usec\nrounds: 14779"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 42549.87167680979,
            "unit": "iter/sec",
            "range": "stddev: 0.0000026710706308972397",
            "extra": "mean: 23.50183350952413 usec\nrounds: 13238"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27665.52067629452,
            "unit": "iter/sec",
            "range": "stddev: 0.000009603486688462785",
            "extra": "mean: 36.14607553209219 usec\nrounds: 11558"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 73772.16230073215,
            "unit": "iter/sec",
            "range": "stddev: 0.000001548892501470869",
            "extra": "mean: 13.555248603443408 usec\nrounds: 24706"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 70505.20471850873,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017034601710540726",
            "extra": "mean: 14.183350066033979 usec\nrounds: 21256"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 28080.595462509078,
            "unit": "iter/sec",
            "range": "stddev: 0.000008693405478551219",
            "extra": "mean: 35.61178043161936 usec\nrounds: 9965"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23880.100541811662,
            "unit": "iter/sec",
            "range": "stddev: 0.000008688228441954381",
            "extra": "mean: 41.87587059146172 usec\nrounds: 9157"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4098.745943344723,
            "unit": "iter/sec",
            "range": "stddev: 0.000037313271933303776",
            "extra": "mean: 243.97706367327672 usec\nrounds: 2450"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1322.5007036650316,
            "unit": "iter/sec",
            "range": "stddev: 0.0007646613575243208",
            "extra": "mean: 756.1432649742349 usec\nrounds: 985"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1172.2086751586444,
            "unit": "iter/sec",
            "range": "stddev: 0.000188193835085077",
            "extra": "mean: 853.0904276618343 usec\nrounds: 1099"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6896.379262093882,
            "unit": "iter/sec",
            "range": "stddev: 0.0005782739550238571",
            "extra": "mean: 145.00362610515413 usec\nrounds: 9048"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 84149.17395075355,
            "unit": "iter/sec",
            "range": "stddev: 0.000001531647793937084",
            "extra": "mean: 11.883657949931012 usec\nrounds: 23289"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 10310.132916644356,
            "unit": "iter/sec",
            "range": "stddev: 0.000006746400933093292",
            "extra": "mean: 96.99196005374783 usec\nrounds: 4456"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 84770.71392705364,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013438249690027878",
            "extra": "mean: 11.796526815387134 usec\nrounds: 26123"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 12967.180878543142,
            "unit": "iter/sec",
            "range": "stddev: 0.000008688069980178701",
            "extra": "mean: 77.11776440588602 usec\nrounds: 7254"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 79.06540242032895,
            "unit": "iter/sec",
            "range": "stddev: 0.002921592040071049",
            "extra": "mean: 12.647757038961005 msec\nrounds: 77"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 54.909641024180885,
            "unit": "iter/sec",
            "range": "stddev: 0.0002788643731912123",
            "extra": "mean: 18.21173807272978 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 617.4575200310893,
            "unit": "iter/sec",
            "range": "stddev: 0.00006349574274117172",
            "extra": "mean: 1.6195446124773887 msec\nrounds: 529"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 180.5768498885735,
            "unit": "iter/sec",
            "range": "stddev: 0.00601603122336199",
            "extra": "mean: 5.537808421273594 msec\nrounds: 235"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 87.64575152073444,
            "unit": "iter/sec",
            "range": "stddev: 0.0027957566421718282",
            "extra": "mean: 11.409566152940442 msec\nrounds: 85"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 584.1593603929657,
            "unit": "iter/sec",
            "range": "stddev: 0.001973934541040136",
            "extra": "mean: 1.7118616387954428 msec\nrounds: 598"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 43364.37182682336,
            "unit": "iter/sec",
            "range": "stddev: 0.000002496181557691882",
            "extra": "mean: 23.060405532761404 usec\nrounds: 18869"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.555695889869332,
            "unit": "iter/sec",
            "range": "stddev: 0.0012226125107956105",
            "extra": "mean: 79.64512750001045 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 42.44118607352269,
            "unit": "iter/sec",
            "range": "stddev: 0.00039080639670380544",
            "extra": "mean: 23.562018230773692 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.758101056203826,
            "unit": "iter/sec",
            "range": "stddev: 0.008144810252556622",
            "extra": "mean: 102.47895510000262 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 18.14253332973812,
            "unit": "iter/sec",
            "range": "stddev: 0.007556815397996106",
            "extra": "mean: 55.11909400000174 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.408930946167937,
            "unit": "iter/sec",
            "range": "stddev: 0.008598750947426927",
            "extra": "mean: 118.92118111110348 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.061684877325453,
            "unit": "iter/sec",
            "range": "stddev: 0.0013475077589779323",
            "extra": "mean: 90.4021413636387 msec\nrounds: 11"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "8b5475aa6917bfd9035bec2404d7909b1a2d2a3c",
          "message": "chore(rust): commit Cargo.lock for the oort-vm spike binary\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T07:10:50+08:00",
          "tree_id": "42527345d4f058f7823491dcb7a09cb33ccc74d5",
          "url": "https://github.com/fyabc/oort-lang/commit/8b5475aa6917bfd9035bec2404d7909b1a2d2a3c"
        },
        "date": 1795302698945,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 24.623366525877852,
            "unit": "iter/sec",
            "range": "stddev: 0.0016405225223135457",
            "extra": "mean: 40.611830999999654 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.3494323628096323,
            "unit": "iter/sec",
            "range": "stddev: 0.002024012111199825",
            "extra": "mean: 425.63472599999557 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 40.316152463032466,
            "unit": "iter/sec",
            "range": "stddev: 0.00016820898768622167",
            "extra": "mean: 24.803954219513905 msec\nrounds: 41"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 36.87810591145543,
            "unit": "iter/sec",
            "range": "stddev: 0.00037320663197553837",
            "extra": "mean: 27.116360108108765 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 35.24042461058525,
            "unit": "iter/sec",
            "range": "stddev: 0.00011221745965470713",
            "extra": "mean: 28.376502583332314 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 137.90904047422163,
            "unit": "iter/sec",
            "range": "stddev: 0.00012528216485122536",
            "extra": "mean: 7.25115624444449 msec\nrounds: 135"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 40.903982482369095,
            "unit": "iter/sec",
            "range": "stddev: 0.0007297279235494427",
            "extra": "mean: 24.447497268292434 msec\nrounds: 41"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 60.81536631152281,
            "unit": "iter/sec",
            "range": "stddev: 0.0008132329941852076",
            "extra": "mean: 16.44321263934454 msec\nrounds: 61"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 95.17125635144235,
            "unit": "iter/sec",
            "range": "stddev: 0.00013879003009183158",
            "extra": "mean: 10.507374162502003 msec\nrounds: 80"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 136.04564752712315,
            "unit": "iter/sec",
            "range": "stddev: 0.001461525997807509",
            "extra": "mean: 7.350474037036958 msec\nrounds: 135"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 70.4031841099248,
            "unit": "iter/sec",
            "range": "stddev: 0.00007831277821183986",
            "extra": "mean: 14.203903028570965 msec\nrounds: 70"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 42095.649692164705,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015437249022502847",
            "extra": "mean: 23.755423833882073 usec\nrounds: 19359"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 45543.30717545356,
            "unit": "iter/sec",
            "range": "stddev: 0.000001631405329558579",
            "extra": "mean: 21.957123055371113 usec\nrounds: 18577"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 72868.58872988627,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012044139360813433",
            "extra": "mean: 13.723334257328094 usec\nrounds: 16233"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 51189.18311031637,
            "unit": "iter/sec",
            "range": "stddev: 0.000008150013318905596",
            "extra": "mean: 19.53537718789003 usec\nrounds: 13826"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 99023.26167865327,
            "unit": "iter/sec",
            "range": "stddev: 9.016982143175567e-7",
            "extra": "mean: 10.098637260052733 usec\nrounds: 17139"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 93283.37493418684,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010176456866381605",
            "extra": "mean: 10.72002380601601 usec\nrounds: 27052"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 47622.58957587772,
            "unit": "iter/sec",
            "range": "stddev: 0.000005489410440345926",
            "extra": "mean: 20.998438113212774 usec\nrounds: 12232"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 42578.45550976066,
            "unit": "iter/sec",
            "range": "stddev: 0.000006375958817729176",
            "extra": "mean: 23.486056223217414 usec\nrounds: 11650"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6577.519980825646,
            "unit": "iter/sec",
            "range": "stddev: 0.00041716097177863735",
            "extra": "mean: 152.03298551963877 usec\nrounds: 2348"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1912.8007036767183,
            "unit": "iter/sec",
            "range": "stddev: 0.0001307528748900584",
            "extra": "mean: 522.7936177971052 usec\nrounds: 1371"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1560.7250822468698,
            "unit": "iter/sec",
            "range": "stddev: 0.000829295680962681",
            "extra": "mean: 640.7278330917628 usec\nrounds: 1378"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9301.636091865663,
            "unit": "iter/sec",
            "range": "stddev: 0.0004457681235736377",
            "extra": "mean: 107.50796850400394 usec\nrounds: 11557"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 109699.99091579353,
            "unit": "iter/sec",
            "range": "stddev: 7.878781806237105e-7",
            "extra": "mean: 9.115771037461679 usec\nrounds: 22353"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 15039.485954964015,
            "unit": "iter/sec",
            "range": "stddev: 0.0000031342423383649637",
            "extra": "mean: 66.49163428820081 usec\nrounds: 4818"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 114145.92630843465,
            "unit": "iter/sec",
            "range": "stddev: 9.87429729214496e-7",
            "extra": "mean: 8.760715623769979 usec\nrounds: 26799"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 18211.799979268533,
            "unit": "iter/sec",
            "range": "stddev: 0.0000022801696082793045",
            "extra": "mean: 54.90945437234944 usec\nrounds: 8931"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 109.43616681662094,
            "unit": "iter/sec",
            "range": "stddev: 0.002292659539694713",
            "extra": "mean: 9.1377469541278 msec\nrounds: 109"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 78.30254668823764,
            "unit": "iter/sec",
            "range": "stddev: 0.0022686858656883724",
            "extra": "mean: 12.770976708861205 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 863.6320812746369,
            "unit": "iter/sec",
            "range": "stddev: 0.000056879923232444076",
            "extra": "mean: 1.1579004783195377 msec\nrounds: 738"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 237.3781698433509,
            "unit": "iter/sec",
            "range": "stddev: 0.004999316558633001",
            "extra": "mean: 4.21268729411771 msec\nrounds: 306"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 120.70572647882197,
            "unit": "iter/sec",
            "range": "stddev: 0.00008515513659021662",
            "extra": "mean: 8.28461108823575 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 751.5203610590056,
            "unit": "iter/sec",
            "range": "stddev: 0.0015865834376850231",
            "extra": "mean: 1.330635937249723 msec\nrounds: 749"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 65189.84771166437,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011375843880884104",
            "extra": "mean: 15.339811874128229 usec\nrounds: 18275"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 19.787135840822554,
            "unit": "iter/sec",
            "range": "stddev: 0.00047454789258665587",
            "extra": "mean: 50.537885222221725 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 49.87221359432764,
            "unit": "iter/sec",
            "range": "stddev: 0.0007934440330806796",
            "extra": "mean: 20.051245531915548 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 12.970165500025184,
            "unit": "iter/sec",
            "range": "stddev: 0.009127042621049178",
            "extra": "mean: 77.10001849999973 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 20.91082498677768,
            "unit": "iter/sec",
            "range": "stddev: 0.006647932205019652",
            "extra": "mean: 47.822120869564905 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 13.782343145254393,
            "unit": "iter/sec",
            "range": "stddev: 0.00030910955029559605",
            "extra": "mean: 72.55660300000041 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 12.882437273575224,
            "unit": "iter/sec",
            "range": "stddev: 0.0007307231823585459",
            "extra": "mean: 77.6250626153814 msec\nrounds: 13"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "a69ea231f1fc877c441a9cc91a71ff07dcc9d848",
          "message": "benchmarks: add the Rust VM spike to the cross-language reference (RESULTS)\n\nRegister oort-rust as a reference runtime so RESULTS.md's cross-language\ntable includes the Rust spike alongside the Python backends and host\nlanguages. oort_rust.py wraps the Rust VM for the runner: it compiles .ort\nto .obc (mtime-cached, frontend imported only when compiling so cached runs\nstay fast) and executes rust/target/release/oort-vm, forwarding output.\n\nRESULTS now shows Oort Rust VM (spike): fib 5.37ms / loop 1.10ms /\nmethods 1.91ms exec, ~60-117x faster than the Python VM and in the CPython\nballpark. The spike is kept separate from the official Oort-vs-CPython\nsummary (which still uses only oort/oort-vm). Documented caveat: oort-rust\nstartup includes the Python wrapper overhead, not a pure native startup;\nexec_ms is the fair comparison. reference README + report.py maintenance\nrules updated to require the full runtime set including oort-rust.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T07:33:47+08:00",
          "tree_id": "f817aef64c5d4856d709e63b4a7f14a9be6eaa0e",
          "url": "https://github.com/fyabc/oort-lang/commit/a69ea231f1fc877c441a9cc91a71ff07dcc9d848"
        },
        "date": 1795304077431,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 25.43762627263897,
            "unit": "iter/sec",
            "range": "stddev: 0.0002376559065376438",
            "extra": "mean: 39.31184416667103 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.3439619996430414,
            "unit": "iter/sec",
            "range": "stddev: 0.0017183837192939221",
            "extra": "mean: 426.628076800003 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 39.64594285880308,
            "unit": "iter/sec",
            "range": "stddev: 0.0003787088842462194",
            "extra": "mean: 25.223261899999372 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 36.82720703919063,
            "unit": "iter/sec",
            "range": "stddev: 0.00021308017400783588",
            "extra": "mean: 27.15383762162099 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 35.08870994310684,
            "unit": "iter/sec",
            "range": "stddev: 0.0001949920544290284",
            "extra": "mean: 28.49919537142885 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 136.9463233265827,
            "unit": "iter/sec",
            "range": "stddev: 0.00009937007378259755",
            "extra": "mean: 7.302131051851975 msec\nrounds: 135"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 40.568291261903155,
            "unit": "iter/sec",
            "range": "stddev: 0.0005118731412843004",
            "extra": "mean: 24.649793444445105 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 60.5692452553286,
            "unit": "iter/sec",
            "range": "stddev: 0.0005315549980511779",
            "extra": "mean: 16.510029071429194 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 93.10850066173239,
            "unit": "iter/sec",
            "range": "stddev: 0.0002918598134750771",
            "extra": "mean: 10.74015791139251 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 134.91624519038743,
            "unit": "iter/sec",
            "range": "stddev: 0.00153565453195574",
            "extra": "mean: 7.412005860293898 msec\nrounds: 136"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 69.63862547175992,
            "unit": "iter/sec",
            "range": "stddev: 0.00013003901133874486",
            "extra": "mean: 14.35984689855091 msec\nrounds: 69"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 42551.13935384128,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015626902352182227",
            "extra": "mean: 23.501133346496996 usec\nrounds: 20263"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 46907.748811714446,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014124168570147548",
            "extra": "mean: 21.318439390770042 usec\nrounds: 19568"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 71957.11378265006,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015351483229177912",
            "extra": "mean: 13.897166623727408 usec\nrounds: 15556"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 50637.58056909689,
            "unit": "iter/sec",
            "range": "stddev: 0.000008451466527337936",
            "extra": "mean: 19.748178897201896 usec\nrounds: 14472"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 101326.93405122626,
            "unit": "iter/sec",
            "range": "stddev: 9.807905192602236e-7",
            "extra": "mean: 9.869044290775104 usec\nrounds: 30232"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 93375.97250272935,
            "unit": "iter/sec",
            "range": "stddev: 0.0000036358956851450105",
            "extra": "mean: 10.709393146837325 usec\nrounds: 26995"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 47646.333571908035,
            "unit": "iter/sec",
            "range": "stddev: 0.0000054045922889573385",
            "extra": "mean: 20.987973785869503 usec\nrounds: 12169"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 42024.983614371544,
            "unit": "iter/sec",
            "range": "stddev: 0.000007093370402934679",
            "extra": "mean: 23.795369182678844 usec\nrounds: 11539"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6892.025865608874,
            "unit": "iter/sec",
            "range": "stddev: 0.00003080193619273776",
            "extra": "mean: 145.095218662772 usec\nrounds: 2154"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1850.6900874183273,
            "unit": "iter/sec",
            "range": "stddev: 0.000641560487124633",
            "extra": "mean: 540.3389831708552 usec\nrounds: 1129"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1548.6754790090745,
            "unit": "iter/sec",
            "range": "stddev: 0.0008684351019110486",
            "extra": "mean: 645.713071301325 usec\nrounds: 1122"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9260.013777049498,
            "unit": "iter/sec",
            "range": "stddev: 0.0004384456656203376",
            "extra": "mean: 107.99120002158661 usec\nrounds: 9284"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 108082.93300277126,
            "unit": "iter/sec",
            "range": "stddev: 7.916760405044218e-7",
            "extra": "mean: 9.252154546679076 usec\nrounds: 21741"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 14839.475023857645,
            "unit": "iter/sec",
            "range": "stddev: 0.000009595808844900971",
            "extra": "mean: 67.38782863897039 usec\nrounds: 5077"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 115765.48237999874,
            "unit": "iter/sec",
            "range": "stddev: 8.997424373804794e-7",
            "extra": "mean: 8.638153441260778 usec\nrounds: 27737"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 18448.12313541686,
            "unit": "iter/sec",
            "range": "stddev: 0.000002317929885991794",
            "extra": "mean: 54.20605622911263 usec\nrounds: 9817"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 109.44078567833633,
            "unit": "iter/sec",
            "range": "stddev: 0.0025581396211167293",
            "extra": "mean: 9.137361302751948 msec\nrounds: 109"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 79.15762372644956,
            "unit": "iter/sec",
            "range": "stddev: 0.0024334900019760417",
            "extra": "mean: 12.633021974683938 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 860.3447425642394,
            "unit": "iter/sec",
            "range": "stddev: 0.0000911959693584675",
            "extra": "mean: 1.1623247641631669 msec\nrounds: 759"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 237.47473508146314,
            "unit": "iter/sec",
            "range": "stddev: 0.005083900870576657",
            "extra": "mean: 4.210974273355693 msec\nrounds: 289"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 121.2414880923667,
            "unit": "iter/sec",
            "range": "stddev: 0.00006577978537692933",
            "extra": "mean: 8.248001700854738 msec\nrounds: 117"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 781.0239550170903,
            "unit": "iter/sec",
            "range": "stddev: 0.001625724862222488",
            "extra": "mean: 1.2803704592877923 msec\nrounds: 786"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 65212.414547302455,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012129457381947176",
            "extra": "mean: 15.334503513508773 usec\nrounds: 25473"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 19.38992433993499,
            "unit": "iter/sec",
            "range": "stddev: 0.0003099603862038144",
            "extra": "mean: 51.573176999996114 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 59.824780549024126,
            "unit": "iter/sec",
            "range": "stddev: 0.00012691650270953004",
            "extra": "mean: 16.715481290909846 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 12.955892596479643,
            "unit": "iter/sec",
            "range": "stddev: 0.008684966116038974",
            "extra": "mean: 77.18495599999946 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 23.76388359461697,
            "unit": "iter/sec",
            "range": "stddev: 0.01008868196046695",
            "extra": "mean: 42.08066396296107 msec\nrounds: 27"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 13.392997414859831,
            "unit": "iter/sec",
            "range": "stddev: 0.006981445335102191",
            "extra": "mean: 74.66588464285654 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 15.485048820496978,
            "unit": "iter/sec",
            "range": "stddev: 0.006978800469943791",
            "extra": "mean: 64.57842087500154 msec\nrounds: 16"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "6ded4733db7fcebc5ce602591fee38052d693e37",
          "message": "docs(benchmarks): record 0.5.0 results\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T20:55:13+08:00",
          "tree_id": "9dd24458c1f1cc99d66e46077800facd35d4b19b",
          "url": "https://github.com/fyabc/oort-lang/commit/6ded4733db7fcebc5ce602591fee38052d693e37"
        },
        "date": 1795352551337,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 24.227663281609686,
            "unit": "iter/sec",
            "range": "stddev: 0.000740634029732961",
            "extra": "mean: 41.27513200000029 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.776356736600251,
            "unit": "iter/sec",
            "range": "stddev: 0.002211157390926532",
            "extra": "mean: 360.18426119999845 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 48.42616474046948,
            "unit": "iter/sec",
            "range": "stddev: 0.00013287543282155146",
            "extra": "mean: 20.649993765959035 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 44.515127344247546,
            "unit": "iter/sec",
            "range": "stddev: 0.0002024343264291498",
            "extra": "mean: 22.464273599999586 msec\nrounds: 45"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 42.19168683271349,
            "unit": "iter/sec",
            "range": "stddev: 0.00033398221419187005",
            "extra": "mean: 23.701351499998477 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 167.58696388640647,
            "unit": "iter/sec",
            "range": "stddev: 0.00009985516349119119",
            "extra": "mean: 5.967051236024648 msec\nrounds: 161"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 48.97946703905179,
            "unit": "iter/sec",
            "range": "stddev: 0.0002331490700723815",
            "extra": "mean: 20.41671868750002 msec\nrounds: 48"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 73.12249449199973,
            "unit": "iter/sec",
            "range": "stddev: 0.000179465747619376",
            "extra": "mean: 13.675682250000499 msec\nrounds: 72"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 92.79039307161203,
            "unit": "iter/sec",
            "range": "stddev: 0.00024763863892708084",
            "extra": "mean: 10.77697773333322 msec\nrounds: 75"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 160.13065428993355,
            "unit": "iter/sec",
            "range": "stddev: 0.00325324352180393",
            "extra": "mean: 6.244900481012173 msec\nrounds: 158"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 83.15029404355757,
            "unit": "iter/sec",
            "range": "stddev: 0.00015073854429653613",
            "extra": "mean: 12.026415679013217 msec\nrounds: 81"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 49390.62859242804,
            "unit": "iter/sec",
            "range": "stddev: 0.0000019788842122061307",
            "extra": "mean: 20.24675588261915 usec\nrounds: 12367"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 56294.81385171839,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014206686928953663",
            "extra": "mean: 17.76362566246367 usec\nrounds: 14340"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 87955.22165613767,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013493757765076895",
            "extra": "mean: 11.36942163490322 usec\nrounds: 10668"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 58384.62704252582,
            "unit": "iter/sec",
            "range": "stddev: 0.000008335778212278754",
            "extra": "mean: 17.1277963165137 usec\nrounds: 9176"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 125864.85619875992,
            "unit": "iter/sec",
            "range": "stddev: 9.066801827594987e-7",
            "extra": "mean: 7.945029535654071 usec\nrounds: 23023"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 119939.32127206396,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010295585093568133",
            "extra": "mean: 8.337549265696222 usec\nrounds: 20156"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 56009.59219959819,
            "unit": "iter/sec",
            "range": "stddev: 0.000005800609784906964",
            "extra": "mean: 17.85408464386523 usec\nrounds: 9983"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 49274.22641573859,
            "unit": "iter/sec",
            "range": "stddev: 0.0000061164256035441",
            "extra": "mean: 20.294585480911614 usec\nrounds: 8265"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6909.4414062132455,
            "unit": "iter/sec",
            "range": "stddev: 0.00002667568147166519",
            "extra": "mean: 144.72949999992184 usec\nrounds: 2778"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2143.007474101946,
            "unit": "iter/sec",
            "range": "stddev: 0.00012575730650256795",
            "extra": "mean: 466.63393015885885 usec\nrounds: 1260"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1654.357927077238,
            "unit": "iter/sec",
            "range": "stddev: 0.0018315015450583996",
            "extra": "mean: 604.464114828346 usec\nrounds: 1106"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9773.45574306101,
            "unit": "iter/sec",
            "range": "stddev: 0.000985849726093627",
            "extra": "mean: 102.31795449731108 usec\nrounds: 13208"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 136046.96939114816,
            "unit": "iter/sec",
            "range": "stddev: 7.627423639671653e-7",
            "extra": "mean: 7.350402618120095 usec\nrounds: 18181"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 18485.555366231813,
            "unit": "iter/sec",
            "range": "stddev: 0.0000030134529814471208",
            "extra": "mean: 54.09629195272833 usec\nrounds: 3641"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 140133.10213696535,
            "unit": "iter/sec",
            "range": "stddev: 9.150880722506022e-7",
            "extra": "mean: 7.136072667702777 usec\nrounds: 19541"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 22881.005372751613,
            "unit": "iter/sec",
            "range": "stddev: 0.0000023650624233565744",
            "extra": "mean: 43.70437328732389 usec\nrounds: 8101"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 125.65856752377994,
            "unit": "iter/sec",
            "range": "stddev: 0.005518393046135793",
            "extra": "mean: 7.958072574802808 msec\nrounds: 127"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 92.19831971955531,
            "unit": "iter/sec",
            "range": "stddev: 0.005260480515159333",
            "extra": "mean: 10.846184648936713 msec\nrounds: 94"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1038.061085147534,
            "unit": "iter/sec",
            "range": "stddev: 0.00003217482413755995",
            "extra": "mean: 963.3344456389824 usec\nrounds: 837"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 237.31568284198045,
            "unit": "iter/sec",
            "range": "stddev: 0.008605430951358505",
            "extra": "mean: 4.213796526316647 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 138.75418385932815,
            "unit": "iter/sec",
            "range": "stddev: 0.00366895680759349",
            "extra": "mean: 7.206989888058587 msec\nrounds: 134"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 840.6187931896943,
            "unit": "iter/sec",
            "range": "stddev: 0.003719596317110631",
            "extra": "mean: 1.1895998615561996 msec\nrounds: 874"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 78230.9686376922,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012068400956554806",
            "extra": "mean: 12.782661616159427 usec\nrounds: 19998"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 20.52794111167233,
            "unit": "iter/sec",
            "range": "stddev: 0.0004809952374766362",
            "extra": "mean: 48.714091421053084 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 64.32120956235231,
            "unit": "iter/sec",
            "range": "stddev: 0.00041401867017781054",
            "extra": "mean: 15.546971314813513 msec\nrounds: 54"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 14.765796924226416,
            "unit": "iter/sec",
            "range": "stddev: 0.017505118567654986",
            "extra": "mean: 67.72407917647088 msec\nrounds: 17"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 26.018375252028065,
            "unit": "iter/sec",
            "range": "stddev: 0.017618164446061093",
            "extra": "mean: 38.43437533333495 msec\nrounds: 30"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 15.617699844973732,
            "unit": "iter/sec",
            "range": "stddev: 0.0125585047401868",
            "extra": "mean: 64.02991541176478 msec\nrounds: 17"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 19.026006591331356,
            "unit": "iter/sec",
            "range": "stddev: 0.0016385265394623272",
            "extra": "mean: 52.55963700000087 msec\nrounds: 18"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "879acb37fd51cad97915d4016e38314585196d25",
          "message": "docs: fix backend drift and publish performance roadmap\n\n- implementation/index.md: replace the stale \"only tree-walking\n  interpreter\" claim with the two-path model (VM default, eval fallback),\n  link spec 12 / design 13, and state the type-erasure boundary.\n- roadmap.md: add the staged performance roadmap (Rust VM v2, typed IR,\n  native compilation) with per-stage gates; point stage 3 backends at it.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T21:30:29+08:00",
          "tree_id": "4a97014eb54e0fbb0f34e08035b75af161932bb3",
          "url": "https://github.com/fyabc/oort-lang/commit/879acb37fd51cad97915d4016e38314585196d25"
        },
        "date": 1795354557851,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 24.549975222528897,
            "unit": "iter/sec",
            "range": "stddev: 0.0001487594491296599",
            "extra": "mean: 40.73323866666575 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.3392735190429734,
            "unit": "iter/sec",
            "range": "stddev: 0.001419216001427723",
            "extra": "mean: 427.48314460000074 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 39.756300556645165,
            "unit": "iter/sec",
            "range": "stddev: 0.00010600881226955593",
            "extra": "mean: 25.15324580000069 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 36.36218548563492,
            "unit": "iter/sec",
            "range": "stddev: 0.00014739132509097457",
            "extra": "mean: 27.501097270268737 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 34.29414682728568,
            "unit": "iter/sec",
            "range": "stddev: 0.0026846162158492607",
            "extra": "mean: 29.159494914285588 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 137.6869593680391,
            "unit": "iter/sec",
            "range": "stddev: 0.0001933243931948754",
            "extra": "mean: 7.262851940298764 msec\nrounds: 134"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 40.33848616718045,
            "unit": "iter/sec",
            "range": "stddev: 0.0003285108810823509",
            "extra": "mean: 24.790221325003614 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 60.43360008167138,
            "unit": "iter/sec",
            "range": "stddev: 0.0002412973310359835",
            "extra": "mean: 16.547086366666502 msec\nrounds: 60"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 93.16807416208523,
            "unit": "iter/sec",
            "range": "stddev: 0.000315854139047894",
            "extra": "mean: 10.733290443036228 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 134.96721531077154,
            "unit": "iter/sec",
            "range": "stddev: 0.0015699217397904788",
            "extra": "mean: 7.409206729926445 msec\nrounds: 137"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 69.02453511611826,
            "unit": "iter/sec",
            "range": "stddev: 0.00010728362215900983",
            "extra": "mean: 14.48760210145168 msec\nrounds: 69"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 41473.5175618131,
            "unit": "iter/sec",
            "range": "stddev: 0.0000016722985989514777",
            "extra": "mean: 24.111772012334775 usec\nrounds: 18944"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 46276.75086343313,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015382881966410651",
            "extra": "mean: 21.60912296870388 usec\nrounds: 16492"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 71127.11031198544,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014368214929497846",
            "extra": "mean: 14.059336807213054 usec\nrounds: 11802"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 49592.47202210788,
            "unit": "iter/sec",
            "range": "stddev: 0.000007332272918834574",
            "extra": "mean: 20.16435074166516 usec\nrounds: 13212"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 102992.7538819583,
            "unit": "iter/sec",
            "range": "stddev: 9.908588218226786e-7",
            "extra": "mean: 9.709420928254007 usec\nrounds: 28784"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 95770.8584796155,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011819338891051696",
            "extra": "mean: 10.441589601213051 usec\nrounds: 26099"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 47294.72157882968,
            "unit": "iter/sec",
            "range": "stddev: 0.000007619678453444326",
            "extra": "mean: 21.144008604284192 usec\nrounds: 11506"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 39268.09001688409,
            "unit": "iter/sec",
            "range": "stddev: 0.00020748164455951912",
            "extra": "mean: 25.46596994073382 usec\nrounds: 11311"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6827.188384303866,
            "unit": "iter/sec",
            "range": "stddev: 0.000030389469201737687",
            "extra": "mean: 146.47318100948593 usec\nrounds: 3149"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1901.7181350568546,
            "unit": "iter/sec",
            "range": "stddev: 0.00012936107329897012",
            "extra": "mean: 525.8402817776692 usec\nrounds: 1125"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1551.2750560473398,
            "unit": "iter/sec",
            "range": "stddev: 0.0007737462169968957",
            "extra": "mean: 644.6310060241717 usec\nrounds: 1328"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9194.666033291409,
            "unit": "iter/sec",
            "range": "stddev: 0.00047018506538330394",
            "extra": "mean: 108.7587081879069 usec\nrounds: 11737"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 110055.77946371399,
            "unit": "iter/sec",
            "range": "stddev: 7.825318355368802e-7",
            "extra": "mean: 9.086301554292346 usec\nrounds: 24125"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 14951.74723735089,
            "unit": "iter/sec",
            "range": "stddev: 0.000003874564879955501",
            "extra": "mean: 66.88181549122933 usec\nrounds: 3886"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 115837.41194142333,
            "unit": "iter/sec",
            "range": "stddev: 7.837061326785057e-7",
            "extra": "mean: 8.632789555982828 usec\nrounds: 25584"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 18201.056265659423,
            "unit": "iter/sec",
            "range": "stddev: 0.000002428258357178026",
            "extra": "mean: 54.941866307327196 usec\nrounds: 7233"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 108.81116245064666,
            "unit": "iter/sec",
            "range": "stddev: 0.002647137883459564",
            "extra": "mean: 9.190233588889088 msec\nrounds: 90"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 80.45948525817079,
            "unit": "iter/sec",
            "range": "stddev: 0.00023209672235760428",
            "extra": "mean: 12.42861543037834 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 846.0713535843778,
            "unit": "iter/sec",
            "range": "stddev: 0.0009172068281146267",
            "extra": "mean: 1.1819334099464591 msec\nrounds: 744"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 236.64121506052862,
            "unit": "iter/sec",
            "range": "stddev: 0.005027294535598874",
            "extra": "mean: 4.225806564356161 msec\nrounds: 303"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 118.85614045084989,
            "unit": "iter/sec",
            "range": "stddev: 0.0022274081277426903",
            "extra": "mean: 8.413532495727692 msec\nrounds: 117"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 750.6349214872232,
            "unit": "iter/sec",
            "range": "stddev: 0.001842784263197898",
            "extra": "mean: 1.3322055387707157 msec\nrounds: 748"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 66002.42563345168,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012744898831319354",
            "extra": "mean: 15.150958323161609 usec\nrounds: 24546"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 18.7712313772297,
            "unit": "iter/sec",
            "range": "stddev: 0.0008042583954619868",
            "extra": "mean: 53.273010166666126 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 53.37564640256658,
            "unit": "iter/sec",
            "range": "stddev: 0.0005594773475237118",
            "extra": "mean: 18.735136104167438 msec\nrounds: 48"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 13.342742166091547,
            "unit": "iter/sec",
            "range": "stddev: 0.007209245205910829",
            "extra": "mean: 74.94711263636202 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 23.244765705536672,
            "unit": "iter/sec",
            "range": "stddev: 0.008539307133305599",
            "extra": "mean: 43.02043792000063 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 13.496383072969024,
            "unit": "iter/sec",
            "range": "stddev: 0.007673822141648171",
            "extra": "mean: 74.09392535714484 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 14.706731248538855,
            "unit": "iter/sec",
            "range": "stddev: 0.006391131468261089",
            "extra": "mean: 67.99607493333042 msec\nrounds: 15"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "3239df3bd474d2e06deb4e6c85baed9cc30ac5fc",
          "message": "docs(benchmarks): update snapshot commit hash after history rewrite\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T21:41:01+08:00",
          "tree_id": "b0bfa955907ce25c5c8c3befa16e763dfe056c6c",
          "url": "https://github.com/fyabc/oort-lang/commit/3239df3bd474d2e06deb4e6c85baed9cc30ac5fc"
        },
        "date": 1795354915915,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 18.45613881999049,
            "unit": "iter/sec",
            "range": "stddev: 0.0002133580362137221",
            "extra": "mean: 54.18251399999576 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.5522464512519132,
            "unit": "iter/sec",
            "range": "stddev: 0.004168140326628679",
            "extra": "mean: 644.2275961999997 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.10751527637898,
            "unit": "iter/sec",
            "range": "stddev: 0.0013186792626522295",
            "extra": "mean: 39.82871219999993 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.80695192999443,
            "unit": "iter/sec",
            "range": "stddev: 0.00034944933381137773",
            "extra": "mean: 45.856936045451974 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 20.754322000091573,
            "unit": "iter/sec",
            "range": "stddev: 0.0008830000547015656",
            "extra": "mean: 48.18273514285785 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 98.96636977090381,
            "unit": "iter/sec",
            "range": "stddev: 0.00022242817610724092",
            "extra": "mean: 10.104442572915318 msec\nrounds: 96"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.290129369513426,
            "unit": "iter/sec",
            "range": "stddev: 0.000464243230930658",
            "extra": "mean: 41.16898616666494 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 38.22446822044555,
            "unit": "iter/sec",
            "range": "stddev: 0.00026353051245818607",
            "extra": "mean: 26.161253421051356 msec\nrounds: 38"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 65.36160622923248,
            "unit": "iter/sec",
            "range": "stddev: 0.000266678034180786",
            "extra": "mean: 15.299501614034046 msec\nrounds: 57"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 94.84339261013801,
            "unit": "iter/sec",
            "range": "stddev: 0.0022322222024695865",
            "extra": "mean: 10.543697061856344 msec\nrounds: 97"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 42.310097124700405,
            "unit": "iter/sec",
            "range": "stddev: 0.0004779302624047363",
            "extra": "mean: 23.635020195125133 msec\nrounds: 41"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 30386.112327381757,
            "unit": "iter/sec",
            "range": "stddev: 0.000004110882865067532",
            "extra": "mean: 32.90977105678875 usec\nrounds: 15672"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 31104.09536195818,
            "unit": "iter/sec",
            "range": "stddev: 0.00000289129951305559",
            "extra": "mean: 32.15010719209177 usec\nrounds: 13779"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 42358.90128017223,
            "unit": "iter/sec",
            "range": "stddev: 0.0000023468769234633336",
            "extra": "mean: 23.607788912789623 usec\nrounds: 12952"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27234.801248635937,
            "unit": "iter/sec",
            "range": "stddev: 0.000012417132758335942",
            "extra": "mean: 36.71772710476767 usec\nrounds: 8648"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 73169.95174327758,
            "unit": "iter/sec",
            "range": "stddev: 0.000001470775888201733",
            "extra": "mean: 13.666812348169604 usec\nrounds: 23469"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 67626.29623242935,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015725131338665931",
            "extra": "mean: 14.787147244661057 usec\nrounds: 22629"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27462.057212312022,
            "unit": "iter/sec",
            "range": "stddev: 0.000007641866096925281",
            "extra": "mean: 36.41387796511004 usec\nrounds: 9907"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 24007.295078185132,
            "unit": "iter/sec",
            "range": "stddev: 0.000009140277901485251",
            "extra": "mean: 41.65400544889693 usec\nrounds: 9727"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4110.61819149389,
            "unit": "iter/sec",
            "range": "stddev: 0.00003942419665779505",
            "extra": "mean: 243.27241145122696 usec\nrounds: 1502"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1354.21943778608,
            "unit": "iter/sec",
            "range": "stddev: 0.0006783934059360366",
            "extra": "mean: 738.432762148822 usec\nrounds: 1173"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1193.24270226039,
            "unit": "iter/sec",
            "range": "stddev: 0.00018162003542992696",
            "extra": "mean: 838.0524750796084 usec\nrounds: 943"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7099.185787639284,
            "unit": "iter/sec",
            "range": "stddev: 0.0004755327236133971",
            "extra": "mean: 140.8612240774351 usec\nrounds: 8564"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 83735.78815580638,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012145571094341196",
            "extra": "mean: 11.942325044332414 usec\nrounds: 21434"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 10233.022443319189,
            "unit": "iter/sec",
            "range": "stddev: 0.000007854410236366905",
            "extra": "mean: 97.72283853954292 usec\nrounds: 4930"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 83536.72437178841,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012391527689552644",
            "extra": "mean: 11.970783000173691 usec\nrounds: 26212"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 13040.39818671896,
            "unit": "iter/sec",
            "range": "stddev: 0.000007357597135838463",
            "extra": "mean: 76.6847749341315 usec\nrounds: 7229"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 78.9122871550062,
            "unit": "iter/sec",
            "range": "stddev: 0.0001672937623973587",
            "extra": "mean: 12.672297763157152 msec\nrounds: 76"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 52.87021873998121,
            "unit": "iter/sec",
            "range": "stddev: 0.003243576658753749",
            "extra": "mean: 18.91423988461364 msec\nrounds: 52"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 604.5048544878863,
            "unit": "iter/sec",
            "range": "stddev: 0.0001898411497501968",
            "extra": "mean: 1.654246434211289 msec\nrounds: 532"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 197.9006698570161,
            "unit": "iter/sec",
            "range": "stddev: 0.00486576284092611",
            "extra": "mean: 5.053039995885326 msec\nrounds: 243"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 87.28491697452316,
            "unit": "iter/sec",
            "range": "stddev: 0.002539202369082052",
            "extra": "mean: 11.456733129412054 msec\nrounds: 85"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 599.069862483307,
            "unit": "iter/sec",
            "range": "stddev: 0.0014808185216120845",
            "extra": "mean: 1.6692543935605924 msec\nrounds: 559"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 43299.07657407349,
            "unit": "iter/sec",
            "range": "stddev: 0.0000020560833869535378",
            "extra": "mean: 23.095180754935022 usec\nrounds: 19236"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 11.988082778778328,
            "unit": "iter/sec",
            "range": "stddev: 0.0035812556204714214",
            "extra": "mean: 83.41617408333472 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 40.92350765754125,
            "unit": "iter/sec",
            "range": "stddev: 0.00027718253939561764",
            "extra": "mean: 24.435833027028494 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.417046769515004,
            "unit": "iter/sec",
            "range": "stddev: 0.010029283208748307",
            "extra": "mean: 106.19040390000123 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 18.32150729963325,
            "unit": "iter/sec",
            "range": "stddev: 0.007463210625854227",
            "extra": "mean: 54.58066214999775 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.419363047588414,
            "unit": "iter/sec",
            "range": "stddev: 0.008227710666058926",
            "extra": "mean: 118.77383055555886 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.52108074742253,
            "unit": "iter/sec",
            "range": "stddev: 0.0008414483396907152",
            "extra": "mean: 86.79741266666478 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "0648677f6d5b8fc41d18fc23fd4ae3bd66eb9151",
          "message": "docs(benchmarks): record M4 typed results\n\nRefresh the typed-path snapshot against the M4 commit: Rust typed VM\n5.8 ms fib(20) / 1.2 ms loop 20000 (exec, startup subtracted), 62-186x\nfaster than the kind=0 VM; Python typed bytecode remains 1.76-2.01x\nslower than the VM.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-22T23:24:34+08:00",
          "tree_id": "ca24ab18b48c3eaf30e2d3186f8c23a7579aa262",
          "url": "https://github.com/fyabc/oort-lang/commit/0648677f6d5b8fc41d18fc23fd4ae3bd66eb9151"
        },
        "date": 1795361849297,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 30.729183281913105,
            "unit": "iter/sec",
            "range": "stddev: 0.0002227931223058375",
            "extra": "mean: 32.54235528571923 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 3.2031929673503288,
            "unit": "iter/sec",
            "range": "stddev: 0.0012800973087244388",
            "extra": "mean: 312.18849760000467 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 55.345033780642495,
            "unit": "iter/sec",
            "range": "stddev: 0.0001476165069881266",
            "extra": "mean: 18.0684685090889 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 50.59744696492407,
            "unit": "iter/sec",
            "range": "stddev: 0.00013072345228996738",
            "extra": "mean: 19.76384303921965 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 47.35900150102422,
            "unit": "iter/sec",
            "range": "stddev: 0.0002497586385798602",
            "extra": "mean: 21.115310042555976 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 191.09598807520265,
            "unit": "iter/sec",
            "range": "stddev: 0.000046108655294454577",
            "extra": "mean: 5.232972235955402 msec\nrounds: 178"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 55.46382056467913,
            "unit": "iter/sec",
            "range": "stddev: 0.0002402618398600761",
            "extra": "mean: 18.02977129629666 msec\nrounds: 54"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 83.6531309910763,
            "unit": "iter/sec",
            "range": "stddev: 0.0001805388927004902",
            "extra": "mean: 11.954125185184942 msec\nrounds: 81"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 97.89793563851218,
            "unit": "iter/sec",
            "range": "stddev: 0.001496640566698067",
            "extra": "mean: 10.214719988504118 msec\nrounds: 87"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 187.22640081092902,
            "unit": "iter/sec",
            "range": "stddev: 0.0018247678744600364",
            "extra": "mean: 5.341127082872529 msec\nrounds: 181"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 94.88078053430671,
            "unit": "iter/sec",
            "range": "stddev: 0.0002391883869120083",
            "extra": "mean: 10.539542301071426 msec\nrounds: 93"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 54075.93944500862,
            "unit": "iter/sec",
            "range": "stddev: 0.000002372902072234694",
            "extra": "mean: 18.492512756378996 usec\nrounds: 19951"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 61919.64136157492,
            "unit": "iter/sec",
            "range": "stddev: 0.000001140062429962833",
            "extra": "mean: 16.149964341049362 usec\nrounds: 19995"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 97170.91651676391,
            "unit": "iter/sec",
            "range": "stddev: 9.167746258754108e-7",
            "extra": "mean: 10.291145085859926 usec\nrounds: 12565"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 62499.08510280271,
            "unit": "iter/sec",
            "range": "stddev: 0.000005649644738594817",
            "extra": "mean: 16.00023421711106 usec\nrounds: 13163"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 135961.3609066842,
            "unit": "iter/sec",
            "range": "stddev: 0.000004037926990107194",
            "extra": "mean: 7.355030821487148 usec\nrounds: 26670"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 131270.0322013583,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014200824327538752",
            "extra": "mean: 7.617884929486996 usec\nrounds: 25454"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 52403.119731897,
            "unit": "iter/sec",
            "range": "stddev: 0.0002472864202186162",
            "extra": "mean: 19.082833333514586 usec\nrounds: 8814"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 52566.73110741773,
            "unit": "iter/sec",
            "range": "stddev: 0.000005856971599372129",
            "extra": "mean: 19.023438949561946 usec\nrounds: 12719"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 7250.902653426532,
            "unit": "iter/sec",
            "range": "stddev: 0.000045636313586626984",
            "extra": "mean: 137.91386366598562 usec\nrounds: 3066"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2488.3156910784182,
            "unit": "iter/sec",
            "range": "stddev: 0.00009738875611266422",
            "extra": "mean: 401.8782679325577 usec\nrounds: 1422"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 2012.6262647834901,
            "unit": "iter/sec",
            "range": "stddev: 0.0009383713283274722",
            "extra": "mean: 496.86323660671087 usec\nrounds: 1568"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 11227.36292582313,
            "unit": "iter/sec",
            "range": "stddev: 0.0006522247733447229",
            "extra": "mean: 89.06811034851137 usec\nrounds: 14717"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 152312.40676014038,
            "unit": "iter/sec",
            "range": "stddev: 8.094208956922479e-7",
            "extra": "mean: 6.565453342056286 usec\nrounds: 23490"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 20887.669564081283,
            "unit": "iter/sec",
            "range": "stddev: 0.00000463801400185564",
            "extra": "mean: 47.87513498966938 usec\nrounds: 4267"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 159450.61522560052,
            "unit": "iter/sec",
            "range": "stddev: 6.451813456534944e-7",
            "extra": "mean: 6.271534284048629 usec\nrounds: 23495"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 26047.442977874434,
            "unit": "iter/sec",
            "range": "stddev: 0.0000023612543036958012",
            "extra": "mean: 38.39148437140004 usec\nrounds: 9342"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 143.02747214763454,
            "unit": "iter/sec",
            "range": "stddev: 0.003391287681075938",
            "extra": "mean: 6.991663804054294 msec\nrounds: 148"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 101.99181485961482,
            "unit": "iter/sec",
            "range": "stddev: 0.0036257844428717744",
            "extra": "mean: 9.804708361905666 msec\nrounds: 105"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1125.876098310988,
            "unit": "iter/sec",
            "range": "stddev: 0.00007477672491800258",
            "extra": "mean: 888.1972017171123 usec\nrounds: 932"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 278.2908310418312,
            "unit": "iter/sec",
            "range": "stddev: 0.0058387758534983805",
            "extra": "mean: 3.5933630880195446 msec\nrounds: 409"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 157.74015704056686,
            "unit": "iter/sec",
            "range": "stddev: 0.0026219996857854053",
            "extra": "mean: 6.339539777070368 msec\nrounds: 157"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1017.3841656168804,
            "unit": "iter/sec",
            "range": "stddev: 0.002534848743685762",
            "extra": "mean: 982.9128797121197 usec\nrounds: 1114"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 90236.20823219354,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012562093401592406",
            "extra": "mean: 11.082025936050252 usec\nrounds: 20512"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 23.74175095156865,
            "unit": "iter/sec",
            "range": "stddev: 0.000695778915062095",
            "extra": "mean: 42.119892590901294 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 73.59427686746442,
            "unit": "iter/sec",
            "range": "stddev: 0.00027969134860781155",
            "extra": "mean: 13.588013125000131 msec\nrounds: 64"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 17.694156180748173,
            "unit": "iter/sec",
            "range": "stddev: 0.011417016407359993",
            "extra": "mean: 56.51583436841329 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 32.18287807468324,
            "unit": "iter/sec",
            "range": "stddev: 0.009761112483148291",
            "extra": "mean: 31.072422972221776 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 17.8763924051403,
            "unit": "iter/sec",
            "range": "stddev: 0.011655063987179547",
            "extra": "mean: 55.93969842105576 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 19.411282550828464,
            "unit": "iter/sec",
            "range": "stddev: 0.010231223268868059",
            "extra": "mean: 51.51643109524057 msec\nrounds: 21"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "1d1a0712655578b28b0af9fd62be6c2333716293",
          "message": "feat(typed): add Set/Dict support (S3)\n\nAdd recursive Set/Dict types, literals, Dict subscript reads, len,\ndeep equality, iteration, and printing on the typed path.\n\nDict preserves insertion order. Rust uses ordered Vec storage with\ntyped_equal linear scans instead of std HashMap, since HashMap loses\ninsertion order and requires Eq+Hash semantics that Oort keys (Float,\nNaN, tuples, future ADTs/classes) do not satisfy.\n\nAdd NEW_SET/NEW_DICT and EQ/NE_SET/EQ/NE_DICT opcodes, Python/Rust VM\nsupport, an 08_17 example, unit/round-trip/differential coverage, and\nupdate spec 14 and design 15.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-23T03:22:46+08:00",
          "tree_id": "dd352379bc15f4aba3888a01ef23dd46e1f334e0",
          "url": "https://github.com/fyabc/oort-lang/commit/1d1a0712655578b28b0af9fd62be6c2333716293"
        },
        "date": 1795375550978,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 26.88948151513549,
            "unit": "iter/sec",
            "range": "stddev: 0.00036307430265143133",
            "extra": "mean: 37.18926299999955 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.384224705518461,
            "unit": "iter/sec",
            "range": "stddev: 0.0015051982815128442",
            "extra": "mean: 419.42355419999944 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 39.28639087507453,
            "unit": "iter/sec",
            "range": "stddev: 0.0002012007706091986",
            "extra": "mean: 25.45410707692306 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 35.66083628217518,
            "unit": "iter/sec",
            "range": "stddev: 0.0005697375704956749",
            "extra": "mean: 28.041967162162234 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 34.55451755975572,
            "unit": "iter/sec",
            "range": "stddev: 0.0002114424650885549",
            "extra": "mean: 28.939776058823067 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 134.96579199338728,
            "unit": "iter/sec",
            "range": "stddev: 0.00029127587052297545",
            "extra": "mean: 7.409284865671707 msec\nrounds: 134"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 40.18738166429892,
            "unit": "iter/sec",
            "range": "stddev: 0.0010584256808768041",
            "extra": "mean: 24.883432524999893 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 60.17688610129738,
            "unit": "iter/sec",
            "range": "stddev: 0.0001189824338236662",
            "extra": "mean: 16.61767606779575 msec\nrounds: 59"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 95.16982822085647,
            "unit": "iter/sec",
            "range": "stddev: 0.00027236137084461515",
            "extra": "mean: 10.507531837499418 msec\nrounds: 80"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 130.9572012222852,
            "unit": "iter/sec",
            "range": "stddev: 0.0019322409129528583",
            "extra": "mean: 7.636082557251754 msec\nrounds: 131"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 68.3947310252189,
            "unit": "iter/sec",
            "range": "stddev: 0.00010283234605038917",
            "extra": "mean: 14.621009323529238 msec\nrounds: 68"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 40740.74371633543,
            "unit": "iter/sec",
            "range": "stddev: 0.0000022982556716471725",
            "extra": "mean: 24.545452752720355 usec\nrounds: 18509"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 45979.701133068134,
            "unit": "iter/sec",
            "range": "stddev: 0.00000150197976843642",
            "extra": "mean: 21.748727707166633 usec\nrounds: 17786"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 72037.46922714687,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013047133169985587",
            "extra": "mean: 13.881664788178819 usec\nrounds: 15438"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 50478.23579116048,
            "unit": "iter/sec",
            "range": "stddev: 0.000008256447114436394",
            "extra": "mean: 19.810518024782382 usec\nrounds: 12677"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 101080.32381136956,
            "unit": "iter/sec",
            "range": "stddev: 9.99795531857275e-7",
            "extra": "mean: 9.89312224470258 usec\nrounds: 29171"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 95160.67021642158,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010557289702050768",
            "extra": "mean: 10.508543053823859 usec\nrounds: 26734"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 46828.760958158055,
            "unit": "iter/sec",
            "range": "stddev: 0.000005702878066057877",
            "extra": "mean: 21.354398013936553 usec\nrounds: 11178"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 42377.76466123304,
            "unit": "iter/sec",
            "range": "stddev: 0.000006605842318348747",
            "extra": "mean: 23.597280507690268 usec\nrounds: 11661"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6412.3441026431965,
            "unit": "iter/sec",
            "range": "stddev: 0.0004248926974397447",
            "extra": "mean: 155.94921045921345 usec\nrounds: 3136"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1890.288060025604,
            "unit": "iter/sec",
            "range": "stddev: 0.0001310365372039721",
            "extra": "mean: 529.0198997429286 usec\nrounds: 1167"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1537.0033796356515,
            "unit": "iter/sec",
            "range": "stddev: 0.0008579540187507092",
            "extra": "mean: 650.6166565730332 usec\nrounds: 1354"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9973.043504580457,
            "unit": "iter/sec",
            "range": "stddev: 0.0000733887491670399",
            "extra": "mean: 100.27029357093612 usec\nrounds: 1291"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 106078.73627889733,
            "unit": "iter/sec",
            "range": "stddev: 9.784937848531038e-7",
            "extra": "mean: 9.426959964632744 usec\nrounds: 16960"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 14772.675568360013,
            "unit": "iter/sec",
            "range": "stddev: 0.0000029315675599995355",
            "extra": "mean: 67.69254461539731 usec\nrounds: 4875"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 112737.38431194385,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013273496603587844",
            "extra": "mean: 8.870172091566399 usec\nrounds: 25684"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 17793.184942378815,
            "unit": "iter/sec",
            "range": "stddev: 0.000003801139148837612",
            "extra": "mean: 56.201292980339666 usec\nrounds: 9103"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 104.510323596587,
            "unit": "iter/sec",
            "range": "stddev: 0.003566543994232435",
            "extra": "mean: 9.568432721154227 msec\nrounds: 104"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 77.01028691130168,
            "unit": "iter/sec",
            "range": "stddev: 0.0026819442026189823",
            "extra": "mean: 12.985278202531209 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 854.3399677373477,
            "unit": "iter/sec",
            "range": "stddev: 0.00003533194619874813",
            "extra": "mean: 1.1704942268455747 msec\nrounds: 745"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 233.62299608317375,
            "unit": "iter/sec",
            "range": "stddev: 0.005337336436729517",
            "extra": "mean: 4.280400546031792 msec\nrounds: 315"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 114.1814971771841,
            "unit": "iter/sec",
            "range": "stddev: 0.00288894968243543",
            "extra": "mean: 8.75798640517232 msec\nrounds: 116"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 746.6935213921113,
            "unit": "iter/sec",
            "range": "stddev: 0.0020444958488101627",
            "extra": "mean: 1.3392375470670113 msec\nrounds: 733"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 64731.8069792066,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014700693710330634",
            "extra": "mean: 15.44835601949477 usec\nrounds: 25243"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 19.373649481729966,
            "unit": "iter/sec",
            "range": "stddev: 0.0006668246360984665",
            "extra": "mean: 51.616501111111525 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 56.63219833241004,
            "unit": "iter/sec",
            "range": "stddev: 0.00018755604493459247",
            "extra": "mean: 17.65779944000002 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 13.16446360621996,
            "unit": "iter/sec",
            "range": "stddev: 0.007724146092451609",
            "extra": "mean: 75.96207714285593 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 25.136142137393374,
            "unit": "iter/sec",
            "range": "stddev: 0.007290515152021102",
            "extra": "mean: 39.78335237499975 msec\nrounds: 16"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 13.710420629192553,
            "unit": "iter/sec",
            "range": "stddev: 0.0009345059831032945",
            "extra": "mean: 72.93722249999946 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 15.589153578654203,
            "unit": "iter/sec",
            "range": "stddev: 0.007139242740281534",
            "extra": "mean: 64.14716456249892 msec\nrounds: 16"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "bf803a0392fce973e57bbb19e03ebcb2b12fa152",
          "message": "feat(typed): reify generic ADT instances (v6)\n\nStore ADT type arguments in the kind=1 type table and on runtime ADT\nvalues. Guards and equality now distinguish Option[Int] from\nOption[String] instead of erasing instances to the declaration.\n\nBump kind=1 to v6, preserve type arguments in the Python/Rust typed VMs\nand serialization round-trips, and update the S4b docs and tests.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-23T04:54:50+08:00",
          "tree_id": "d303507fb82dcedbf877f20454c553a4e91620f0",
          "url": "https://github.com/fyabc/oort-lang/commit/bf803a0392fce973e57bbb19e03ebcb2b12fa152"
        },
        "date": 1795381037269,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 19.564508594677196,
            "unit": "iter/sec",
            "range": "stddev: 0.00022014192987961805",
            "extra": "mean: 51.112962799999195 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.567789139986386,
            "unit": "iter/sec",
            "range": "stddev: 0.002986597077816591",
            "extra": "mean: 637.840877000005 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.268452008873187,
            "unit": "iter/sec",
            "range": "stddev: 0.0006597331329663356",
            "extra": "mean: 39.575040040001 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 22.07012772048314,
            "unit": "iter/sec",
            "range": "stddev: 0.0006352485104259255",
            "extra": "mean: 45.31011386363237 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 20.883396386805163,
            "unit": "iter/sec",
            "range": "stddev: 0.00040957185691338423",
            "extra": "mean: 47.88493123809276 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 100.13547518168204,
            "unit": "iter/sec",
            "range": "stddev: 0.00015837036848424585",
            "extra": "mean: 9.986470810525816 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.427957963593848,
            "unit": "iter/sec",
            "range": "stddev: 0.0003757538063108147",
            "extra": "mean: 40.936700541664095 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 37.78936339010079,
            "unit": "iter/sec",
            "range": "stddev: 0.0005044030306847717",
            "extra": "mean: 26.462472777775286 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 64.74994945457415,
            "unit": "iter/sec",
            "range": "stddev: 0.00039726011010181447",
            "extra": "mean: 15.44402749999918 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 98.75407380177012,
            "unit": "iter/sec",
            "range": "stddev: 0.0019766315653014107",
            "extra": "mean: 10.126164536840358 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 43.186280084056136,
            "unit": "iter/sec",
            "range": "stddev: 0.00034865852361011117",
            "extra": "mean: 23.15550211904424 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 31358.106869813684,
            "unit": "iter/sec",
            "range": "stddev: 0.0000026891843466303926",
            "extra": "mean: 31.889680207788057 usec\nrounds: 15213"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 31129.867446830252,
            "unit": "iter/sec",
            "range": "stddev: 0.0000032323831913228964",
            "extra": "mean: 32.123490461628144 usec\nrounds: 14992"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 41463.74027615045,
            "unit": "iter/sec",
            "range": "stddev: 0.0000027102154501633052",
            "extra": "mean: 24.117457647090042 usec\nrounds: 10200"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27178.45674462117,
            "unit": "iter/sec",
            "range": "stddev: 0.00000955993268043537",
            "extra": "mean: 36.79384776686806 usec\nrounds: 8106"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 73589.47986770027,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015444734409638866",
            "extra": "mean: 13.588898872472093 usec\nrounds: 25275"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 68553.93715397625,
            "unit": "iter/sec",
            "range": "stddev: 0.000003146622716044417",
            "extra": "mean: 14.587054245388417 usec\nrounds: 21624"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27617.06236219281,
            "unit": "iter/sec",
            "range": "stddev: 0.000008330988877347258",
            "extra": "mean: 36.20949929015547 usec\nrounds: 9159"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 24194.674987118044,
            "unit": "iter/sec",
            "range": "stddev: 0.000008434696872050197",
            "extra": "mean: 41.33140868940911 usec\nrounds: 9621"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4174.887503936757,
            "unit": "iter/sec",
            "range": "stddev: 0.00003695995787197871",
            "extra": "mean: 239.5274121894396 usec\nrounds: 2494"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1331.6004955630622,
            "unit": "iter/sec",
            "range": "stddev: 0.0011560262780614251",
            "extra": "mean: 750.9759896695996 usec\nrounds: 968"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1194.3818799159774,
            "unit": "iter/sec",
            "range": "stddev: 0.0001865273790462946",
            "extra": "mean: 837.2531573154378 usec\nrounds: 909"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6833.418095269485,
            "unit": "iter/sec",
            "range": "stddev: 0.0005914781112085066",
            "extra": "mean: 146.33964819045127 usec\nrounds: 8732"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 82324.62835111484,
            "unit": "iter/sec",
            "range": "stddev: 0.0000016427495046494544",
            "extra": "mean: 12.147033275813847 usec\nrounds: 27227"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 10083.415063284348,
            "unit": "iter/sec",
            "range": "stddev: 0.00001439541730631892",
            "extra": "mean: 99.17274987927374 usec\nrounds: 4138"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 85880.89619800526,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013372161559544985",
            "extra": "mean: 11.644033123436675 usec\nrounds: 25269"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 13166.341805943694,
            "unit": "iter/sec",
            "range": "stddev: 0.0000064829987320024484",
            "extra": "mean: 75.95124103101813 usec\nrounds: 7721"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 79.83378460384002,
            "unit": "iter/sec",
            "range": "stddev: 0.00030733357258966727",
            "extra": "mean: 12.526025228069921 msec\nrounds: 57"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 53.21579360854818,
            "unit": "iter/sec",
            "range": "stddev: 0.0037369666202419004",
            "extra": "mean: 18.791413830186077 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 597.9325752694662,
            "unit": "iter/sec",
            "range": "stddev: 0.00014631446931353672",
            "extra": "mean: 1.6724293697317578 msec\nrounds: 522"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 182.97075674453302,
            "unit": "iter/sec",
            "range": "stddev: 0.006416486654280093",
            "extra": "mean: 5.465354233606945 msec\nrounds: 244"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 89.56108524026193,
            "unit": "iter/sec",
            "range": "stddev: 0.00011766329783583525",
            "extra": "mean: 11.16556367441663 msec\nrounds: 86"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 565.9100247923554,
            "unit": "iter/sec",
            "range": "stddev: 0.0023993192634936943",
            "extra": "mean: 1.7670653570184087 msec\nrounds: 577"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 41999.803423583915,
            "unit": "iter/sec",
            "range": "stddev: 0.000002631186938216261",
            "extra": "mean: 23.809635247922984 usec\nrounds: 18089"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.131400708732524,
            "unit": "iter/sec",
            "range": "stddev: 0.0016037255314273787",
            "extra": "mean: 82.43071216666446 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 42.26266045057732,
            "unit": "iter/sec",
            "range": "stddev: 0.0003398452817522883",
            "extra": "mean: 23.661548736843418 msec\nrounds: 38"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.60898024852742,
            "unit": "iter/sec",
            "range": "stddev: 0.008691016334061837",
            "extra": "mean: 104.06931580000389 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 18.203268201485344,
            "unit": "iter/sec",
            "range": "stddev: 0.010584606023112075",
            "extra": "mean: 54.93519014999748 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.718145494688597,
            "unit": "iter/sec",
            "range": "stddev: 0.0010803082188304898",
            "extra": "mean: 114.70329333333969 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.460882527093936,
            "unit": "iter/sec",
            "range": "stddev: 0.008587103876972875",
            "extra": "mean: 87.25331558333001 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "da0855d800d310584ee35a238128bd5281972705",
          "message": "refactor(typed): remove the legacy typed HIR interpreter\n\nThe M2 TypedInterpreter was only exercised by one test; -t tvm has run\ntyped bytecode since M3 and now links through v7 artifacts. Delete it and\nthe now-redundant interpreter-vs-bytecode test, and record the removal in\nthe M2 history note.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-23T23:26:51+08:00",
          "tree_id": "053115946dfd06a56ef340eac5b0b1cf5d64bc6e",
          "url": "https://github.com/fyabc/oort-lang/commit/da0855d800d310584ee35a238128bd5281972705"
        },
        "date": 1795447708935,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 32.231753008343425,
            "unit": "iter/sec",
            "range": "stddev: 0.0012170053084091536",
            "extra": "mean: 31.025305999991456 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 3.2910527529730054,
            "unit": "iter/sec",
            "range": "stddev: 0.002022330032627822",
            "extra": "mean: 303.85413880000556 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 55.29235242428796,
            "unit": "iter/sec",
            "range": "stddev: 0.00032377152580263796",
            "extra": "mean: 18.085683754716424 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 51.401928538086395,
            "unit": "iter/sec",
            "range": "stddev: 0.001025443687354079",
            "extra": "mean: 19.454522980768072 msec\nrounds: 52"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 48.39138360686479,
            "unit": "iter/sec",
            "range": "stddev: 0.00031676868493620057",
            "extra": "mean: 20.664835874999454 msec\nrounds: 48"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 192.66596044778865,
            "unit": "iter/sec",
            "range": "stddev: 0.00016073533453780153",
            "extra": "mean: 5.190330443820118 msec\nrounds: 178"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 56.3637926682635,
            "unit": "iter/sec",
            "range": "stddev: 0.00018135199337686718",
            "extra": "mean: 17.74188628301916 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 83.65068736400009,
            "unit": "iter/sec",
            "range": "stddev: 0.0003024655652179797",
            "extra": "mean: 11.954474392404814 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 108.17299981944345,
            "unit": "iter/sec",
            "range": "stddev: 0.00043800352233297073",
            "extra": "mean: 9.24445103370662 msec\nrounds: 89"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 186.0668608687593,
            "unit": "iter/sec",
            "range": "stddev: 0.002561102753631381",
            "extra": "mean: 5.374412162009556 msec\nrounds: 179"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 96.81897013584735,
            "unit": "iter/sec",
            "range": "stddev: 0.00034969356328803654",
            "extra": "mean: 10.328554399999229 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 57497.95438498533,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015478813509768458",
            "extra": "mean: 17.391923081373726 usec\nrounds: 17317"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 63212.61055461772,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011756061616324596",
            "extra": "mean: 15.81962825496612 usec\nrounds: 17243"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 96718.06108313228,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010807614931921463",
            "extra": "mean: 10.339330511810694 usec\nrounds: 13703"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 66795.74532600466,
            "unit": "iter/sec",
            "range": "stddev: 0.000006445101760454052",
            "extra": "mean: 14.971013424872794 usec\nrounds: 13259"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 126917.11305044004,
            "unit": "iter/sec",
            "range": "stddev: 0.000009996445490252364",
            "extra": "mean: 7.879158105357904 usec\nrounds: 28734"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 129351.99227497364,
            "unit": "iter/sec",
            "range": "stddev: 9.27206331723331e-7",
            "extra": "mean: 7.730843432811007 usec\nrounds: 21684"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 64717.35963574469,
            "unit": "iter/sec",
            "range": "stddev: 0.000004115960833934051",
            "extra": "mean: 15.451804672322883 usec\nrounds: 12328"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 55230.69371453412,
            "unit": "iter/sec",
            "range": "stddev: 0.000005183240920606877",
            "extra": "mean: 18.10587433807385 usec\nrounds: 10576"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 8021.714812145038,
            "unit": "iter/sec",
            "range": "stddev: 0.000022990556550365732",
            "extra": "mean: 124.66162453020392 usec\nrounds: 3196"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2280.891842992658,
            "unit": "iter/sec",
            "range": "stddev: 0.0013554314572998402",
            "extra": "mean: 438.4249972536812 usec\nrounds: 1457"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 2122.317277264757,
            "unit": "iter/sec",
            "range": "stddev: 0.00011856522689740749",
            "extra": "mean: 471.18308403388215 usec\nrounds: 1547"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 11315.511891643055,
            "unit": "iter/sec",
            "range": "stddev: 0.0007984052150766328",
            "extra": "mean: 88.37426088858948 usec\nrounds: 13638"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 155585.0323634323,
            "unit": "iter/sec",
            "range": "stddev: 5.737208399376034e-7",
            "extra": "mean: 6.427353485161041 usec\nrounds: 16326"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 21244.26498961552,
            "unit": "iter/sec",
            "range": "stddev: 0.000003840445648504218",
            "extra": "mean: 47.07152732696628 usec\nrounds: 4373"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 162283.3767727691,
            "unit": "iter/sec",
            "range": "stddev: 6.368213225710473e-7",
            "extra": "mean: 6.162060587389741 usec\nrounds: 26078"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 26377.67303387853,
            "unit": "iter/sec",
            "range": "stddev: 0.0000045943645428369074",
            "extra": "mean: 37.91084978252767 usec\nrounds: 8967"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 147.32569680735728,
            "unit": "iter/sec",
            "range": "stddev: 0.002686012714572561",
            "extra": "mean: 6.787682133332092 msec\nrounds: 150"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 109.25267632840841,
            "unit": "iter/sec",
            "range": "stddev: 0.0001267494540578624",
            "extra": "mean: 9.153093851852626 msec\nrounds: 108"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1182.3210305877592,
            "unit": "iter/sec",
            "range": "stddev: 0.0000263184750051634",
            "extra": "mean: 845.7939714587304 usec\nrounds: 946"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 244.87665705994434,
            "unit": "iter/sec",
            "range": "stddev: 0.007943291943917012",
            "extra": "mean: 4.083688547558071 msec\nrounds: 389"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 148.59481550468888,
            "unit": "iter/sec",
            "range": "stddev: 0.004831282797992588",
            "extra": "mean: 6.729709893333696 msec\nrounds: 150"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1047.9820936339063,
            "unit": "iter/sec",
            "range": "stddev: 0.0029063421480198196",
            "extra": "mean: 954.214777212913 usec\nrounds: 983"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 92758.9419864225,
            "unit": "iter/sec",
            "range": "stddev: 9.194676437376307e-7",
            "extra": "mean: 10.780631803092083 usec\nrounds: 23243"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 24.671193144820666,
            "unit": "iter/sec",
            "range": "stddev: 0.001486088181511396",
            "extra": "mean: 40.533102478261554 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 75.92682508099858,
            "unit": "iter/sec",
            "range": "stddev: 0.0003135931405150255",
            "extra": "mean: 13.170575734375856 msec\nrounds: 64"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 18.956049114275135,
            "unit": "iter/sec",
            "range": "stddev: 0.008223054778519165",
            "extra": "mean: 52.753608833337275 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 33.03575953290808,
            "unit": "iter/sec",
            "range": "stddev: 0.009678559750159106",
            "extra": "mean: 30.270228810809233 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 18.446831671067834,
            "unit": "iter/sec",
            "range": "stddev: 0.008087031750681766",
            "extra": "mean: 54.20985119999813 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 21.036133345524615,
            "unit": "iter/sec",
            "range": "stddev: 0.008281379772026741",
            "extra": "mean: 47.53725333333407 msec\nrounds: 21"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "79270640cb5af73fbaa6ce202a035875922e54d8",
          "message": "docs(examples): show multi-module typed core and nested core imports\n\nAdd 08_20_typed_modules with two helper modules that both define Shape,\ncovering imported constructors and module_id-scoped ADT identity. Add a\nB1 example where the core library imports another core library; the\ndynamic side still sees only the root module's exports.\n\nRegister expected outputs and run the typed example under -t tvm.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-23T23:53:30+08:00",
          "tree_id": "fa41b85df6ec2c49f07cb392c7c7c33ff37fe135",
          "url": "https://github.com/fyabc/oort-lang/commit/79270640cb5af73fbaa6ce202a035875922e54d8"
        },
        "date": 1795463877626,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 19.85369265918057,
            "unit": "iter/sec",
            "range": "stddev: 0.00022325878107798145",
            "extra": "mean: 50.368463799986785 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.6146055914619544,
            "unit": "iter/sec",
            "range": "stddev: 0.00425184345347056",
            "extra": "mean: 619.3463005999774 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.127701567518123,
            "unit": "iter/sec",
            "range": "stddev: 0.0006104984387165209",
            "extra": "mean: 39.79671588000201 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.934686969001042,
            "unit": "iter/sec",
            "range": "stddev: 0.0004028338327044653",
            "extra": "mean: 45.589891545443024 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 21.006712421867057,
            "unit": "iter/sec",
            "range": "stddev: 0.0005070241736830858",
            "extra": "mean: 47.60383157142877 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 97.12604249138604,
            "unit": "iter/sec",
            "range": "stddev: 0.0005935150261285419",
            "extra": "mean: 10.295899784948906 msec\nrounds: 93"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 25.027384288153307,
            "unit": "iter/sec",
            "range": "stddev: 0.0007468837793719285",
            "extra": "mean: 39.95623307999267 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 38.44496776127224,
            "unit": "iter/sec",
            "range": "stddev: 0.0003586370737456898",
            "extra": "mean: 26.011206621620733 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 64.88926389268931,
            "unit": "iter/sec",
            "range": "stddev: 0.0006055992346113958",
            "extra": "mean: 15.410869842101324 msec\nrounds: 57"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 95.30501985472652,
            "unit": "iter/sec",
            "range": "stddev: 0.002099035669689507",
            "extra": "mean: 10.492626742267097 msec\nrounds: 97"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 43.20145936999276,
            "unit": "iter/sec",
            "range": "stddev: 0.0004489667633045742",
            "extra": "mean: 23.14736619047153 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 30623.693218593715,
            "unit": "iter/sec",
            "range": "stddev: 0.00000314446118125546",
            "extra": "mean: 32.65445460356272 usec\nrounds: 15761"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 32170.949447989842,
            "unit": "iter/sec",
            "range": "stddev: 0.000003090481708057309",
            "extra": "mean: 31.083944277637215 usec\nrounds: 10660"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 44118.989164666156,
            "unit": "iter/sec",
            "range": "stddev: 0.0000023586437015689387",
            "extra": "mean: 22.66597714348533 usec\nrounds: 13388"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 28906.41951924375,
            "unit": "iter/sec",
            "range": "stddev: 0.00000903027339761001",
            "extra": "mean: 34.59439171753092 usec\nrounds: 11567"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 75862.8131845472,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014655573093807183",
            "extra": "mean: 13.18168886734211 usec\nrounds: 26365"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 70400.05046491914,
            "unit": "iter/sec",
            "range": "stddev: 0.000001694829885253117",
            "extra": "mean: 14.204535272290853 usec\nrounds: 22794"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 28405.030013986387,
            "unit": "iter/sec",
            "range": "stddev: 0.000007967376675637626",
            "extra": "mean: 35.205032330809324 usec\nrounds: 10702"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 24095.697858156644,
            "unit": "iter/sec",
            "range": "stddev: 0.000008922701535496878",
            "extra": "mean: 41.5011843975911 usec\nrounds: 11101"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4067.3961417557384,
            "unit": "iter/sec",
            "range": "stddev: 0.00003797355412757473",
            "extra": "mean: 245.8575376354511 usec\nrounds: 1953"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1323.8605016267238,
            "unit": "iter/sec",
            "range": "stddev: 0.0007497571901389331",
            "extra": "mean: 755.3665954768098 usec\nrounds: 1194"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1139.5902971143882,
            "unit": "iter/sec",
            "range": "stddev: 0.0009127862683109464",
            "extra": "mean: 877.5083488619975 usec\nrounds: 923"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7168.718658868557,
            "unit": "iter/sec",
            "range": "stddev: 0.0004726719774182148",
            "extra": "mean: 139.49494290208767 usec\nrounds: 9002"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 81292.59483927232,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012877548456276721",
            "extra": "mean: 12.301243452458987 usec\nrounds: 26498"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 9848.995468429564,
            "unit": "iter/sec",
            "range": "stddev: 0.000009201090240235556",
            "extra": "mean: 101.53319728955579 usec\nrounds: 4425"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 83292.30840100962,
            "unit": "iter/sec",
            "range": "stddev: 0.000001146791424480015",
            "extra": "mean: 12.005910499988959 usec\nrounds: 26123"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 13210.264935332383,
            "unit": "iter/sec",
            "range": "stddev: 0.00000425518436235202",
            "extra": "mean: 75.6987089127474 usec\nrounds: 8056"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 78.14572592807079,
            "unit": "iter/sec",
            "range": "stddev: 0.00512333852926578",
            "extra": "mean: 12.796605164567154 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 57.109941245458224,
            "unit": "iter/sec",
            "range": "stddev: 0.000301715042825163",
            "extra": "mean: 17.510086303573758 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 630.0797107667687,
            "unit": "iter/sec",
            "range": "stddev: 0.000043607138532610375",
            "extra": "mean: 1.5871007793332383 msec\nrounds: 571"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 204.02005396419202,
            "unit": "iter/sec",
            "range": "stddev: 0.004459301041007807",
            "extra": "mean: 4.901478950571751 msec\nrounds: 263"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 90.91293432536503,
            "unit": "iter/sec",
            "range": "stddev: 0.00006836907692292164",
            "extra": "mean: 10.999534966291332 msec\nrounds: 89"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 588.6262724180103,
            "unit": "iter/sec",
            "range": "stddev: 0.001653412022363077",
            "extra": "mean: 1.6988708232340917 msec\nrounds: 594"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 44416.07851675222,
            "unit": "iter/sec",
            "range": "stddev: 0.000002209013745094646",
            "extra": "mean: 22.51436942193882 usec\nrounds: 19766"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.685084178441318,
            "unit": "iter/sec",
            "range": "stddev: 0.0010776213140478836",
            "extra": "mean: 78.83274449999551 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 43.279317667253515,
            "unit": "iter/sec",
            "range": "stddev: 0.00024108171135029332",
            "extra": "mean: 23.105724717943772 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.79162084493935,
            "unit": "iter/sec",
            "range": "stddev: 0.008777421146591953",
            "extra": "mean: 102.12813750001715 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 19.111061601996,
            "unit": "iter/sec",
            "range": "stddev: 0.007634353321391223",
            "extra": "mean: 52.32571694999706 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.777617846043654,
            "unit": "iter/sec",
            "range": "stddev: 0.001526256663759453",
            "extra": "mean: 113.92612637501998 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.707483330854885,
            "unit": "iter/sec",
            "range": "stddev: 0.008006012832092579",
            "extra": "mean: 85.41545366667454 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "8a0c8a82278d2cc0df4335a2fdb920fe2a728f50",
          "message": "docs(proposals): add OP 0030 compilation cache contract\n\nDocument the cache as a toolchain proposal: per-module artifact units,\ncontent-addressed versioned layout, dependency-interface hashing, atomic\nand concurrent writes, cleanup, CLI/environment precedence, and the\ntrust/portability model.\n\nShort-term phases S1-S4 (S1 is the current --cache-dir implementation;\nS2 adds dependency hashes, versioned layout, stats/clean) and long-term\nL1-L3 (interface/code split, bundle cache, action IDs) make the plan\nreviewable. Link it from design 19, spec 14, the proposal index and nav.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-24T04:15:18+08:00",
          "tree_id": "d3f89f7b862ce2781ae9afab0a9da62e3bfe00fe",
          "url": "https://github.com/fyabc/oort-lang/commit/8a0c8a82278d2cc0df4335a2fdb920fe2a728f50"
        },
        "date": 1795465012351,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 19.39753461059449,
            "unit": "iter/sec",
            "range": "stddev: 0.00037473061849078375",
            "extra": "mean: 51.55294319999939 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.5911587308400383,
            "unit": "iter/sec",
            "range": "stddev: 0.004540895046310485",
            "extra": "mean: 628.4728108000003 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.635026842496032,
            "unit": "iter/sec",
            "range": "stddev: 0.0003342500857985638",
            "extra": "mean: 39.0091263076919 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 22.34225177124706,
            "unit": "iter/sec",
            "range": "stddev: 0.0013548906656707107",
            "extra": "mean: 44.75824595652132 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 20.976099706138225,
            "unit": "iter/sec",
            "range": "stddev: 0.00026894399555975996",
            "extra": "mean: 47.67330504761905 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 100.92365906447561,
            "unit": "iter/sec",
            "range": "stddev: 0.0002926666812311426",
            "extra": "mean: 9.908479431578524 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.668168626485784,
            "unit": "iter/sec",
            "range": "stddev: 0.0006219568527534291",
            "extra": "mean: 40.53807216666735 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 38.26648874602325,
            "unit": "iter/sec",
            "range": "stddev: 0.0003964684850371561",
            "extra": "mean: 26.132525684210382 msec\nrounds: 38"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 62.604115766674276,
            "unit": "iter/sec",
            "range": "stddev: 0.0005298176832931338",
            "extra": "mean: 15.97339069090925 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 96.64934562474981,
            "unit": "iter/sec",
            "range": "stddev: 0.002651060083722447",
            "extra": "mean: 10.346681537633934 msec\nrounds: 93"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 44.02756078205831,
            "unit": "iter/sec",
            "range": "stddev: 0.0003298754219143379",
            "extra": "mean: 22.713045697673774 msec\nrounds: 43"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29954.515892356078,
            "unit": "iter/sec",
            "range": "stddev: 0.000003414864665170913",
            "extra": "mean: 33.38394796943403 usec\nrounds: 14011"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 31248.869060790552,
            "unit": "iter/sec",
            "range": "stddev: 0.0000030257740717569823",
            "extra": "mean: 32.00115812366303 usec\nrounds: 12876"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 42362.867608738765,
            "unit": "iter/sec",
            "range": "stddev: 0.0000027520596964815647",
            "extra": "mean: 23.60557857499043 usec\nrounds: 12154"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27464.715283195994,
            "unit": "iter/sec",
            "range": "stddev: 0.000012468917422108766",
            "extra": "mean: 36.41035378261648 usec\nrounds: 10905"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 74797.19521843134,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015592637316315743",
            "extra": "mean: 13.369485273875384 usec\nrounds: 21798"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 69673.70221084748,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017268445677852312",
            "extra": "mean: 14.35261753385498 usec\nrounds: 21045"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 28099.52798964794,
            "unit": "iter/sec",
            "range": "stddev: 0.00000824059849530243",
            "extra": "mean: 35.58778639870417 usec\nrounds: 8558"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23680.433043610232,
            "unit": "iter/sec",
            "range": "stddev: 0.000009118440215442668",
            "extra": "mean: 42.22895747549824 usec\nrounds: 8889"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3860.8320628007536,
            "unit": "iter/sec",
            "range": "stddev: 0.00003808360506309741",
            "extra": "mean: 259.01152490807186 usec\nrounds: 1907"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1312.8950158376815,
            "unit": "iter/sec",
            "range": "stddev: 0.000945502327928274",
            "extra": "mean: 761.6755246511151 usec\nrounds: 1075"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1162.8523041325545,
            "unit": "iter/sec",
            "range": "stddev: 0.0001749023291224137",
            "extra": "mean: 859.9544382774936 usec\nrounds: 1045"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6948.879637079106,
            "unit": "iter/sec",
            "range": "stddev: 0.0006293495574043441",
            "extra": "mean: 143.90809054513144 usec\nrounds: 3247"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 82325.02228269493,
            "unit": "iter/sec",
            "range": "stddev: 0.00000138600296173355",
            "extra": "mean: 12.146975151322907 usec\nrounds: 18995"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 10034.883172343989,
            "unit": "iter/sec",
            "range": "stddev: 0.000005378385141739426",
            "extra": "mean: 99.65238088231933 usec\nrounds: 4080"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 82829.55363969613,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012542274519500808",
            "extra": "mean: 12.07298549923308 usec\nrounds: 23585"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 13223.35514943457,
            "unit": "iter/sec",
            "range": "stddev: 0.0000062945166926691565",
            "extra": "mean: 75.62377238599387 usec\nrounds: 7192"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 78.70435343504897,
            "unit": "iter/sec",
            "range": "stddev: 0.004251057023558581",
            "extra": "mean: 12.70577746153843 msec\nrounds: 78"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 54.20480595657262,
            "unit": "iter/sec",
            "range": "stddev: 0.004569730422700821",
            "extra": "mean: 18.448548654544986 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 618.4044835519628,
            "unit": "iter/sec",
            "range": "stddev: 0.0000809671827543175",
            "extra": "mean: 1.6170646018868533 msec\nrounds: 530"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 159.4954484252234,
            "unit": "iter/sec",
            "range": "stddev: 0.00872654746102987",
            "extra": "mean: 6.269771393939383 msec\nrounds: 231"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 90.21643449247264,
            "unit": "iter/sec",
            "range": "stddev: 0.0000795112863870615",
            "extra": "mean: 11.084454906976363 msec\nrounds: 86"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 549.6208783367439,
            "unit": "iter/sec",
            "range": "stddev: 0.002401648144609704",
            "extra": "mean: 1.8194359774435571 msec\nrounds: 532"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 43766.23673607048,
            "unit": "iter/sec",
            "range": "stddev: 0.0000023432723383532046",
            "extra": "mean: 22.848663137990062 usec\nrounds: 18515"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.069251809952032,
            "unit": "iter/sec",
            "range": "stddev: 0.0009167351874787876",
            "extra": "mean: 82.85517741666659 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 38.436030980900604,
            "unit": "iter/sec",
            "range": "stddev: 0.004641444229955588",
            "extra": "mean: 26.017254500000636 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.027802861277328,
            "unit": "iter/sec",
            "range": "stddev: 0.014025621374082179",
            "extra": "mean: 110.76892299999912 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 18.546824716747082,
            "unit": "iter/sec",
            "range": "stddev: 0.012587267744221154",
            "extra": "mean: 53.91758510000031 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 9.007782543962382,
            "unit": "iter/sec",
            "range": "stddev: 0.0007264926318423509",
            "extra": "mean: 111.01511333333274 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.851075544953465,
            "unit": "iter/sec",
            "range": "stddev: 0.0005142829698573106",
            "extra": "mean: 84.38052700000122 msec\nrounds: 9"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "77e9cced1e65c8ef94e67c760e64763fadb837ad",
          "message": "bench(cache): add a generated many-module cold/warm workload\n\nThe shipped examples have only a handful of modules, so the cache effect\nis small. Generate N independent libraries (default 32) plus an importer\nand report cold/warm artifact build counts alongside wall time. The\nbuild counter is the direct signal; wall time stays frontend-bound.\n\nAlso document --modules and the new columns.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-24T04:40:03+08:00",
          "tree_id": "a50a9650768c97ec2d5895749114ece5b6a74e25",
          "url": "https://github.com/fyabc/oort-lang/commit/77e9cced1e65c8ef94e67c760e64763fadb837ad"
        },
        "date": 1795467685674,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 33.651445576202725,
            "unit": "iter/sec",
            "range": "stddev: 0.000555926512488999",
            "extra": "mean: 29.71640542857301 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 3.4255611339243193,
            "unit": "iter/sec",
            "range": "stddev: 0.0037829907317137564",
            "extra": "mean: 291.9229757999972 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 57.17018155499893,
            "unit": "iter/sec",
            "range": "stddev: 0.00038888026014630454",
            "extra": "mean: 17.491635898304413 msec\nrounds: 59"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 54.20972914798768,
            "unit": "iter/sec",
            "range": "stddev: 0.00021600865082605425",
            "extra": "mean: 18.44687320370279 msec\nrounds: 54"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 51.28589176765708,
            "unit": "iter/sec",
            "range": "stddev: 0.00021638231320574998",
            "extra": "mean: 19.498539764704642 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 193.57422066928436,
            "unit": "iter/sec",
            "range": "stddev: 0.0012168006511317677",
            "extra": "mean: 5.165977145833223 msec\nrounds: 192"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 60.40013084265284,
            "unit": "iter/sec",
            "range": "stddev: 0.00014463933800540457",
            "extra": "mean: 16.55625552542394 msec\nrounds: 59"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 90.09067058424111,
            "unit": "iter/sec",
            "range": "stddev: 0.00041559699753076937",
            "extra": "mean: 11.099928477776505 msec\nrounds: 90"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 112.82496304206559,
            "unit": "iter/sec",
            "range": "stddev: 0.0001682911759918368",
            "extra": "mean: 8.86328675000018 msec\nrounds: 96"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 201.56501675686434,
            "unit": "iter/sec",
            "range": "stddev: 0.0012938073217867699",
            "extra": "mean: 4.961178363635587 msec\nrounds: 198"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 99.83529465533961,
            "unit": "iter/sec",
            "range": "stddev: 0.0010390578450375331",
            "extra": "mean: 10.01649770707133 msec\nrounds: 99"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 59565.11727695901,
            "unit": "iter/sec",
            "range": "stddev: 0.0000027750964728744944",
            "extra": "mean: 16.788349384931376 usec\nrounds: 25688"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 67907.4530395642,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010783837587223976",
            "extra": "mean: 14.725924110529967 usec\nrounds: 24931"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 106463.37872978066,
            "unit": "iter/sec",
            "range": "stddev: 7.591664744891604e-7",
            "extra": "mean: 9.392901220410671 usec\nrounds: 17453"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 67973.3993889246,
            "unit": "iter/sec",
            "range": "stddev: 0.000004840866203974761",
            "extra": "mean: 14.711637331513794 usec\nrounds: 16249"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 154528.682966959,
            "unit": "iter/sec",
            "range": "stddev: 6.09065135114886e-7",
            "extra": "mean: 6.471290512543991 usec\nrounds: 35995"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 147477.5173473658,
            "unit": "iter/sec",
            "range": "stddev: 0.000001807982257256167",
            "extra": "mean: 6.780694562715066 usec\nrounds: 33362"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 67853.25138505739,
            "unit": "iter/sec",
            "range": "stddev: 0.000005881636883229671",
            "extra": "mean: 14.737687282296093 usec\nrounds: 11771"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 60403.242450433674,
            "unit": "iter/sec",
            "range": "stddev: 0.000004875222082221373",
            "extra": "mean: 16.55540264780637 usec\nrounds: 14427"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6766.124186814131,
            "unit": "iter/sec",
            "range": "stddev: 0.000025342033595516515",
            "extra": "mean: 147.7950998813777 usec\nrounds: 3374"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2334.5888589575684,
            "unit": "iter/sec",
            "range": "stddev: 0.00013603959929614915",
            "extra": "mean: 428.34094584282224 usec\nrounds: 1311"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 2035.8384625896274,
            "unit": "iter/sec",
            "range": "stddev: 0.0006778190149896738",
            "extra": "mean: 491.1981075001304 usec\nrounds: 1600"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 12932.48678102542,
            "unit": "iter/sec",
            "range": "stddev: 0.0004265043847661114",
            "extra": "mean: 77.32464891958773 usec\nrounds: 16059"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 156353.0783901448,
            "unit": "iter/sec",
            "range": "stddev: 0.000002395063035802975",
            "extra": "mean: 6.395780692623904 usec\nrounds: 30610"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 22457.511073850514,
            "unit": "iter/sec",
            "range": "stddev: 0.000002032270799891628",
            "extra": "mean: 44.52853197807829 usec\nrounds: 6395"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 168687.88656785098,
            "unit": "iter/sec",
            "range": "stddev: 5.833242239267588e-7",
            "extra": "mean: 5.928107941513465 usec\nrounds: 28710"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 27714.336573410215,
            "unit": "iter/sec",
            "range": "stddev: 0.0000027916172860762223",
            "extra": "mean: 36.08240801114552 usec\nrounds: 12208"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 155.48572492644044,
            "unit": "iter/sec",
            "range": "stddev: 0.003243091892021941",
            "extra": "mean: 6.431458582278825 msec\nrounds: 158"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 116.46063420067503,
            "unit": "iter/sec",
            "range": "stddev: 0.00013782713623894884",
            "extra": "mean: 8.586592429823844 msec\nrounds: 114"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1206.64825028108,
            "unit": "iter/sec",
            "range": "stddev: 0.0007606263577156736",
            "extra": "mean: 828.7419301913853 usec\nrounds: 1103"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 352.7117210023567,
            "unit": "iter/sec",
            "range": "stddev: 0.0037514036664170396",
            "extra": "mean: 2.8351765491607193 msec\nrounds: 417"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 167.22181355836224,
            "unit": "iter/sec",
            "range": "stddev: 0.001954412996079463",
            "extra": "mean: 5.980081059526299 msec\nrounds: 168"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1107.9637074238244,
            "unit": "iter/sec",
            "range": "stddev: 0.0015011744037527173",
            "extra": "mean: 902.5566390844555 usec\nrounds: 1136"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 93313.80220487465,
            "unit": "iter/sec",
            "range": "stddev: 0.000001009738413577053",
            "extra": "mean: 10.716528277397323 usec\nrounds: 29299"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 25.062280092930614,
            "unit": "iter/sec",
            "range": "stddev: 0.0007421956068674316",
            "extra": "mean: 39.90059947826027 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 78.27023842375856,
            "unit": "iter/sec",
            "range": "stddev: 0.00046810141243000303",
            "extra": "mean: 12.77624829230691 msec\nrounds: 65"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 18.642642895327,
            "unit": "iter/sec",
            "range": "stddev: 0.008757931465345226",
            "extra": "mean: 53.640463190477234 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 33.82830469589825,
            "unit": "iter/sec",
            "range": "stddev: 0.008193369785512942",
            "extra": "mean: 29.56104389473742 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 19.886351000245448,
            "unit": "iter/sec",
            "range": "stddev: 0.005661152432086076",
            "extra": "mean: 50.28574623809353 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 21.633931618520887,
            "unit": "iter/sec",
            "range": "stddev: 0.005362351629939876",
            "extra": "mean: 46.223683130434615 msec\nrounds: 23"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "add56a37d4798b128eaddf2380d0191d4dfeef0f",
          "message": "refactor(typed): close P1 by removing the HIR merge linker\n\n`-t thir` now prints loaded units one by one with module headers instead\nof merging declarations and constructor ids. The artifact loader is the\nonly executable linker; load_typed_units owns the source graph walk.\n\nRetarget the old linker tests: missing exports, type-only exports and\ncycles stay in the unit loader, while function-collision coverage moves\nto the artifact linker. Mark OP 0027 implemented and record that enum\ntype names remain namespace-qualified until an explicit `import type`\nsyntax is designed.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-24T05:06:52+08:00",
          "tree_id": "393d3820556f65027acababdcdc570e62c4a446d",
          "url": "https://github.com/fyabc/oort-lang/commit/add56a37d4798b128eaddf2380d0191d4dfeef0f"
        },
        "date": 1795468113715,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 19.788019417257704,
            "unit": "iter/sec",
            "range": "stddev: 0.000773665465176091",
            "extra": "mean: 50.53562859999374 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.5753659020619386,
            "unit": "iter/sec",
            "range": "stddev: 0.0036190762903419707",
            "extra": "mean: 634.7731651999936 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.167213142047853,
            "unit": "iter/sec",
            "range": "stddev: 0.0005204466440004657",
            "extra": "mean: 39.734236538461246 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 22.34816750989577,
            "unit": "iter/sec",
            "range": "stddev: 0.00038226177900473664",
            "extra": "mean: 44.74639809090387 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 20.87986193066147,
            "unit": "iter/sec",
            "range": "stddev: 0.0005241171691569813",
            "extra": "mean: 47.89303699999707 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 100.97354280104335,
            "unit": "iter/sec",
            "range": "stddev: 0.00010734187777060201",
            "extra": "mean: 9.903584367346443 msec\nrounds: 98"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.32607769212074,
            "unit": "iter/sec",
            "range": "stddev: 0.0005369817898975459",
            "extra": "mean: 41.10814791666565 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 37.75836182036907,
            "unit": "iter/sec",
            "range": "stddev: 0.0003180520492600583",
            "extra": "mean: 26.48419983783675 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 63.798973762546275,
            "unit": "iter/sec",
            "range": "stddev: 0.000489903515020976",
            "extra": "mean: 15.674233314816394 msec\nrounds: 54"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 94.28004951545583,
            "unit": "iter/sec",
            "range": "stddev: 0.00226535842523964",
            "extra": "mean: 10.606697865979214 msec\nrounds: 97"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 43.470819394296655,
            "unit": "iter/sec",
            "range": "stddev: 0.000559847128486699",
            "extra": "mean: 23.003937214286772 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 30550.129072828,
            "unit": "iter/sec",
            "range": "stddev: 0.0000035140348238924893",
            "extra": "mean: 32.733085926285774 usec\nrounds: 14943"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 30445.215739517083,
            "unit": "iter/sec",
            "range": "stddev: 0.000002950895084823009",
            "extra": "mean: 32.84588319412125 usec\nrounds: 13775"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 41905.40687928017,
            "unit": "iter/sec",
            "range": "stddev: 0.0000030138917960799505",
            "extra": "mean: 23.86326907362503 usec\nrounds: 13212"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27579.529312534793,
            "unit": "iter/sec",
            "range": "stddev: 0.000011068111351650936",
            "extra": "mean: 36.258776887301835 usec\nrounds: 11353"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 74018.19423408281,
            "unit": "iter/sec",
            "range": "stddev: 0.000001546617165300215",
            "extra": "mean: 13.510191789298403 usec\nrounds: 24115"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 69844.43920650826,
            "unit": "iter/sec",
            "range": "stddev: 0.0000016970444280989898",
            "extra": "mean: 14.317532095050707 usec\nrounds: 21966"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27959.32552665993,
            "unit": "iter/sec",
            "range": "stddev: 0.000009576728805939668",
            "extra": "mean: 35.76624189472935 usec\nrounds: 9901"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23955.0517051415,
            "unit": "iter/sec",
            "range": "stddev: 0.000008441614057796103",
            "extra": "mean: 41.7448483229685 usec\nrounds: 9718"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3222.3848482345074,
            "unit": "iter/sec",
            "range": "stddev: 0.00004565590287900903",
            "extra": "mean: 310.3291652292506 usec\nrounds: 2203"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1217.5039517601601,
            "unit": "iter/sec",
            "range": "stddev: 0.0008174231503957541",
            "extra": "mean: 821.3525701943619 usec\nrounds: 926"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1073.2682091155125,
            "unit": "iter/sec",
            "range": "stddev: 0.00017503080036270781",
            "extra": "mean: 931.7335513218142 usec\nrounds: 945"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7140.145405345425,
            "unit": "iter/sec",
            "range": "stddev: 0.0005150630970687479",
            "extra": "mean: 140.05317024095282 usec\nrounds: 8952"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 82572.82162650005,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012639798101319446",
            "extra": "mean: 12.110522328076417 usec\nrounds: 19415"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 9951.79843448123,
            "unit": "iter/sec",
            "range": "stddev: 0.00000908453486925019",
            "extra": "mean: 100.48435029945702 usec\nrounds: 4676"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 84718.05364574437,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012912518468407675",
            "extra": "mean: 11.803859472286552 usec\nrounds: 22629"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 12996.448338799391,
            "unit": "iter/sec",
            "range": "stddev: 0.000009303364087951696",
            "extra": "mean: 76.9440984129961 usec\nrounds: 6869"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 77.72133907669829,
            "unit": "iter/sec",
            "range": "stddev: 0.0036515450063310793",
            "extra": "mean: 12.86647929487117 msec\nrounds: 78"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 53.761470289493786,
            "unit": "iter/sec",
            "range": "stddev: 0.003532868250280332",
            "extra": "mean: 18.600681763635148 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 615.0882124988944,
            "unit": "iter/sec",
            "range": "stddev: 0.00009421192883465495",
            "extra": "mean: 1.6257830660375359 msec\nrounds: 530"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 192.6730234991533,
            "unit": "iter/sec",
            "range": "stddev: 0.005338689936597152",
            "extra": "mean: 5.190140175510322 msec\nrounds: 245"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 86.91763905859614,
            "unit": "iter/sec",
            "range": "stddev: 0.0027424664462614764",
            "extra": "mean: 11.505144534883684 msec\nrounds: 86"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 583.6108064279143,
            "unit": "iter/sec",
            "range": "stddev: 0.00155127522138996",
            "extra": "mean: 1.7134706708408367 msec\nrounds: 559"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 43276.93972475111,
            "unit": "iter/sec",
            "range": "stddev: 0.000002344271961949074",
            "extra": "mean: 23.106994310599934 usec\nrounds: 19158"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 11.812520425660372,
            "unit": "iter/sec",
            "range": "stddev: 0.0028100378609895193",
            "extra": "mean: 84.65593827272434 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 40.05023260374468,
            "unit": "iter/sec",
            "range": "stddev: 0.0008221666520694794",
            "extra": "mean: 24.968643999997653 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.846599845621006,
            "unit": "iter/sec",
            "range": "stddev: 0.0051169826736483124",
            "extra": "mean: 101.55789975000573 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 18.518992296071303,
            "unit": "iter/sec",
            "range": "stddev: 0.007827291327083553",
            "extra": "mean: 53.99861850000036 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.659127030704996,
            "unit": "iter/sec",
            "range": "stddev: 0.009205213535831966",
            "extra": "mean: 115.48508255555451 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.277505070111012,
            "unit": "iter/sec",
            "range": "stddev: 0.0012463936592572258",
            "extra": "mean: 88.67209491666017 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "89b0f5e3a9b4c76bf91bdf93ed4c2f67b1e1edb1",
          "message": "feat(core): add collection membership, writes, slices and set algebra\n\nImplement OP 0031 C1-C4 for oort-core:\n\n- in/!in over List, Tuple, Set, Dict keys and String substrings;\n- List/Dict subscript assignment with negative indices and no growth;\n- List/Tuple/String slice reads with Python clamping; Tuple slices require\n  integer-literal bounds so the result type stays static; steps rejected;\n- Set | & - ^ producing new sets with key equality.\n\nTyped HIR gains a Slice instruction, validation and lowering; typed bytecode\nadds CONTAINS, SLICE and four set opcodes. Python and Rust VMs implement the\nsame semantics, including dict SET_ITEM and snapshot iterators.\n\nBump kind=1 to v7, module artifacts to v9 and linked bundles to v2; caches\nfollow the artifact version directory. Add cross-target integration tests,\na serialization round-trip, a Rust differential program, and example 08_21;\nupdate specs, proposal status and version documentation.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-24T05:35:19+08:00",
          "tree_id": "d5b4344fbf61dee359243b5676e5d00fc4a14ed7",
          "url": "https://github.com/fyabc/oort-lang/commit/89b0f5e3a9b4c76bf91bdf93ed4c2f67b1e1edb1"
        },
        "date": 1795469828478,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 32.247908802583154,
            "unit": "iter/sec",
            "range": "stddev: 0.00047774949296760095",
            "extra": "mean: 31.00976271428481 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 3.3412969024069428,
            "unit": "iter/sec",
            "range": "stddev: 0.01646286410342685",
            "extra": "mean: 299.2849869999993 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 56.01702505276279,
            "unit": "iter/sec",
            "range": "stddev: 0.002664332254557257",
            "extra": "mean: 17.851715600000063 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 53.10035511679432,
            "unit": "iter/sec",
            "range": "stddev: 0.0003482618402432503",
            "extra": "mean: 18.832265769230702 msec\nrounds: 52"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 50.546437468537015,
            "unit": "iter/sec",
            "range": "stddev: 0.0005042167685590788",
            "extra": "mean: 19.78378793999987 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 200.3301061748429,
            "unit": "iter/sec",
            "range": "stddev: 0.0002294102623610943",
            "extra": "mean: 4.991760944444496 msec\nrounds: 198"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 56.414028223253105,
            "unit": "iter/sec",
            "range": "stddev: 0.0014592346309426389",
            "extra": "mean: 17.7260874909091 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 85.77312471964719,
            "unit": "iter/sec",
            "range": "stddev: 0.00011515325472034388",
            "extra": "mean: 11.658663518072112 msec\nrounds: 83"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 110.2172894515138,
            "unit": "iter/sec",
            "range": "stddev: 0.00013573953778338798",
            "extra": "mean: 9.072986688172136 msec\nrounds: 93"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 192.71020890857167,
            "unit": "iter/sec",
            "range": "stddev: 0.0017911979780438226",
            "extra": "mean: 5.18913868478257 msec\nrounds: 184"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 97.52217044898778,
            "unit": "iter/sec",
            "range": "stddev: 0.00025897441165803685",
            "extra": "mean: 10.254078589474004 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 58057.68704819573,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013734441384808958",
            "extra": "mean: 17.224247999577813 usec\nrounds: 19621"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 64953.6239420852,
            "unit": "iter/sec",
            "range": "stddev: 0.000001278344862396018",
            "extra": "mean: 15.395599803509548 usec\nrounds: 17299"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 102554.60355336749,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010706504214670637",
            "extra": "mean: 9.750903083347389 usec\nrounds: 13362"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 68067.73539016534,
            "unit": "iter/sec",
            "range": "stddev: 0.000007320160382816211",
            "extra": "mean: 14.691248273032503 usec\nrounds: 12015"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 145271.39901454476,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012998705404362973",
            "extra": "mean: 6.88366744440782 usec\nrounds: 25286"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 136626.28313946995,
            "unit": "iter/sec",
            "range": "stddev: 0.00000195269518857805",
            "extra": "mean: 7.319235926071316 usec\nrounds: 22897"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 65713.37931299598,
            "unit": "iter/sec",
            "range": "stddev: 0.000004275100604279",
            "extra": "mean: 15.2176012016815 usec\nrounds: 11151"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 56820.527177153606,
            "unit": "iter/sec",
            "range": "stddev: 0.000005316255037944677",
            "extra": "mean: 17.599273531592292 usec\nrounds: 10624"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6407.985930032357,
            "unit": "iter/sec",
            "range": "stddev: 0.00002975324000296954",
            "extra": "mean: 156.0552739844968 usec\nrounds: 2314"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2404.249931478734,
            "unit": "iter/sec",
            "range": "stddev: 0.00012023123448163973",
            "extra": "mean: 415.93013559324504 usec\nrounds: 1416"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1843.4617063597295,
            "unit": "iter/sec",
            "range": "stddev: 0.0012504508230131812",
            "extra": "mean: 542.4577014809234 usec\nrounds: 1283"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 11956.796767391806,
            "unit": "iter/sec",
            "range": "stddev: 0.0007715493176589232",
            "extra": "mean: 83.63443984656224 usec\nrounds: 14596"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 161987.89208725252,
            "unit": "iter/sec",
            "range": "stddev: 6.314231885838445e-7",
            "extra": "mean: 6.173300899930001 usec\nrounds: 21223"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 21653.399192214652,
            "unit": "iter/sec",
            "range": "stddev: 0.000007801940947428645",
            "extra": "mean: 46.18212554634581 usec\nrounds: 5034"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 169795.40353726142,
            "unit": "iter/sec",
            "range": "stddev: 0.000001160507806755997",
            "extra": "mean: 5.8894409340153375 usec\nrounds: 24625"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 27283.031371922203,
            "unit": "iter/sec",
            "range": "stddev: 0.000003582449799191873",
            "extra": "mean: 36.65281860977994 usec\nrounds: 9135"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 151.96176368495466,
            "unit": "iter/sec",
            "range": "stddev: 0.0042989515337682185",
            "extra": "mean: 6.580602749999587 msec\nrounds: 160"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 112.51952704166007,
            "unit": "iter/sec",
            "range": "stddev: 0.0037446982836562798",
            "extra": "mean: 8.887346279279617 msec\nrounds: 111"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1234.2430735030289,
            "unit": "iter/sec",
            "range": "stddev: 0.00007573690585352539",
            "extra": "mean: 810.2131755633839 usec\nrounds: 843"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 220.36114253112086,
            "unit": "iter/sec",
            "range": "stddev: 0.009763463401672157",
            "extra": "mean: 4.5380051515151925 msec\nrounds: 396"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 176.09877952444458,
            "unit": "iter/sec",
            "range": "stddev: 0.00017155943610508044",
            "extra": "mean: 5.678631065476455 msec\nrounds: 168"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1076.6280024968962,
            "unit": "iter/sec",
            "range": "stddev: 0.002277754232989176",
            "extra": "mean: 928.8259247212761 usec\nrounds: 1076"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 98881.86132758106,
            "unit": "iter/sec",
            "range": "stddev: 8.769878094902758e-7",
            "extra": "mean: 10.113078238759554 usec\nrounds: 23211"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 24.86119531100156,
            "unit": "iter/sec",
            "range": "stddev: 0.001156830688304421",
            "extra": "mean: 40.22332745833346 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 77.28560061599265,
            "unit": "iter/sec",
            "range": "stddev: 0.00027340293832198327",
            "extra": "mean: 12.939020878788005 msec\nrounds: 66"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 18.98642364295163,
            "unit": "iter/sec",
            "range": "stddev: 0.01311955896405982",
            "extra": "mean: 52.669213476189974 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 31.370572636957224,
            "unit": "iter/sec",
            "range": "stddev: 0.013432773400631532",
            "extra": "mean: 31.877008162162593 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 19.387469178321197,
            "unit": "iter/sec",
            "range": "stddev: 0.008039354339342641",
            "extra": "mean: 51.579708047618006 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 21.04923915906215,
            "unit": "iter/sec",
            "range": "stddev: 0.01026270719300391",
            "extra": "mean: 47.50765538095368 msec\nrounds: 21"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "71bd690dbf99ae2d72d24035bff8c0a464f52e71",
          "message": "test(cache): keep options before positionals for Python 3.11 argparse\n\nPython 3.11's argparse rejects an interspersed option that follows the\nfirst positional when a trailing nargs=\"*\" is present. The cache\nprecedence test built argv as file-option-file; move all options first so\nthe test passes on every supported interpreter.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-24T06:50:34+08:00",
          "tree_id": "2a211620d4f01b3ed8f5590552dd4d1532098a32",
          "url": "https://github.com/fyabc/oort-lang/commit/71bd690dbf99ae2d72d24035bff8c0a464f52e71"
        },
        "date": 1795474291451,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 19.847142153835758,
            "unit": "iter/sec",
            "range": "stddev: 0.0005506177521062695",
            "extra": "mean: 50.385087799995176 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.559085669619098,
            "unit": "iter/sec",
            "range": "stddev: 0.0019151262365244117",
            "extra": "mean: 641.4015724000024 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 24.57411367838976,
            "unit": "iter/sec",
            "range": "stddev: 0.0008056137872378811",
            "extra": "mean: 40.69322755999906 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.452461572356743,
            "unit": "iter/sec",
            "range": "stddev: 0.000752446214600379",
            "extra": "mean: 46.614697181818144 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 20.763888590339253,
            "unit": "iter/sec",
            "range": "stddev: 0.0005674712352390328",
            "extra": "mean: 48.16053580952398 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 99.11459113311679,
            "unit": "iter/sec",
            "range": "stddev: 0.00016674663207956754",
            "extra": "mean: 10.089331838709203 msec\nrounds: 93"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.177774363517756,
            "unit": "iter/sec",
            "range": "stddev: 0.0004167872151812828",
            "extra": "mean: 41.36029995833349 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 38.21015385930022,
            "unit": "iter/sec",
            "range": "stddev: 0.00019273225695297087",
            "extra": "mean: 26.171053999998573 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 63.704996735819,
            "unit": "iter/sec",
            "range": "stddev: 0.0005142459481994969",
            "extra": "mean: 15.697355800000166 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 97.89838537966928,
            "unit": "iter/sec",
            "range": "stddev: 0.0023646451393104593",
            "extra": "mean: 10.214673062500493 msec\nrounds: 96"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 42.9568893239889,
            "unit": "iter/sec",
            "range": "stddev: 0.0003493949161548474",
            "extra": "mean: 23.279153023809823 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29484.624835840175,
            "unit": "iter/sec",
            "range": "stddev: 0.0000032006549161004374",
            "extra": "mean: 33.915981823327975 usec\nrounds: 13974"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 30905.10045201965,
            "unit": "iter/sec",
            "range": "stddev: 0.0000034022417919757153",
            "extra": "mean: 32.35711857829118 usec\nrounds: 13645"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 41934.26859106807,
            "unit": "iter/sec",
            "range": "stddev: 0.0000024370317994977568",
            "extra": "mean: 23.846844921792638 usec\nrounds: 13361"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27507.38198375483,
            "unit": "iter/sec",
            "range": "stddev: 0.000011830589016178192",
            "extra": "mean: 36.35387768238268 usec\nrounds: 11184"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 73286.10483304187,
            "unit": "iter/sec",
            "range": "stddev: 0.000001771328087441283",
            "extra": "mean: 13.64515145508373 usec\nrounds: 23710"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 68715.90804760608,
            "unit": "iter/sec",
            "range": "stddev: 0.0000016042422939481",
            "extra": "mean: 14.552670966775326 usec\nrounds: 20387"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27050.42553940998,
            "unit": "iter/sec",
            "range": "stddev: 0.000009796003954564285",
            "extra": "mean: 36.96799514458994 usec\nrounds: 9474"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23422.80828531388,
            "unit": "iter/sec",
            "range": "stddev: 0.000010244304092495205",
            "extra": "mean: 42.69342889285401 usec\nrounds: 8888"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3209.5544526682916,
            "unit": "iter/sec",
            "range": "stddev: 0.00004573509398746961",
            "extra": "mean: 311.5697255638212 usec\nrounds: 1596"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1257.1047929291105,
            "unit": "iter/sec",
            "range": "stddev: 0.0001502009348499459",
            "extra": "mean: 795.4786312364264 usec\nrounds: 922"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1044.784640724281,
            "unit": "iter/sec",
            "range": "stddev: 0.0009643574620265353",
            "extra": "mean: 957.1350506327938 usec\nrounds: 869"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6941.4783173772,
            "unit": "iter/sec",
            "range": "stddev: 0.0005841432691273427",
            "extra": "mean: 144.0615318925097 usec\nrounds: 8513"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 82529.62647414874,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011717693617581712",
            "extra": "mean: 12.116860850124363 usec\nrounds: 20539"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 9834.997669770335,
            "unit": "iter/sec",
            "range": "stddev: 0.000008483124386612379",
            "extra": "mean: 101.67770583959394 usec\nrounds: 4127"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 84986.58652949463,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012436410032352607",
            "extra": "mean: 11.766562711080878 usec\nrounds: 24286"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 13247.02230416327,
            "unit": "iter/sec",
            "range": "stddev: 0.000004116057678158805",
            "extra": "mean: 75.48866281335695 usec\nrounds: 6661"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 76.6417248408898,
            "unit": "iter/sec",
            "range": "stddev: 0.0040073853789158575",
            "extra": "mean: 13.047723052632572 msec\nrounds: 76"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 54.1435806441146,
            "unit": "iter/sec",
            "range": "stddev: 0.0008834192001641556",
            "extra": "mean: 18.469410188679493 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 588.1793103980275,
            "unit": "iter/sec",
            "range": "stddev: 0.0016218937624155408",
            "extra": "mean: 1.700161808349377 msec\nrounds: 527"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 166.83340490941134,
            "unit": "iter/sec",
            "range": "stddev: 0.007862009560415998",
            "extra": "mean: 5.994003422414047 msec\nrounds: 232"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 89.14340012474722,
            "unit": "iter/sec",
            "range": "stddev: 0.00010236805830052338",
            "extra": "mean: 11.217880388235143 msec\nrounds: 85"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 554.1981190254039,
            "unit": "iter/sec",
            "range": "stddev: 0.002271917880477148",
            "extra": "mean: 1.8044088669203167 msec\nrounds: 526"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 43192.71278517243,
            "unit": "iter/sec",
            "range": "stddev: 0.000002470443014449471",
            "extra": "mean: 23.1520535645376 usec\nrounds: 15570"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.489236684757294,
            "unit": "iter/sec",
            "range": "stddev: 0.0011348367347559622",
            "extra": "mean: 80.06894458333609 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 41.31012276523176,
            "unit": "iter/sec",
            "range": "stddev: 0.0004407288959733236",
            "extra": "mean: 24.207141810811553 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.615595150689447,
            "unit": "iter/sec",
            "range": "stddev: 0.009194322119916325",
            "extra": "mean: 103.99772290000158 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 17.838648671663538,
            "unit": "iter/sec",
            "range": "stddev: 0.010348260490959453",
            "extra": "mean: 56.05805789473768 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.366706350915385,
            "unit": "iter/sec",
            "range": "stddev: 0.009158321216868498",
            "extra": "mean: 119.52134544444624 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.328280606766567,
            "unit": "iter/sec",
            "range": "stddev: 0.0008574444586398742",
            "extra": "mean: 88.27464950000301 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "493c5e824d6c056cbe6b47778038d889275427c7",
          "message": "docs: escape set-operator pipes in Markdown tables\n\nMarkdown tables treat `|` inside code spans as cell separators, so the\nSet operator column broke MD056. Describe the operators in prose instead.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-24T06:53:08+08:00",
          "tree_id": "8d1c912529a90919821989c97bc9072635f93afc",
          "url": "https://github.com/fyabc/oort-lang/commit/493c5e824d6c056cbe6b47778038d889275427c7"
        },
        "date": 1795474446523,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 19.583279714312994,
            "unit": "iter/sec",
            "range": "stddev: 0.0005483092866576215",
            "extra": "mean: 51.06396960000126 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.5421207927623053,
            "unit": "iter/sec",
            "range": "stddev: 0.018516943235791648",
            "extra": "mean: 648.4576335999997 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.22755125090567,
            "unit": "iter/sec",
            "range": "stddev: 0.00038618400185129746",
            "extra": "mean: 39.6392019999999 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.552568674321037,
            "unit": "iter/sec",
            "range": "stddev: 0.0004115409006096825",
            "extra": "mean: 46.39818181818194 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 20.52248830374262,
            "unit": "iter/sec",
            "range": "stddev: 0.0006482628092512314",
            "extra": "mean: 48.72703471428624 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 99.18049737841861,
            "unit": "iter/sec",
            "range": "stddev: 0.00041381419877880546",
            "extra": "mean: 10.082627395833136 msec\nrounds: 96"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.135410805176488,
            "unit": "iter/sec",
            "range": "stddev: 0.0005461380808444456",
            "extra": "mean: 41.43289741666726 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 37.771147069925085,
            "unit": "iter/sec",
            "range": "stddev: 0.0004424037562928631",
            "extra": "mean: 26.475235135134152 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 63.03088392293062,
            "unit": "iter/sec",
            "range": "stddev: 0.0004953186747883658",
            "extra": "mean: 15.865238399999658 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 97.93763791524505,
            "unit": "iter/sec",
            "range": "stddev: 0.0023797057849657445",
            "extra": "mean: 10.210579112244845 msec\nrounds: 98"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 42.39152759780179,
            "unit": "iter/sec",
            "range": "stddev: 0.000301471454458339",
            "extra": "mean: 23.589619357143782 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 30749.451643055643,
            "unit": "iter/sec",
            "range": "stddev: 0.0000028261734566679875",
            "extra": "mean: 32.520905140298225 usec\nrounds: 14221"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 31049.948822480663,
            "unit": "iter/sec",
            "range": "stddev: 0.0000027785026871566213",
            "extra": "mean: 32.2061722457972 usec\nrounds: 14160"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 41244.28844445376,
            "unit": "iter/sec",
            "range": "stddev: 0.0000026294254432772697",
            "extra": "mean: 24.245781360654625 usec\nrounds: 12994"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27470.999579110707,
            "unit": "iter/sec",
            "range": "stddev: 0.000010766772645777794",
            "extra": "mean: 36.402024510255266 usec\nrounds: 10975"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 73718.28832795296,
            "unit": "iter/sec",
            "range": "stddev: 0.000001535265578995354",
            "extra": "mean: 13.565154898215587 usec\nrounds: 24713"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 69946.10242282148,
            "unit": "iter/sec",
            "range": "stddev: 0.0000016395027299290585",
            "extra": "mean: 14.296722267025528 usec\nrounds: 21085"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27449.76798711745,
            "unit": "iter/sec",
            "range": "stddev: 0.000008308132257254753",
            "extra": "mean: 36.430180410607235 usec\nrounds: 8719"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23160.217145815703,
            "unit": "iter/sec",
            "range": "stddev: 0.000010328793396951128",
            "extra": "mean: 43.17748809106772 usec\nrounds: 8523"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3209.711228207773,
            "unit": "iter/sec",
            "range": "stddev: 0.00005022220345101712",
            "extra": "mean: 311.55450721290475 usec\nrounds: 1733"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1202.6023206560624,
            "unit": "iter/sec",
            "range": "stddev: 0.0009814234195946246",
            "extra": "mean: 831.5300767542709 usec\nrounds: 912"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1067.3974747492337,
            "unit": "iter/sec",
            "range": "stddev: 0.00018583129076371323",
            "extra": "mean: 936.8581279761154 usec\nrounds: 1008"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7007.807704346137,
            "unit": "iter/sec",
            "range": "stddev: 0.0005416802544755869",
            "extra": "mean: 142.6979794807747 usec\nrounds: 8821"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 81174.57630107732,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013050978201080066",
            "extra": "mean: 12.319128051755884 usec\nrounds: 20234"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 9904.997365699874,
            "unit": "iter/sec",
            "range": "stddev: 0.000012070211371517324",
            "extra": "mean: 100.9591384105675 usec\nrounds: 4530"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 83703.56956245366,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015132177519715812",
            "extra": "mean: 11.94692180067507 usec\nrounds: 24591"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 12690.34643742751,
            "unit": "iter/sec",
            "range": "stddev: 0.000012911811815342732",
            "extra": "mean: 78.8000552176188 usec\nrounds: 6411"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 80.01710362472778,
            "unit": "iter/sec",
            "range": "stddev: 0.00033285331532169495",
            "extra": "mean: 12.497328129869587 msec\nrounds: 77"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 52.8994198467722,
            "unit": "iter/sec",
            "range": "stddev: 0.004025116281365088",
            "extra": "mean: 18.90379900000014 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 596.5218295661002,
            "unit": "iter/sec",
            "range": "stddev: 0.00008049245608429028",
            "extra": "mean: 1.6763845855018966 msec\nrounds: 538"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 167.0557219982419,
            "unit": "iter/sec",
            "range": "stddev: 0.008011974786258603",
            "extra": "mean: 5.9860266265559225 msec\nrounds: 241"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 88.7088119950372,
            "unit": "iter/sec",
            "range": "stddev: 0.0002662694776838755",
            "extra": "mean: 11.272837247058893 msec\nrounds: 85"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 565.9784874819967,
            "unit": "iter/sec",
            "range": "stddev: 0.0024919447098516972",
            "extra": "mean: 1.7668516067614835 msec\nrounds: 562"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 43307.07244172539,
            "unit": "iter/sec",
            "range": "stddev: 0.000002236353088763916",
            "extra": "mean: 23.090916647520203 usec\nrounds: 13053"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.205880628710783,
            "unit": "iter/sec",
            "range": "stddev: 0.0006205683113388336",
            "extra": "mean: 81.92772241666783 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 39.91990567706787,
            "unit": "iter/sec",
            "range": "stddev: 0.0002749507242357553",
            "extra": "mean: 25.05015938888988 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.66436763569934,
            "unit": "iter/sec",
            "range": "stddev: 0.009356263927076003",
            "extra": "mean: 103.47288489999968 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 17.912125261132385,
            "unit": "iter/sec",
            "range": "stddev: 0.009967326353830025",
            "extra": "mean: 55.82810445000099 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.361000068359443,
            "unit": "iter/sec",
            "range": "stddev: 0.012223783572526311",
            "extra": "mean: 119.60291733333467 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 10.515852154311697,
            "unit": "iter/sec",
            "range": "stddev: 0.00034633576530598105",
            "extra": "mean: 95.09452827272598 msec\nrounds: 11"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "f46e958d7be804f12fad789112a53baf3161f8d9",
          "message": "feat(rust): use arbitrary-precision Int in the typed VM\n\nReplace TypedValue::Int(i64) with BigInt (num-bigint) so typed arithmetic,\nfloor division/modulo, unary ops, lengths and ADT tags follow OP 0029 D1\nwithout overflow. Mixed Int/Float comparisons use BigRational and stay\nexact; TO_FLOAT reports values too large for f64.\n\nConstants remain i64-encoded and the dynamic kind=0 VM stays an i64\nspike; both limitations are documented. Add a typed_big_int differential\nprogram covering 2^100, floor division/modulo and exact mixed comparison.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-24T07:50:19+08:00",
          "tree_id": "510393873515d56544ec64cd39f9e304bc4c28b5",
          "url": "https://github.com/fyabc/oort-lang/commit/f46e958d7be804f12fad789112a53baf3161f8d9"
        },
        "date": 1795551391540,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 24.353203630089084,
            "unit": "iter/sec",
            "range": "stddev: 0.0014500015014013662",
            "extra": "mean: 41.062359399995785 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.7765345093431018,
            "unit": "iter/sec",
            "range": "stddev: 0.020688212565053363",
            "extra": "mean: 562.8936531999955 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 28.992190547588088,
            "unit": "iter/sec",
            "range": "stddev: 0.000335717449830969",
            "extra": "mean: 34.492047034479484 msec\nrounds: 29"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 24.78648778142132,
            "unit": "iter/sec",
            "range": "stddev: 0.00021984938654160676",
            "extra": "mean: 40.344562279999536 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 23.422421015898003,
            "unit": "iter/sec",
            "range": "stddev: 0.000281240686210534",
            "extra": "mean: 42.69413479167028 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 117.35507163914392,
            "unit": "iter/sec",
            "range": "stddev: 0.00020289411951028764",
            "extra": "mean: 8.521148562500207 msec\nrounds: 112"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 28.240996805521416,
            "unit": "iter/sec",
            "range": "stddev: 0.00035715469362015913",
            "extra": "mean: 35.40951499999778 msec\nrounds: 28"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 42.797409517387514,
            "unit": "iter/sec",
            "range": "stddev: 0.0008080444136394358",
            "extra": "mean: 23.365900209304144 msec\nrounds: 43"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 96.77389334730385,
            "unit": "iter/sec",
            "range": "stddev: 0.00016909654122976078",
            "extra": "mean: 10.333365388237326 msec\nrounds: 85"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 113.60295427497527,
            "unit": "iter/sec",
            "range": "stddev: 0.003065821135446779",
            "extra": "mean: 8.802587981818728 msec\nrounds: 110"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 49.907536108222814,
            "unit": "iter/sec",
            "range": "stddev: 0.0002671523981745175",
            "extra": "mean: 20.037054079999734 msec\nrounds: 50"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 34855.67088040975,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018813108617699938",
            "extra": "mean: 28.68973612446057 usec\nrounds: 14450"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 37394.22342177645,
            "unit": "iter/sec",
            "range": "stddev: 0.000001915305061713279",
            "extra": "mean: 26.74209833751092 usec\nrounds: 14135"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 47080.167696858574,
            "unit": "iter/sec",
            "range": "stddev: 0.000001666052139746262",
            "extra": "mean: 21.240366143953327 usec\nrounds: 11419"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 31245.702954862354,
            "unit": "iter/sec",
            "range": "stddev: 0.000013667162610318046",
            "extra": "mean: 32.00440077935207 usec\nrounds: 10265"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 85878.22432647498,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010921738485179804",
            "extra": "mean: 11.644395396420823 usec\nrounds: 23460"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 80504.02151286292,
            "unit": "iter/sec",
            "range": "stddev: 0.000001183372244649606",
            "extra": "mean: 12.421739699553024 usec\nrounds: 20630"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 31376.28549710087,
            "unit": "iter/sec",
            "range": "stddev: 0.000006640622339464399",
            "extra": "mean: 31.871204132573265 usec\nrounds: 6824"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 26218.824210785406,
            "unit": "iter/sec",
            "range": "stddev: 0.00000763679032891285",
            "extra": "mean: 38.14053566859184 usec\nrounds: 9420"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3698.262828001414,
            "unit": "iter/sec",
            "range": "stddev: 0.00004263370721648827",
            "extra": "mean: 270.39722337430845 usec\nrounds: 2122"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1262.3499232456802,
            "unit": "iter/sec",
            "range": "stddev: 0.0010345812130022457",
            "extra": "mean: 792.173375690362 usec\nrounds: 905"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1087.0102375431275,
            "unit": "iter/sec",
            "range": "stddev: 0.00018903373262530845",
            "extra": "mean: 919.9545371902027 usec\nrounds: 847"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7491.660641238862,
            "unit": "iter/sec",
            "range": "stddev: 0.000710500262254679",
            "extra": "mean: 133.48175363087915 usec\nrounds: 7505"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 88399.28701687296,
            "unit": "iter/sec",
            "range": "stddev: 8.532571527181456e-7",
            "extra": "mean: 11.312308433088695 usec\nrounds: 20562"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 10986.814395222713,
            "unit": "iter/sec",
            "range": "stddev: 0.00000322180736504598",
            "extra": "mean: 91.01819362988603 usec\nrounds: 4364"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 89489.26937506323,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011145153293026469",
            "extra": "mean: 11.174524129913799 usec\nrounds: 26005"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 14429.834772056533,
            "unit": "iter/sec",
            "range": "stddev: 0.000004505513644229292",
            "extra": "mean: 69.30086281628854 usec\nrounds: 7151"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 89.99821781804901,
            "unit": "iter/sec",
            "range": "stddev: 0.0038677221076282523",
            "extra": "mean: 11.11133113793117 msec\nrounds: 87"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 64.02839642437652,
            "unit": "iter/sec",
            "range": "stddev: 0.0005649368521762834",
            "extra": "mean: 15.618070353848276 msec\nrounds: 65"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 676.4218445680108,
            "unit": "iter/sec",
            "range": "stddev: 0.001472196143675958",
            "extra": "mean: 1.4783673945932938 msec\nrounds: 555"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 170.4466191758301,
            "unit": "iter/sec",
            "range": "stddev: 0.008983945957496638",
            "extra": "mean: 5.866939484252341 msec\nrounds: 254"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 96.57998754971094,
            "unit": "iter/sec",
            "range": "stddev: 0.003852908992315445",
            "extra": "mean: 10.354111916666872 msec\nrounds: 96"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 626.4469840219687,
            "unit": "iter/sec",
            "range": "stddev: 0.0025683467391438507",
            "extra": "mean: 1.5963042771468292 msec\nrounds: 617"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 49048.064298475,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015168591147706051",
            "extra": "mean: 20.388164432232077 usec\nrounds: 16037"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 16.062802183348804,
            "unit": "iter/sec",
            "range": "stddev: 0.0003935979135333117",
            "extra": "mean: 62.25563812499857 msec\nrounds: 16"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 51.0975816528925,
            "unit": "iter/sec",
            "range": "stddev: 0.0007974890125452854",
            "extra": "mean: 19.570397808511405 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 10.822434280726926,
            "unit": "iter/sec",
            "range": "stddev: 0.01394195906737407",
            "extra": "mean: 92.40065350000275 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 21.54556509830561,
            "unit": "iter/sec",
            "range": "stddev: 0.009976877089782296",
            "extra": "mean: 46.41326395651801 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 10.01879591691558,
            "unit": "iter/sec",
            "range": "stddev: 0.0006389290412856661",
            "extra": "mean: 99.8123934545483 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 13.559454870590425,
            "unit": "iter/sec",
            "range": "stddev: 0.0104448949668375",
            "extra": "mean: 73.74927750000738 msec\nrounds: 14"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "e7c0c1c7b2f65b84eebb0db9f95bd2c0e7888bc7",
          "message": "docs(examples): trim redundant annotations in the function values example\n\nDrop the noise annotations (var total, table subscript result) and omit\nthe lambda return type in with_lambda so the example demonstrates\nexpected-type pushdown from the val annotation; keep parameter and\ncontainer annotations, which are the point of the example.\n\nOutputs are unchanged on eval/vm/tvm.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-25T04:53:38+08:00",
          "tree_id": "12df2de873c75e1bd02fbe4a7c94762822b954a7",
          "url": "https://github.com/fyabc/oort-lang/commit/e7c0c1c7b2f65b84eebb0db9f95bd2c0e7888bc7"
        },
        "date": 1795553757965,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 19.64341906390542,
            "unit": "iter/sec",
            "range": "stddev: 0.0005098327042567199",
            "extra": "mean: 50.90763460000147 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.548643927080259,
            "unit": "iter/sec",
            "range": "stddev: 0.014305935293706214",
            "extra": "mean: 645.7262270000008 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.226455738404038,
            "unit": "iter/sec",
            "range": "stddev: 0.0006370266876333703",
            "extra": "mean: 39.64092341666644 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.66679713853818,
            "unit": "iter/sec",
            "range": "stddev: 0.0012198018806354027",
            "extra": "mean: 46.153568227272764 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 20.254683431132513,
            "unit": "iter/sec",
            "range": "stddev: 0.0017759344892173481",
            "extra": "mean: 49.37129742857138 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 98.7211748476318,
            "unit": "iter/sec",
            "range": "stddev: 0.0004439856816233661",
            "extra": "mean: 10.129539093749843 msec\nrounds: 96"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 23.727942153997915,
            "unit": "iter/sec",
            "range": "stddev: 0.0005614391597961122",
            "extra": "mean: 42.14440483333318 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 37.81929896512816,
            "unit": "iter/sec",
            "range": "stddev: 0.00046482882983384907",
            "extra": "mean: 26.441526611111026 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 63.04211028196351,
            "unit": "iter/sec",
            "range": "stddev: 0.0011275208499354574",
            "extra": "mean: 15.862413163635836 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 95.05666577117462,
            "unit": "iter/sec",
            "range": "stddev: 0.0021293605472983857",
            "extra": "mean: 10.52004077659585 msec\nrounds: 94"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 42.224450512310746,
            "unit": "iter/sec",
            "range": "stddev: 0.0003155490265333703",
            "extra": "mean: 23.682960651162176 msec\nrounds: 43"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 30746.70706523985,
            "unit": "iter/sec",
            "range": "stddev: 0.0000027239201223517917",
            "extra": "mean: 32.52380809034774 usec\nrounds: 14882"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 31477.9560744559,
            "unit": "iter/sec",
            "range": "stddev: 0.000002947271960028415",
            "extra": "mean: 31.76826340422693 usec\nrounds: 14958"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 41946.52325922515,
            "unit": "iter/sec",
            "range": "stddev: 0.0000026622109377058015",
            "extra": "mean: 23.839878070945332 usec\nrounds: 13188"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27207.93002066163,
            "unit": "iter/sec",
            "range": "stddev: 0.000009671259717395925",
            "extra": "mean: 36.753990444719705 usec\nrounds: 11198"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 72741.91899477191,
            "unit": "iter/sec",
            "range": "stddev: 0.000001512515034614619",
            "extra": "mean: 13.747231497589057 usec\nrounds: 24713"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 67716.6296473716,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018558732444851212",
            "extra": "mean: 14.76742131448969 usec\nrounds: 21103"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27099.715920060924,
            "unit": "iter/sec",
            "range": "stddev: 0.000008229994691335653",
            "extra": "mean: 36.900755821566996 usec\nrounds: 9190"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23395.794090445415,
            "unit": "iter/sec",
            "range": "stddev: 0.0000097172564357411",
            "extra": "mean: 42.74272530071501 usec\nrounds: 10142"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3162.867431319968,
            "unit": "iter/sec",
            "range": "stddev: 0.0000506719556969716",
            "extra": "mean: 316.16879989897876 usec\nrounds: 1979"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1196.929823244212,
            "unit": "iter/sec",
            "range": "stddev: 0.0008058064456909616",
            "extra": "mean: 835.4708693693966 usec\nrounds: 888"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1071.5619741367257,
            "unit": "iter/sec",
            "range": "stddev: 0.00017219299427473402",
            "extra": "mean: 933.2171392192434 usec\nrounds: 589"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7083.338082849671,
            "unit": "iter/sec",
            "range": "stddev: 0.0004972600330818784",
            "extra": "mean: 141.17637592665827 usec\nrounds: 7419"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 82338.75686262397,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012121548364156887",
            "extra": "mean: 12.144948965751633 usec\nrounds: 23592"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 9860.72567874689,
            "unit": "iter/sec",
            "range": "stddev: 0.0000078066282854861",
            "extra": "mean: 101.41241451988965 usec\nrounds: 4697"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 85279.01581032386,
            "unit": "iter/sec",
            "range": "stddev: 0.000001342405685028197",
            "extra": "mean: 11.726214127801182 usec\nrounds: 18998"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 13162.84468635598,
            "unit": "iter/sec",
            "range": "stddev: 0.000004973584576064586",
            "extra": "mean: 75.97141984335313 usec\nrounds: 7660"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 76.38665496311809,
            "unit": "iter/sec",
            "range": "stddev: 0.003278842729611897",
            "extra": "mean: 13.091291934210654 msec\nrounds: 76"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 54.607652697981926,
            "unit": "iter/sec",
            "range": "stddev: 0.00039825058522034034",
            "extra": "mean: 18.312451654545406 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 610.793387093614,
            "unit": "iter/sec",
            "range": "stddev: 0.00004673282956499625",
            "extra": "mean: 1.6372148440545145 msec\nrounds: 513"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 213.93090159014184,
            "unit": "iter/sec",
            "range": "stddev: 0.003972826602080232",
            "extra": "mean: 4.674406514285831 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 86.88218028560064,
            "unit": "iter/sec",
            "range": "stddev: 0.002365685598939435",
            "extra": "mean: 11.509840069767845 msec\nrounds: 86"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 515.2694917595023,
            "unit": "iter/sec",
            "range": "stddev: 0.0023822210598447935",
            "extra": "mean: 1.9407320169204614 msec\nrounds: 591"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 42565.64112875502,
            "unit": "iter/sec",
            "range": "stddev: 0.000002319184680470449",
            "extra": "mean: 23.493126697543257 usec\nrounds: 18998"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.265104130013427,
            "unit": "iter/sec",
            "range": "stddev: 0.0005253280789401487",
            "extra": "mean: 81.53212475000042 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 41.11512339895383,
            "unit": "iter/sec",
            "range": "stddev: 0.0003013882492250134",
            "extra": "mean: 24.321950594594224 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.678597735820887,
            "unit": "iter/sec",
            "range": "stddev: 0.000917604046907778",
            "extra": "mean: 103.32075237500149 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 19.170228506305452,
            "unit": "iter/sec",
            "range": "stddev: 0.007655098675460707",
            "extra": "mean: 52.164219100000864 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.437584035700237,
            "unit": "iter/sec",
            "range": "stddev: 0.008782305792633687",
            "extra": "mean: 118.51733811111131 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.817447311906426,
            "unit": "iter/sec",
            "range": "stddev: 0.0018661521846263546",
            "extra": "mean: 84.62064383333197 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "52cf2d51e32ca91c2f474e85dc311814e672b10b",
          "message": "docs(design): structure the B2 closure status and record soundness\n\nRewrite the B2 section in design 15 as per-slice subsections and spell\nout why creation-time snapshots are observably equivalent to the erased\nreference semantics for read-only captures, including the pc invariant\nloop captures rely on and the upgrade path for a future cells slice.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-25T05:13:42+08:00",
          "tree_id": "d509ad7784f5da016a512b59a30b7f30b8e43cdc",
          "url": "https://github.com/fyabc/oort-lang/commit/52cf2d51e32ca91c2f474e85dc311814e672b10b"
        },
        "date": 1795555889618,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 25.904670536109798,
            "unit": "iter/sec",
            "range": "stddev: 0.0001880621292331364",
            "extra": "mean: 38.60307733333457 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.3130560334002865,
            "unit": "iter/sec",
            "range": "stddev: 0.009849744289332099",
            "extra": "mean: 432.32848040000107 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 39.16234217319096,
            "unit": "iter/sec",
            "range": "stddev: 0.0010041968309280071",
            "extra": "mean: 25.534734250000035 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 36.088041577137524,
            "unit": "iter/sec",
            "range": "stddev: 0.0005948098404528249",
            "extra": "mean: 27.710010194444006 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 33.805866487132306,
            "unit": "iter/sec",
            "range": "stddev: 0.0025091716318149646",
            "extra": "mean: 29.58066465714272 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 136.2430668332207,
            "unit": "iter/sec",
            "range": "stddev: 0.00006896601217338206",
            "extra": "mean: 7.339823032786913 msec\nrounds: 122"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 39.967627340948574,
            "unit": "iter/sec",
            "range": "stddev: 0.0006485720325599399",
            "extra": "mean: 25.020249299999264 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 58.70380538217941,
            "unit": "iter/sec",
            "range": "stddev: 0.0002983759875757947",
            "extra": "mean: 17.03467081034525 msec\nrounds: 58"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 92.64412953536639,
            "unit": "iter/sec",
            "range": "stddev: 0.0001817582833514939",
            "extra": "mean: 10.793992074999803 msec\nrounds: 80"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 132.0630282628904,
            "unit": "iter/sec",
            "range": "stddev: 0.002976001073012335",
            "extra": "mean: 7.572141977612056 msec\nrounds: 134"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 68.22798750455794,
            "unit": "iter/sec",
            "range": "stddev: 0.0001247260995936135",
            "extra": "mean: 14.656741852941146 msec\nrounds: 68"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 41151.87727259718,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017190929969043792",
            "extra": "mean: 24.30022799144317 usec\nrounds: 15812"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 46887.04913598623,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014396575950726087",
            "extra": "mean: 21.327851046878767 usec\nrounds: 16287"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 70336.80875837954,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015891338498566178",
            "extra": "mean: 14.217306949981086 usec\nrounds: 12331"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 48950.765713435074,
            "unit": "iter/sec",
            "range": "stddev: 0.00000958596537966453",
            "extra": "mean: 20.428689631826106 usec\nrounds: 10349"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 101965.53233616178,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010411784434679301",
            "extra": "mean: 9.807235612747869 usec\nrounds: 26030"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 94786.57546721827,
            "unit": "iter/sec",
            "range": "stddev: 0.000001029445268612931",
            "extra": "mean: 10.55001718408793 usec\nrounds: 21066"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 46326.44965706472,
            "unit": "iter/sec",
            "range": "stddev: 0.000006168392820816396",
            "extra": "mean: 21.58594080493068 usec\nrounds: 10609"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 42144.024474551625,
            "unit": "iter/sec",
            "range": "stddev: 0.000007385919109311592",
            "extra": "mean: 23.728156303720898 usec\nrounds: 9891"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4743.520684228217,
            "unit": "iter/sec",
            "range": "stddev: 0.00087234879316521",
            "extra": "mean: 210.81387993624878 usec\nrounds: 2507"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1702.390378324346,
            "unit": "iter/sec",
            "range": "stddev: 0.00013720564430634853",
            "extra": "mean: 587.4093349753861 usec\nrounds: 1015"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1430.5780476038926,
            "unit": "iter/sec",
            "range": "stddev: 0.00017143126269146094",
            "extra": "mean: 699.0181358332196 usec\nrounds: 1200"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 8871.2445438619,
            "unit": "iter/sec",
            "range": "stddev: 0.0008097722429992878",
            "extra": "mean: 112.72375539370175 usec\nrounds: 10985"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 107385.75842304567,
            "unit": "iter/sec",
            "range": "stddev: 9.241082535391192e-7",
            "extra": "mean: 9.312221794444147 usec\nrounds: 20519"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 14307.743937483363,
            "unit": "iter/sec",
            "range": "stddev: 0.0000038118071402639763",
            "extra": "mean: 69.89222090983922 usec\nrounds: 4572"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 113424.60828447249,
            "unit": "iter/sec",
            "range": "stddev: 8.379273214575115e-7",
            "extra": "mean: 8.81642894892763 usec\nrounds: 25355"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 18106.4102615162,
            "unit": "iter/sec",
            "range": "stddev: 0.0000023740705200842794",
            "extra": "mean: 55.22905896622833 usec\nrounds: 8242"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 104.61032586157715,
            "unit": "iter/sec",
            "range": "stddev: 0.005232884926348923",
            "extra": "mean: 9.559285775700799 msec\nrounds: 107"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 75.62518364921178,
            "unit": "iter/sec",
            "range": "stddev: 0.004112659572828539",
            "extra": "mean: 13.223108384615774 msec\nrounds: 78"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 849.3197750218786,
            "unit": "iter/sec",
            "range": "stddev: 0.00004032374988905523",
            "extra": "mean: 1.1774128301371998 msec\nrounds: 730"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 176.94876147060248,
            "unit": "iter/sec",
            "range": "stddev: 0.01014804458529977",
            "extra": "mean: 5.651353486111492 msec\nrounds: 288"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 113.98175012293036,
            "unit": "iter/sec",
            "range": "stddev: 0.003989266187744084",
            "extra": "mean: 8.773334318182435 msec\nrounds: 110"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 726.5189533596767,
            "unit": "iter/sec",
            "range": "stddev: 0.002773915047980788",
            "extra": "mean: 1.3764265823701523 msec\nrounds: 692"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 66156.115377487,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013493379973291013",
            "extra": "mean: 15.115760565655902 usec\nrounds: 18598"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 18.942106722525395,
            "unit": "iter/sec",
            "range": "stddev: 0.0004945842496282399",
            "extra": "mean: 52.7924382777777 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 54.306696081812305,
            "unit": "iter/sec",
            "range": "stddev: 0.001894872061880003",
            "extra": "mean: 18.41393552083363 msec\nrounds: 48"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 12.592615980878097,
            "unit": "iter/sec",
            "range": "stddev: 0.014180610301212256",
            "extra": "mean: 79.41161721428662 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 22.68656465172709,
            "unit": "iter/sec",
            "range": "stddev: 0.014195810459540393",
            "extra": "mean: 44.07895224999928 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 13.146648174717233,
            "unit": "iter/sec",
            "range": "stddev: 0.01069263059609178",
            "extra": "mean: 76.06501571428177 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 15.101366887010236,
            "unit": "iter/sec",
            "range": "stddev: 0.011897185931625644",
            "extra": "mean: 66.21917124999932 msec\nrounds: 16"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "e2e6e5bd0f50563853205d58c7c1b8dacf839d9b",
          "message": "docs(rust-vm): document typed VM invariants and opcode operand roles\n\nAdd the comments a VM reader actually needs, without duplicating the specs:\nmodule-file versions, the cell/closure model (reference semantics, 1-based\nouter depth, snapshot sharing), frame/call layout, the integer fast path,\nglobal-cache invalidation, and the linker's five phases.\n\nAlso fix two stale claims and one doc bug found while reading the code:\n- typed.rs module header still said the dynamic VM was an i64 spike\n- TypedClosure said captures were read-only snapshots\n- spec 14 listed STORE_OUTER operands as A=source, B=depth, C=slot; the\n  compiler and both VMs use A=depth, B=slot, C=source\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-25T06:03:32+08:00",
          "tree_id": "080fb45eb84555cd36f9b3438bc6af92fd6f679a",
          "url": "https://github.com/fyabc/oort-lang/commit/e2e6e5bd0f50563853205d58c7c1b8dacf839d9b"
        },
        "date": 1795557999217,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 26.807120729013892,
            "unit": "iter/sec",
            "range": "stddev: 0.00045442449282399915",
            "extra": "mean: 37.30352133333289 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.311490346997415,
            "unit": "iter/sec",
            "range": "stddev: 0.003384247131158141",
            "extra": "mean: 432.62131779999964 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 39.63151767394142,
            "unit": "iter/sec",
            "range": "stddev: 0.00013060730824622518",
            "extra": "mean: 25.23244272972977 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 36.20147805908638,
            "unit": "iter/sec",
            "range": "stddev: 0.00029247438931718275",
            "extra": "mean: 27.62318152777758 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 34.840621958098914,
            "unit": "iter/sec",
            "range": "stddev: 0.00011135600341493059",
            "extra": "mean: 28.70212825714335 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 132.07130439830425,
            "unit": "iter/sec",
            "range": "stddev: 0.0002669155731290502",
            "extra": "mean: 7.571667475806649 msec\nrounds: 124"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 40.01759657758395,
            "unit": "iter/sec",
            "range": "stddev: 0.0009098274490573235",
            "extra": "mean: 24.98900697500046 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 60.19232662405064,
            "unit": "iter/sec",
            "range": "stddev: 0.00018597416642105564",
            "extra": "mean: 16.61341330508459 msec\nrounds: 59"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 94.47259828250544,
            "unit": "iter/sec",
            "range": "stddev: 0.00032744097864794656",
            "extra": "mean: 10.585079887499838 msec\nrounds: 80"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 133.00213725361473,
            "unit": "iter/sec",
            "range": "stddev: 0.0016043597734547806",
            "extra": "mean: 7.51867617054268 msec\nrounds: 129"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 69.6107616905906,
            "unit": "iter/sec",
            "range": "stddev: 0.00015142011808708203",
            "extra": "mean: 14.365594855072121 msec\nrounds: 69"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 41975.06494953896,
            "unit": "iter/sec",
            "range": "stddev: 0.000001675207113386761",
            "extra": "mean: 23.823667722781778 usec\nrounds: 19884"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 45725.17209121701,
            "unit": "iter/sec",
            "range": "stddev: 0.000001705329235502699",
            "extra": "mean: 21.869791938783806 usec\nrounds: 16077"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 72486.44309044897,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011523742524982495",
            "extra": "mean: 13.795683128667173 usec\nrounds: 15227"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 49843.033556072376,
            "unit": "iter/sec",
            "range": "stddev: 0.000008107749103707817",
            "extra": "mean: 20.06298430602184 usec\nrounds: 12680"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 102034.81442867515,
            "unit": "iter/sec",
            "range": "stddev: 9.308833185995548e-7",
            "extra": "mean: 9.800576456176383 usec\nrounds: 27761"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 96105.50052538492,
            "unit": "iter/sec",
            "range": "stddev: 9.656304410703085e-7",
            "extra": "mean: 10.405231693641344 usec\nrounds: 24964"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 46953.35277652207,
            "unit": "iter/sec",
            "range": "stddev: 0.000005664157601850973",
            "extra": "mean: 21.29773361999458 usec\nrounds: 11630"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 41865.9809327569,
            "unit": "iter/sec",
            "range": "stddev: 0.000007484488243338081",
            "extra": "mean: 23.885741542904515 usec\nrounds: 10435"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 5005.295511913797,
            "unit": "iter/sec",
            "range": "stddev: 0.0004418693787547274",
            "extra": "mean: 199.78840362567237 usec\nrounds: 2703"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1743.860135129953,
            "unit": "iter/sec",
            "range": "stddev: 0.00011475386185262765",
            "extra": "mean: 573.4404840474662 usec\nrounds: 1097"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1493.761409287592,
            "unit": "iter/sec",
            "range": "stddev: 0.00013172906159394175",
            "extra": "mean: 669.4509536679772 usec\nrounds: 777"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9446.414315189098,
            "unit": "iter/sec",
            "range": "stddev: 0.0004588348853286856",
            "extra": "mean: 105.8602731823945 usec\nrounds: 4594"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 105312.74394865816,
            "unit": "iter/sec",
            "range": "stddev: 8.589992025009313e-7",
            "extra": "mean: 9.495526965734726 usec\nrounds: 22269"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 13971.346990410093,
            "unit": "iter/sec",
            "range": "stddev: 0.000003095596810644131",
            "extra": "mean: 71.57506006302744 usec\nrounds: 5078"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 111811.00859436217,
            "unit": "iter/sec",
            "range": "stddev: 0.000001130288249580946",
            "extra": "mean: 8.943663173881992 usec\nrounds: 26340"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 17790.038653137177,
            "unit": "iter/sec",
            "range": "stddev: 0.000005933758440783308",
            "extra": "mean: 56.211232560962166 usec\nrounds: 8415"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 112.64667080185515,
            "unit": "iter/sec",
            "range": "stddev: 0.0000644180531156245",
            "extra": "mean: 8.87731517391219 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 80.25495796320676,
            "unit": "iter/sec",
            "range": "stddev: 0.0002566434352100899",
            "extra": "mean: 12.460289374999789 msec\nrounds: 80"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 857.6668199865904,
            "unit": "iter/sec",
            "range": "stddev: 0.00007956145687318443",
            "extra": "mean: 1.1659539307066058 msec\nrounds: 736"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 230.0610534191935,
            "unit": "iter/sec",
            "range": "stddev: 0.005860301603392237",
            "extra": "mean: 4.346672264331082 msec\nrounds: 314"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 119.08857119349865,
            "unit": "iter/sec",
            "range": "stddev: 0.000080469488580735",
            "extra": "mean: 8.397111410255903 msec\nrounds: 117"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 751.1762874577408,
            "unit": "iter/sec",
            "range": "stddev: 0.002017919191462114",
            "extra": "mean: 1.3312454302629424 msec\nrounds: 760"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 64961.713358262474,
            "unit": "iter/sec",
            "range": "stddev: 0.000001488794858826157",
            "extra": "mean: 15.393682652503655 usec\nrounds: 23917"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 19.286507629317438,
            "unit": "iter/sec",
            "range": "stddev: 0.00038535395127364726",
            "extra": "mean: 51.849718944444824 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 57.46473045830248,
            "unit": "iter/sec",
            "range": "stddev: 0.00036580082888039574",
            "extra": "mean: 17.401978431372253 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 13.173954984023906,
            "unit": "iter/sec",
            "range": "stddev: 0.0075942707161671215",
            "extra": "mean: 75.90734910000094 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 24.27470210445057,
            "unit": "iter/sec",
            "range": "stddev: 0.008883783543188348",
            "extra": "mean: 41.195150230768775 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 13.445106046847838,
            "unit": "iter/sec",
            "range": "stddev: 0.007241665818672784",
            "extra": "mean: 74.37650521428552 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 15.588306025769649,
            "unit": "iter/sec",
            "range": "stddev: 0.0065295861572622176",
            "extra": "mean: 64.15065231250017 msec\nrounds: 16"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "f649506431793f1331753f7e191ef29890a76ba6",
          "message": "feat(core): add Set subset and superset comparisons (OP 0031 C7)\n\nSet[T] now supports < <= > >= as a partial order over membership, the\nsame semantics the dynamic dialect already had: subset, proper subset,\nsuperset, and proper superset all return Bool. Both operands must be\nSet[T] with the same element type.\n\n- checker and typed HIR validation accept Set ordering; the diagnostic\n  now names the set case\n- new opcodes 92-95 (SET_SUBSET/SET_PROPER_SUBSET/SET_SUPERSET/\n  SET_PROPER_SUPERSET); Python uses host set relations, Rust scans with\n  typed_equal and compares lengths for the proper variants\n- serialized versions move to typed v9 / artifact v11 / bundle v4\n- example 08_21 and the differential cover equal, proper, disjoint and\n  empty sets; mixed element types stay rejected\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-25T06:14:55+08:00",
          "tree_id": "9b2a9c91279eefbacc9fc4f45e4d3e105d256b17",
          "url": "https://github.com/fyabc/oort-lang/commit/f649506431793f1331753f7e191ef29890a76ba6"
        },
        "date": 1795558746982,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 19.701803200049817,
            "unit": "iter/sec",
            "range": "stddev: 0.0004186389751031855",
            "extra": "mean: 50.75677540000356 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.5379007829264604,
            "unit": "iter/sec",
            "range": "stddev: 0.0076600794766105325",
            "extra": "mean: 650.2370056000018 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 24.957415013019084,
            "unit": "iter/sec",
            "range": "stddev: 0.0006637744976116296",
            "extra": "mean: 40.06825223999954 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 22.067340719003788,
            "unit": "iter/sec",
            "range": "stddev: 0.00025627961180163457",
            "extra": "mean: 45.31583631818525 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 21.11611988714947,
            "unit": "iter/sec",
            "range": "stddev: 0.0005432569035629574",
            "extra": "mean: 47.357185190474546 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 98.11638173975533,
            "unit": "iter/sec",
            "range": "stddev: 0.00013962715062282646",
            "extra": "mean: 10.191977957895023 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.71382121617888,
            "unit": "iter/sec",
            "range": "stddev: 0.0003430507984748648",
            "extra": "mean: 40.463188240001955 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 37.936202036942205,
            "unit": "iter/sec",
            "range": "stddev: 0.00030140640363581384",
            "extra": "mean: 26.36004518918899 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 63.31210600897821,
            "unit": "iter/sec",
            "range": "stddev: 0.00031198208946541997",
            "extra": "mean: 15.794767589285236 msec\nrounds: 56"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 96.77858685312522,
            "unit": "iter/sec",
            "range": "stddev: 0.0022277472768218263",
            "extra": "mean: 10.33286424731162 msec\nrounds: 93"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 43.690634461373186,
            "unit": "iter/sec",
            "range": "stddev: 0.00043289548783275616",
            "extra": "mean: 22.88820046511566 msec\nrounds: 43"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 30180.359013621837,
            "unit": "iter/sec",
            "range": "stddev: 0.0000024498046148308765",
            "extra": "mean: 33.13413202104893 usec\nrounds: 14225"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 31328.78718787625,
            "unit": "iter/sec",
            "range": "stddev: 0.000002696273110235052",
            "extra": "mean: 31.919524812852774 usec\nrounds: 9350"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 40041.16375667186,
            "unit": "iter/sec",
            "range": "stddev: 0.000006662279567841313",
            "extra": "mean: 24.974299100719197 usec\nrounds: 13233"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27652.310400724367,
            "unit": "iter/sec",
            "range": "stddev: 0.000012220029999383552",
            "extra": "mean: 36.16334351482632 usec\nrounds: 11164"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 72756.89171624393,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014138394333926382",
            "extra": "mean: 13.744402439566242 usec\nrounds: 23283"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 68993.70688904874,
            "unit": "iter/sec",
            "range": "stddev: 0.0000016505104885687177",
            "extra": "mean: 14.494075548196532 usec\nrounds: 21708"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27200.20418432055,
            "unit": "iter/sec",
            "range": "stddev: 0.000009837571419501984",
            "extra": "mean: 36.764429899994866 usec\nrounds: 10000"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23854.95950312445,
            "unit": "iter/sec",
            "range": "stddev: 0.000009174607724512582",
            "extra": "mean: 41.92000409260905 usec\nrounds: 8552"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3253.3222463805055,
            "unit": "iter/sec",
            "range": "stddev: 0.00004687156165336158",
            "extra": "mean: 307.37809668641137 usec\nrounds: 2203"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1211.2692469754168,
            "unit": "iter/sec",
            "range": "stddev: 0.0009166018289662346",
            "extra": "mean: 825.5802766371196 usec\nrounds: 1023"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1067.3716658287133,
            "unit": "iter/sec",
            "range": "stddev: 0.00019465573465849727",
            "extra": "mean: 936.8807810947412 usec\nrounds: 1005"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6860.50613935511,
            "unit": "iter/sec",
            "range": "stddev: 0.0006701021655392175",
            "extra": "mean: 145.76184026183242 usec\nrounds: 3055"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 80364.09785894082,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011687663057962438",
            "extra": "mean: 12.44336745688667 usec\nrounds: 19488"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 9826.653631814932,
            "unit": "iter/sec",
            "range": "stddev: 0.00000939266097044786",
            "extra": "mean: 101.76404272176481 usec\nrounds: 4541"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 82867.81170008193,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013603973720148639",
            "extra": "mean: 12.067411694413202 usec\nrounds: 23447"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 12851.469822690964,
            "unit": "iter/sec",
            "range": "stddev: 0.000004340220206444766",
            "extra": "mean: 77.8121112835178 usec\nrounds: 7737"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 76.81427096575224,
            "unit": "iter/sec",
            "range": "stddev: 0.00365914817628617",
            "extra": "mean: 13.018414253333882 msec\nrounds: 75"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 55.18395091777535,
            "unit": "iter/sec",
            "range": "stddev: 0.0006647882723992234",
            "extra": "mean: 18.12121066666666 msec\nrounds: 54"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 604.0490734039531,
            "unit": "iter/sec",
            "range": "stddev: 0.0000792091608364815",
            "extra": "mean: 1.655494634508375 msec\nrounds: 539"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 189.81673887875593,
            "unit": "iter/sec",
            "range": "stddev: 0.006110481507640988",
            "extra": "mean: 5.268239281250864 msec\nrounds: 32"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 84.42229524831328,
            "unit": "iter/sec",
            "range": "stddev: 0.0029814541337821274",
            "extra": "mean: 11.84521218072402 msec\nrounds: 83"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 558.6347703145391,
            "unit": "iter/sec",
            "range": "stddev: 0.002051017466774938",
            "extra": "mean: 1.7900783358632517 msec\nrounds: 527"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 41161.354088552434,
            "unit": "iter/sec",
            "range": "stddev: 0.0000044901222214943314",
            "extra": "mean: 24.294633209797983 usec\nrounds: 18073"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.208834047588923,
            "unit": "iter/sec",
            "range": "stddev: 0.0009804055233089957",
            "extra": "mean: 81.90790341666461 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 41.31365633173213,
            "unit": "iter/sec",
            "range": "stddev: 0.0003206310045164354",
            "extra": "mean: 24.205071368421134 msec\nrounds: 38"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.482921559354079,
            "unit": "iter/sec",
            "range": "stddev: 0.009809925476515227",
            "extra": "mean: 105.45273350000315 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 18.816060524854112,
            "unit": "iter/sec",
            "range": "stddev: 0.008595224209675833",
            "extra": "mean: 53.14608755000023 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.714168417843933,
            "unit": "iter/sec",
            "range": "stddev: 0.000868953077202977",
            "extra": "mean: 114.75564300000309 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.493269032119846,
            "unit": "iter/sec",
            "range": "stddev: 0.009409023645343623",
            "extra": "mean: 87.00744733333347 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "9abd0a1978f0773a0482fdac1eb274f97547d53e",
          "message": "refactor(rust-vm): split typed.rs into typed/ modules\n\nPure move, no behavior change. The four change axes now live in separate\nfiles with the public API preserved through re-exports:\n\n- typed/mod.rs: shared TypedType/Proto/Module/Artifact types, TResult, pub use\n- typed/decode.rs: proto, linked-bundle and artifact readers\n- typed/link.rs: ABI checks, ADT merge, constructor/function relocation\n- typed/value.rs: TypedValue, display/equality, container and scalar helpers\n- typed/opcodes.rs: typed opcode numbers shared by the linker and VM\n- typed/vm.rs: TypedVm, global cache, frame pool, execute and natives\n\ncrate::typed::{TypedVm, link_artifacts, read_*} keeps working, so main.rs and\nthe test/differential scripts are untouched. Verified with cargo build (no\nwarnings), cargo test (27 passed), cargo fmt and the bundle/native differential.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-25T06:43:06+08:00",
          "tree_id": "0ee43826980a3c145cee1812a867e0d192c9744b",
          "url": "https://github.com/fyabc/oort-lang/commit/9abd0a1978f0773a0482fdac1eb274f97547d53e"
        },
        "date": 1795562169400,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 20.078815535249174,
            "unit": "iter/sec",
            "range": "stddev: 0.0004834145999065893",
            "extra": "mean: 49.803734600004645 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.8434656956278623,
            "unit": "iter/sec",
            "range": "stddev: 0.0026558705413945306",
            "extra": "mean: 542.4565275999953 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 30.814373076456402,
            "unit": "iter/sec",
            "range": "stddev: 0.00020813009830270522",
            "extra": "mean: 32.452388290321764 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 28.30312247142526,
            "unit": "iter/sec",
            "range": "stddev: 0.00016208505634488575",
            "extra": "mean: 35.33179072413641 msec\nrounds: 29"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 26.848531265087818,
            "unit": "iter/sec",
            "range": "stddev: 0.00064042556336003",
            "extra": "mean: 37.24598526923291 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 105.63879961715809,
            "unit": "iter/sec",
            "range": "stddev: 0.00015227187870652493",
            "extra": "mean: 9.466218885713065 msec\nrounds: 105"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 31.236168423097308,
            "unit": "iter/sec",
            "range": "stddev: 0.00018500429486833627",
            "extra": "mean: 32.01416980645292 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 47.09616580224639,
            "unit": "iter/sec",
            "range": "stddev: 0.00009481528307765742",
            "extra": "mean: 21.23315099999716 msec\nrounds: 47"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 72.15095577510257,
            "unit": "iter/sec",
            "range": "stddev: 0.0002748780815359808",
            "extra": "mean: 13.859830258063942 msec\nrounds: 62"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 103.32258370373216,
            "unit": "iter/sec",
            "range": "stddev: 0.0024548295224121916",
            "extra": "mean: 9.678426188677264 msec\nrounds: 106"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 53.603457815578764,
            "unit": "iter/sec",
            "range": "stddev: 0.00014507711705472826",
            "extra": "mean: 18.65551292307434 msec\nrounds: 52"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 32440.70370112304,
            "unit": "iter/sec",
            "range": "stddev: 0.0000021273121941355464",
            "extra": "mean: 30.82547188905097 usec\nrounds: 14603"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 36344.06051607429,
            "unit": "iter/sec",
            "range": "stddev: 0.000001924980120456919",
            "extra": "mean: 27.514812208661134 usec\nrounds: 13744"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 55546.620391236895,
            "unit": "iter/sec",
            "range": "stddev: 0.00000220118240586937",
            "extra": "mean: 18.00289545892447 usec\nrounds: 11297"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 38891.17286164345,
            "unit": "iter/sec",
            "range": "stddev: 0.000013979656847464745",
            "extra": "mean: 25.712775584257408 usec\nrounds: 8814"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 79608.2191376336,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012856424370011076",
            "extra": "mean: 12.561517024656878 usec\nrounds: 20353"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 75035.23269747422,
            "unit": "iter/sec",
            "range": "stddev: 0.000001634407507992222",
            "extra": "mean: 13.327072683732228 usec\nrounds: 18890"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 36674.74126131168,
            "unit": "iter/sec",
            "range": "stddev: 0.000007678009781835359",
            "extra": "mean: 27.266722698188566 usec\nrounds: 9221"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 32974.190718172635,
            "unit": "iter/sec",
            "range": "stddev: 0.000008727147041046566",
            "extra": "mean: 30.326748836594888 usec\nrounds: 8596"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4092.9240532877125,
            "unit": "iter/sec",
            "range": "stddev: 0.00004546943382068124",
            "extra": "mean: 244.32410349679776 usec\nrounds: 2145"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1244.8725072411112,
            "unit": "iter/sec",
            "range": "stddev: 0.0015492834597526364",
            "extra": "mean: 803.2951118955963 usec\nrounds: 992"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1129.2265134286536,
            "unit": "iter/sec",
            "range": "stddev: 0.00019227444952313067",
            "extra": "mean: 885.561920578463 usec\nrounds: 831"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7092.013140872836,
            "unit": "iter/sec",
            "range": "stddev: 0.0007928589956244984",
            "extra": "mean: 141.00368684270754 usec\nrounds: 7798"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 81680.66159643298,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015009165926826615",
            "extra": "mean: 12.242799953565388 usec\nrounds: 17181"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 11025.924140865009,
            "unit": "iter/sec",
            "range": "stddev: 0.000004141006416886297",
            "extra": "mean: 90.69534555327965 usec\nrounds: 4037"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 86721.82807667098,
            "unit": "iter/sec",
            "range": "stddev: 0.000001177389317583138",
            "extra": "mean: 11.531122235060561 usec\nrounds: 23103"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 13941.016892879787,
            "unit": "iter/sec",
            "range": "stddev: 0.000004052730808259046",
            "extra": "mean: 71.73077887243207 usec\nrounds: 7005"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 82.25818418377533,
            "unit": "iter/sec",
            "range": "stddev: 0.004631470888972962",
            "extra": "mean: 12.156845059524676 msec\nrounds: 84"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 61.863073325186754,
            "unit": "iter/sec",
            "range": "stddev: 0.000324990113531191",
            "extra": "mean: 16.164731983867714 msec\nrounds: 62"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 642.798231093583,
            "unit": "iter/sec",
            "range": "stddev: 0.0013195386569397143",
            "extra": "mean: 1.5556981205419855 msec\nrounds: 589"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 172.5544370674541,
            "unit": "iter/sec",
            "range": "stddev: 0.007794579714574587",
            "extra": "mean: 5.795272593361857 msec\nrounds: 241"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 90.5092075474427,
            "unit": "iter/sec",
            "range": "stddev: 0.0007390821823735171",
            "extra": "mean: 11.048599662921859 msec\nrounds: 89"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 569.8842018908836,
            "unit": "iter/sec",
            "range": "stddev: 0.002776483832355286",
            "extra": "mean: 1.7547424488729226 msec\nrounds: 577"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 48758.23729147708,
            "unit": "iter/sec",
            "range": "stddev: 0.000003441223011114681",
            "extra": "mean: 20.509355045425306 usec\nrounds: 14232"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 14.568521987469577,
            "unit": "iter/sec",
            "range": "stddev: 0.0018610341378367044",
            "extra": "mean: 68.64114292857592 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 44.192037955874135,
            "unit": "iter/sec",
            "range": "stddev: 0.0004131837438546818",
            "extra": "mean: 22.62851061538512 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 10.465541494935573,
            "unit": "iter/sec",
            "range": "stddev: 0.00012432484011719945",
            "extra": "mean: 95.55167312498014 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 18.958229520897056,
            "unit": "iter/sec",
            "range": "stddev: 0.010377470991474317",
            "extra": "mean: 52.747541583338865 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 10.293825157925534,
            "unit": "iter/sec",
            "range": "stddev: 0.009945359313023679",
            "extra": "mean: 97.14561736363562 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 12.29843127359919,
            "unit": "iter/sec",
            "range": "stddev: 0.0008634007033455677",
            "extra": "mean: 81.31118333333139 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "a15b7468275b2af81e647cf87cd65c01931c80ce",
          "message": "feat(diagnostics): standardize error output and locate VM runtime errors\n\nCLI diagnostics now follow the GCC/Clang shape: a parseable first line\n`file:line:col: error[Kind]: message`, then the source line and caret.\n\n- diagnostics/render.py owns layout and opt-in ANSI; --color=auto|always|never\n  defaults to auto (tty only) and honors NO_COLOR/FORCE_COLOR; --plain means\n  --color=never\n- logging drops timestamps, logger names and level prefixes; rich is no longer\n  used for diagnostics (it stays in the REPL); summary lines print only for\n  non-zero counts\n- the Rust VMs keep the .obc position table instead of discarding it; every\n  opcode error gets its source location and callers append\n  `note: called from ...` frames as the error unwinds (capped at 8)\n- non-runtime VM errors use the same `error:` prefix\n\nTests cover the renderer (layout/color precedence), CLI ANSI behavior, and an\nerror-path differential that requires both VMs to fail on the same source line.\nThe .obc format is unchanged.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-25T19:31:26+08:00",
          "tree_id": "fabce61cbe0cd8789e115a0b4de05071b85b9d6f",
          "url": "https://github.com/fyabc/oort-lang/commit/a15b7468275b2af81e647cf87cd65c01931c80ce"
        },
        "date": 1795606345351,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 18.88327099827114,
            "unit": "iter/sec",
            "range": "stddev: 0.0006719614008940144",
            "extra": "mean: 52.95692679999959 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.545393161735709,
            "unit": "iter/sec",
            "range": "stddev: 0.005129597643366709",
            "extra": "mean: 647.0845250000003 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 25.208078063731005,
            "unit": "iter/sec",
            "range": "stddev: 0.00039379507914222734",
            "extra": "mean: 39.66982319999971 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.855227259245765,
            "unit": "iter/sec",
            "range": "stddev: 0.0009125206832876819",
            "extra": "mean: 45.755644090909826 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 20.587864510714596,
            "unit": "iter/sec",
            "range": "stddev: 0.001148058094966192",
            "extra": "mean: 48.57230333333346 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 96.32108999421584,
            "unit": "iter/sec",
            "range": "stddev: 0.0007876518839452359",
            "extra": "mean: 10.381942314606809 msec\nrounds: 89"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.551519239417186,
            "unit": "iter/sec",
            "range": "stddev: 0.0005099487306658635",
            "extra": "mean: 40.730677000000526 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 38.34467612552363,
            "unit": "iter/sec",
            "range": "stddev: 0.0006208620792299928",
            "extra": "mean: 26.079239702701862 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 61.99960942392197,
            "unit": "iter/sec",
            "range": "stddev: 0.0003590124984932919",
            "extra": "mean: 16.12913386538463 msec\nrounds: 52"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 94.4067037138993,
            "unit": "iter/sec",
            "range": "stddev: 0.004193597709285622",
            "extra": "mean: 10.59246812631561 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 44.253892489276836,
            "unit": "iter/sec",
            "range": "stddev: 0.0004158461423984082",
            "extra": "mean: 22.596882302326517 msec\nrounds: 43"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 30317.508208292933,
            "unit": "iter/sec",
            "range": "stddev: 0.0000032265542661147243",
            "extra": "mean: 32.98424109031704 usec\nrounds: 11813"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 31458.876270467226,
            "unit": "iter/sec",
            "range": "stddev: 0.000003403755686614308",
            "extra": "mean: 31.787530851468272 usec\nrounds: 11685"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 42378.94596838729,
            "unit": "iter/sec",
            "range": "stddev: 0.00000265601932213004",
            "extra": "mean: 23.596622736817316 usec\nrounds: 9500"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27315.74847416557,
            "unit": "iter/sec",
            "range": "stddev: 0.000013734921612665121",
            "extra": "mean: 36.608918146459374 usec\nrounds: 8222"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 73769.81462206645,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017056249024016492",
            "extra": "mean: 13.555679990835632 usec\nrounds: 17512"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 67277.20036164403,
            "unit": "iter/sec",
            "range": "stddev: 0.000002057294272326355",
            "extra": "mean: 14.863876538033207 usec\nrounds: 12028"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27673.285876267677,
            "unit": "iter/sec",
            "range": "stddev: 0.000008404706899100292",
            "extra": "mean: 36.135932844085914 usec\nrounds: 8175"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23863.253609842286,
            "unit": "iter/sec",
            "range": "stddev: 0.000011425126835218767",
            "extra": "mean: 41.905434034676425 usec\nrounds: 7034"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3033.0331901068753,
            "unit": "iter/sec",
            "range": "stddev: 0.000049338101442446356",
            "extra": "mean: 329.702953222468 usec\nrounds: 1924"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1120.6428834652827,
            "unit": "iter/sec",
            "range": "stddev: 0.0014434210480392038",
            "extra": "mean: 892.3449341040497 usec\nrounds: 865"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1017.3841552337466,
            "unit": "iter/sec",
            "range": "stddev: 0.0002551218430286901",
            "extra": "mean: 982.9128897434496 usec\nrounds: 780"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6599.18309574337,
            "unit": "iter/sec",
            "range": "stddev: 0.0009344960970220967",
            "extra": "mean: 151.53390737787282 usec\nrounds: 6899"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 80386.33928431872,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012986177036114696",
            "extra": "mean: 12.4399246053872 usec\nrounds: 17866"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 9811.105237695516,
            "unit": "iter/sec",
            "range": "stddev: 0.000013460303359703878",
            "extra": "mean: 101.92531583066429 usec\nrounds: 3828"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 80617.48628177479,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014221332228745824",
            "extra": "mean: 12.404256770110557 usec\nrounds: 21233"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 12585.023999679888,
            "unit": "iter/sec",
            "range": "stddev: 0.000006144892851839934",
            "extra": "mean: 79.45952268548999 usec\nrounds: 6524"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 75.25788869069082,
            "unit": "iter/sec",
            "range": "stddev: 0.006246879115187751",
            "extra": "mean: 13.287643559999273 msec\nrounds: 75"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 54.003238136052865,
            "unit": "iter/sec",
            "range": "stddev: 0.000391675136003856",
            "extra": "mean: 18.517408113207097 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 605.2696156208601,
            "unit": "iter/sec",
            "range": "stddev: 0.00007894140646650336",
            "extra": "mean: 1.6521562857144945 msec\nrounds: 511"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 167.5370054540711,
            "unit": "iter/sec",
            "range": "stddev: 0.009144292653450632",
            "extra": "mean: 5.968830571429438 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 81.65698776716647,
            "unit": "iter/sec",
            "range": "stddev: 0.004914312941646523",
            "extra": "mean: 12.246349361445475 msec\nrounds: 83"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 554.7771450943384,
            "unit": "iter/sec",
            "range": "stddev: 0.0029034761302647663",
            "extra": "mean: 1.8025255885945926 msec\nrounds: 491"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 41132.201285163224,
            "unit": "iter/sec",
            "range": "stddev: 0.000005304288158810001",
            "extra": "mean: 24.3118522411955 usec\nrounds: 13698"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 11.03024580538765,
            "unit": "iter/sec",
            "range": "stddev: 0.012825149377778886",
            "extra": "mean: 90.65981100000116 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 41.60653706797094,
            "unit": "iter/sec",
            "range": "stddev: 0.0004584365571407993",
            "extra": "mean: 24.034684702702844 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.352413620076637,
            "unit": "iter/sec",
            "range": "stddev: 0.013988952975859148",
            "extra": "mean: 106.92427010000074 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 17.748875634907968,
            "unit": "iter/sec",
            "range": "stddev: 0.013875076833893045",
            "extra": "mean: 56.341597100000484 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.369381024599587,
            "unit": "iter/sec",
            "range": "stddev: 0.018049818931763557",
            "extra": "mean: 119.48314899999939 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.115237323919013,
            "unit": "iter/sec",
            "range": "stddev: 0.013193682289894874",
            "extra": "mean: 89.96659008333434 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "7a774208b7c4df1a21cbbcfa32e1dd0f7f5e92e0",
          "message": "test(core): put CLI options before positionals for Python 3.11\n\nThe module-linking lambda test built argv as\n`[\"NOT_EXIST\", \"-t\", target, main]`. Python 3.12 accepts an option between\ntwo positionals, but argparse 3.11 exits with SystemExit 2 when the trailing\npositional takes nargs=\"*\", which turned CI red. Move the options first,\nmatching the other get_compiler call sites.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-25T19:32:46+08:00",
          "tree_id": "260c8e5ea4232473a37994174e9007be5b9caa3f",
          "url": "https://github.com/fyabc/oort-lang/commit/7a774208b7c4df1a21cbbcfa32e1dd0f7f5e92e0"
        },
        "date": 1795606416702,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 25.86078985963907,
            "unit": "iter/sec",
            "range": "stddev: 0.0007765405662989177",
            "extra": "mean: 38.66857916666729 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.3524318290379975,
            "unit": "iter/sec",
            "range": "stddev: 0.0014439940452088697",
            "extra": "mean: 425.092020799999 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 39.02687863575919,
            "unit": "iter/sec",
            "range": "stddev: 0.0001871652448785834",
            "extra": "mean: 25.623366125000047 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 35.89656172411535,
            "unit": "iter/sec",
            "range": "stddev: 0.00015155560592764155",
            "extra": "mean: 27.857821250000075 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 34.367571590552984,
            "unit": "iter/sec",
            "range": "stddev: 0.00020719886006525994",
            "extra": "mean: 29.09719697142878 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 132.2246963502721,
            "unit": "iter/sec",
            "range": "stddev: 0.00033205433841795406",
            "extra": "mean: 7.562883694214982 msec\nrounds: 121"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 40.158619470307656,
            "unit": "iter/sec",
            "range": "stddev: 0.0004429701716803053",
            "extra": "mean: 24.90125440540546 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 60.14154657526043,
            "unit": "iter/sec",
            "range": "stddev: 0.00021919953345677452",
            "extra": "mean: 16.62744071186483 msec\nrounds: 59"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 92.93750082467773,
            "unit": "iter/sec",
            "range": "stddev: 0.0003142811127215322",
            "extra": "mean: 10.75991920512747 msec\nrounds: 78"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 131.04204248840603,
            "unit": "iter/sec",
            "range": "stddev: 0.0029744915486383263",
            "extra": "mean: 7.631138686566757 msec\nrounds: 134"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 68.66512611744075,
            "unit": "iter/sec",
            "range": "stddev: 0.0002449185844936692",
            "extra": "mean: 14.563433529411414 msec\nrounds: 68"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 41408.89134667448,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017080432352881704",
            "extra": "mean: 24.149402881328513 usec\nrounds: 17700"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 46492.71503220796,
            "unit": "iter/sec",
            "range": "stddev: 0.0000019183539109184713",
            "extra": "mean: 21.50874603273324 usec\nrounds: 17014"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 71831.38752803109,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012490825454067115",
            "extra": "mean: 13.921490791330813 usec\nrounds: 13737"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 50029.15939915144,
            "unit": "iter/sec",
            "range": "stddev: 0.000009340086129882862",
            "extra": "mean: 19.988343038539266 usec\nrounds: 9136"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 100969.4337422365,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011067316005936873",
            "extra": "mean: 9.903987404276094 usec\nrounds: 21674"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 93910.51173467861,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012944146233940004",
            "extra": "mean: 10.648435212718866 usec\nrounds: 19510"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 46471.121100875374,
            "unit": "iter/sec",
            "range": "stddev: 0.0000075128404868219015",
            "extra": "mean: 21.518740592233378 usec\nrounds: 9726"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 42104.39220970828,
            "unit": "iter/sec",
            "range": "stddev: 0.000008232918484663268",
            "extra": "mean: 23.750491279373545 usec\nrounds: 9231"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4499.201814216032,
            "unit": "iter/sec",
            "range": "stddev: 0.0008412939007817499",
            "extra": "mean: 222.26164579688805 usec\nrounds: 2284"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1648.9270854099955,
            "unit": "iter/sec",
            "range": "stddev: 0.00014588166005681822",
            "extra": "mean: 606.4549541627283 usec\nrounds: 1069"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1357.6498894471385,
            "unit": "iter/sec",
            "range": "stddev: 0.0012246840737302218",
            "extra": "mean: 736.5669218352158 usec\nrounds: 1177"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 8850.909563449757,
            "unit": "iter/sec",
            "range": "stddev: 0.0008189103551570506",
            "extra": "mean: 112.98273842154558 usec\nrounds: 4232"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 106940.14972425862,
            "unit": "iter/sec",
            "range": "stddev: 8.467888463687852e-7",
            "extra": "mean: 9.351024873057169 usec\nrounds: 19499"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 14385.388959951068,
            "unit": "iter/sec",
            "range": "stddev: 0.000004378122407710208",
            "extra": "mean: 69.51497820350917 usec\nrounds: 4542"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 114755.93142750436,
            "unit": "iter/sec",
            "range": "stddev: 9.175149801825634e-7",
            "extra": "mean: 8.714146515657342 usec\nrounds: 24366"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 17997.799611438375,
            "unit": "iter/sec",
            "range": "stddev: 0.0000042863556657011355",
            "extra": "mean: 55.56234770857528 usec\nrounds: 8139"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 106.98982034235912,
            "unit": "iter/sec",
            "range": "stddev: 0.003510921265426294",
            "extra": "mean: 9.34668360784304 msec\nrounds: 102"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 79.36527827555597,
            "unit": "iter/sec",
            "range": "stddev: 0.0000723806261593816",
            "extra": "mean: 12.59996842105188 msec\nrounds: 76"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 813.0135916779244,
            "unit": "iter/sec",
            "range": "stddev: 0.001515644323929132",
            "extra": "mean: 1.2299917372059757 msec\nrounds: 723"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 181.8832660472905,
            "unit": "iter/sec",
            "range": "stddev: 0.00949696933993165",
            "extra": "mean: 5.4980319065746 msec\nrounds: 289"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 114.92734155553812,
            "unit": "iter/sec",
            "range": "stddev: 0.0034199442413668834",
            "extra": "mean: 8.701149669565396 msec\nrounds: 115"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 741.9726229745147,
            "unit": "iter/sec",
            "range": "stddev: 0.001993736404125284",
            "extra": "mean: 1.3477586221322724 msec\nrounds: 741"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 65340.09743381164,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013491270772238314",
            "extra": "mean: 15.304537937259463 usec\nrounds: 22155"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 19.012110340381916,
            "unit": "iter/sec",
            "range": "stddev: 0.00035574237278223903",
            "extra": "mean: 52.59805366666686 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 53.55198902011029,
            "unit": "iter/sec",
            "range": "stddev: 0.0001789863526573609",
            "extra": "mean: 18.673442729166823 msec\nrounds: 48"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 12.874069953622248,
            "unit": "iter/sec",
            "range": "stddev: 0.01020619729275144",
            "extra": "mean: 77.67551392857237 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 22.165951088587267,
            "unit": "iter/sec",
            "range": "stddev: 0.012857514388188985",
            "extra": "mean: 45.11423832000048 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 13.2980033626412,
            "unit": "iter/sec",
            "range": "stddev: 0.008167668880655145",
            "extra": "mean: 75.19925907142978 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 14.396836059167748,
            "unit": "iter/sec",
            "range": "stddev: 0.00855739675550282",
            "extra": "mean: 69.45970600000066 msec\nrounds: 15"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "33a97323cb2acfc7c1167f1a59624a8bb585cfb3",
          "message": "feat(rust-vm): add per-instruction tracing and align target help\n\n`oort-vm --trace` prints one stderr line per executed instruction with the\nproto, pc, opcode, raw operands, source line and result register; it also\nworks with `--link`.\n\n- tracing goes through `execute::<TRACE>`, so the normal path keeps no\n  per-instruction branch (A/B against the previous binary is within noise)\n- opcode name tables for the dynamic and typed VMs; `trace_check` in\n  rust_vm_check.py asserts traced output and no leakage without the flag\n- fix the -t thir/tbc/tvm help text: typed targets compile and link typed\n  units to bytecode (thir is the per-module typed HIR view)\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-25T19:50:52+08:00",
          "tree_id": "8d37de4c9b936d8cc0f261c954b3b247f73d46b7",
          "url": "https://github.com/fyabc/oort-lang/commit/33a97323cb2acfc7c1167f1a59624a8bb585cfb3"
        },
        "date": 1795607502590,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 27.025631798351906,
            "unit": "iter/sec",
            "range": "stddev: 0.000166588406705334",
            "extra": "mean: 37.00191016666565 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.376568193197594,
            "unit": "iter/sec",
            "range": "stddev: 0.0013718409900050298",
            "extra": "mean: 420.7747973999993 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 39.53877907454866,
            "unit": "iter/sec",
            "range": "stddev: 0.00010939731587464673",
            "extra": "mean: 25.291625674999807 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 35.848725702303135,
            "unit": "iter/sec",
            "range": "stddev: 0.0007265241362381435",
            "extra": "mean: 27.89499432432417 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 34.83323070237945,
            "unit": "iter/sec",
            "range": "stddev: 0.00017642404278191316",
            "extra": "mean: 28.708218555555632 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 137.51980193653094,
            "unit": "iter/sec",
            "range": "stddev: 0.00005549671000232164",
            "extra": "mean: 7.271680048386971 msec\nrounds: 124"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 40.578235637700686,
            "unit": "iter/sec",
            "range": "stddev: 0.00021550573007823163",
            "extra": "mean: 24.643752600000024 msec\nrounds: 40"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 60.19260793884528,
            "unit": "iter/sec",
            "range": "stddev: 0.00023133026126294777",
            "extra": "mean: 16.613335661016446 msec\nrounds: 59"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 93.74319360633416,
            "unit": "iter/sec",
            "range": "stddev: 0.00029697871838703176",
            "extra": "mean: 10.667441139240543 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 134.35468515174279,
            "unit": "iter/sec",
            "range": "stddev: 0.0016562651583080447",
            "extra": "mean: 7.442985697674634 msec\nrounds: 129"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 69.52840318653163,
            "unit": "iter/sec",
            "range": "stddev: 0.0001181017573626992",
            "extra": "mean: 14.382611338235224 msec\nrounds: 68"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 41684.17331680412,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017491100086537921",
            "extra": "mean: 23.989920404559648 usec\nrounds: 18192"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 46054.43007416451,
            "unit": "iter/sec",
            "range": "stddev: 0.0000016468199799044849",
            "extra": "mean: 21.713437738554866 usec\nrounds: 16768"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 72878.71498292999,
            "unit": "iter/sec",
            "range": "stddev: 0.000001233703118764138",
            "extra": "mean: 13.721427446055063 usec\nrounds: 15106"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 50423.783486713844,
            "unit": "iter/sec",
            "range": "stddev: 0.0000074916128788306944",
            "extra": "mean: 19.83191126987704 usec\nrounds: 13434"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 102846.84835631886,
            "unit": "iter/sec",
            "range": "stddev: 8.865461131220129e-7",
            "extra": "mean: 9.72319537236029 usec\nrounds: 28049"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 95987.64732872664,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010148361920641663",
            "extra": "mean: 10.418007189772277 usec\nrounds: 24201"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 47288.09921587097,
            "unit": "iter/sec",
            "range": "stddev: 0.000005669968096032329",
            "extra": "mean: 21.146969672749652 usec\nrounds: 11277"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 38730.936940384316,
            "unit": "iter/sec",
            "range": "stddev: 0.00021501592837139618",
            "extra": "mean: 25.819153343468727 usec\nrounds: 11171"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4919.267494636184,
            "unit": "iter/sec",
            "range": "stddev: 0.000037491523652492323",
            "extra": "mean: 203.28229784014977 usec\nrounds: 2639"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1690.882161822264,
            "unit": "iter/sec",
            "range": "stddev: 0.000131790895961286",
            "extra": "mean: 591.4072680986237 usec\nrounds: 1257"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1414.6130108731375,
            "unit": "iter/sec",
            "range": "stddev: 0.000899172508595507",
            "extra": "mean: 706.9071133332592 usec\nrounds: 1050"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9341.378603801542,
            "unit": "iter/sec",
            "range": "stddev: 0.0004444734618155365",
            "extra": "mean: 107.05058026371425 usec\nrounds: 4398"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 103354.0761816925,
            "unit": "iter/sec",
            "range": "stddev: 0.000001605873857908845",
            "extra": "mean: 9.675477126243559 usec\nrounds: 15979"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 14395.59235891195,
            "unit": "iter/sec",
            "range": "stddev: 0.000002908351724570919",
            "extra": "mean: 69.46570693778537 usec\nrounds: 5016"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 113194.58559681584,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010460804378813046",
            "extra": "mean: 8.834344811878793 usec\nrounds: 26368"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 18041.512849713366,
            "unit": "iter/sec",
            "range": "stddev: 0.00000260888686651903",
            "extra": "mean: 55.42772428953415 usec\nrounds: 9325"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 109.21571365981211,
            "unit": "iter/sec",
            "range": "stddev: 0.0026035620673556855",
            "extra": "mean: 9.156191600000213 msec\nrounds: 110"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 78.27466171768637,
            "unit": "iter/sec",
            "range": "stddev: 0.0025979915786404563",
            "extra": "mean: 12.775526307692076 msec\nrounds: 78"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 863.1068874869181,
            "unit": "iter/sec",
            "range": "stddev: 0.00003339247974239744",
            "extra": "mean: 1.1586050517006872 msec\nrounds: 735"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 216.9094807491437,
            "unit": "iter/sec",
            "range": "stddev: 0.006465731272676562",
            "extra": "mean: 4.61021803448279 msec\nrounds: 290"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 117.16447744515503,
            "unit": "iter/sec",
            "range": "stddev: 0.0027417574231691187",
            "extra": "mean: 8.535010114034796 msec\nrounds: 114"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 747.0755015376437,
            "unit": "iter/sec",
            "range": "stddev: 0.0017653187444710103",
            "extra": "mean: 1.3385527941175728 msec\nrounds: 748"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 65721.00577474858,
            "unit": "iter/sec",
            "range": "stddev: 0.000001214172179268463",
            "extra": "mean: 15.2158353057984 usec\nrounds: 24166"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 19.053640703771865,
            "unit": "iter/sec",
            "range": "stddev: 0.00041762552077307676",
            "extra": "mean: 52.48340805555548 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 54.38240601910662,
            "unit": "iter/sec",
            "range": "stddev: 0.0001951911243638749",
            "extra": "mean: 18.38830006249929 msec\nrounds: 48"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 12.906706786906533,
            "unit": "iter/sec",
            "range": "stddev: 0.008859090725455874",
            "extra": "mean: 77.47909800000029 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 23.487336401487667,
            "unit": "iter/sec",
            "range": "stddev: 0.008163240294515463",
            "extra": "mean: 42.57613476923083 msec\nrounds: 26"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 13.528736018552571,
            "unit": "iter/sec",
            "range": "stddev: 0.007705606507432762",
            "extra": "mean: 73.91673535714308 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 14.504567418174512,
            "unit": "iter/sec",
            "range": "stddev: 0.006900343390341476",
            "extra": "mean: 68.94380033333363 msec\nrounds: 15"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "6728d1229150ca92d760ca656bb00d73b4479933",
          "message": "feat(rust-vm): add --disasm for kind=0/1/2 artifacts\n\n`oort-vm --disasm <file.obc>` prints a Python-shaped text disassembly\nwithout executing the program; `--disasm --link` links v12 artifacts first\nand disassembles the merged module.\n\n- disasm.rs formats operands per ABC/ABx/AsBx (registers, constants, jump\n  targets, argc), previews constant-pool descriptors and prints source\n  lines; typed output includes signatures, register types and cells\n- move kind=0 opcode constants and names into opcodes.rs (full spec 12),\n  shared by the VM, --trace and the disassembler; the typed opcodes module\n  is now crate-visible\n- disasm_check in rust_vm_check.py covers dynamic and typed artifacts\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-25T19:55:43+08:00",
          "tree_id": "123ee663c0b0cefb0f62578a4fa9b577aed1998b",
          "url": "https://github.com/fyabc/oort-lang/commit/6728d1229150ca92d760ca656bb00d73b4479933"
        },
        "date": 1795607794186,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 43.5520824909603,
            "unit": "iter/sec",
            "range": "stddev: 0.00012980171252925676",
            "extra": "mean: 22.961014555562542 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.3870491169581123,
            "unit": "iter/sec",
            "range": "stddev: 0.004053241201375304",
            "extra": "mean: 418.92728260000354 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 39.433002243770936,
            "unit": "iter/sec",
            "range": "stddev: 0.00022285258359507542",
            "extra": "mean: 25.359469051280914 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 34.65784290660896,
            "unit": "iter/sec",
            "range": "stddev: 0.00019784756939932767",
            "extra": "mean: 28.85349797143054 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 32.23866197640525,
            "unit": "iter/sec",
            "range": "stddev: 0.00035004379898610825",
            "extra": "mean: 31.018657062500843 msec\nrounds: 32"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 143.25823287211406,
            "unit": "iter/sec",
            "range": "stddev: 0.00030503705576567005",
            "extra": "mean: 6.980401614284152 msec\nrounds: 140"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 39.81011546697354,
            "unit": "iter/sec",
            "range": "stddev: 0.0002806259627991615",
            "extra": "mean: 25.11924389743606 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 58.40948618636905,
            "unit": "iter/sec",
            "range": "stddev: 0.00017991486856132598",
            "extra": "mean: 17.12050670689462 msec\nrounds: 58"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 173.83806365241063,
            "unit": "iter/sec",
            "range": "stddev: 0.00006458628286913389",
            "extra": "mean: 5.752480089743181 msec\nrounds: 156"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 139.90811457723478,
            "unit": "iter/sec",
            "range": "stddev: 0.0015047497395092894",
            "extra": "mean: 7.147548253521498 msec\nrounds: 142"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 68.48781184448181,
            "unit": "iter/sec",
            "range": "stddev: 0.00017529676734356483",
            "extra": "mean: 14.601138115943062 msec\nrounds: 69"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 39682.8163693242,
            "unit": "iter/sec",
            "range": "stddev: 0.000002194700982458003",
            "extra": "mean: 25.19982429404947 usec\nrounds: 20614"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 47272.801046996516,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018812375837255614",
            "extra": "mean: 21.153813141003525 usec\nrounds: 22327"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 66294.69192370659,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015668756988121144",
            "extra": "mean: 15.084163919953387 usec\nrounds: 17960"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 40975.27154253874,
            "unit": "iter/sec",
            "range": "stddev: 0.000006815753259131441",
            "extra": "mean: 24.404963343851023 usec\nrounds: 14977"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 104970.7315367784,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011497474006703114",
            "extra": "mean: 9.526464999909349 usec\nrounds: 22000"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 99323.7976207416,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012297826702364682",
            "extra": "mean: 10.068080600566685 usec\nrounds: 27444"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 41437.38469961573,
            "unit": "iter/sec",
            "range": "stddev: 0.000005439790080824727",
            "extra": "mean: 24.132797164905863 usec\nrounds: 14179"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 31693.840848717144,
            "unit": "iter/sec",
            "range": "stddev: 0.00018167906140422694",
            "extra": "mean: 31.551871695616104 usec\nrounds: 13920"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4688.562561376075,
            "unit": "iter/sec",
            "range": "stddev: 0.000033831562749132147",
            "extra": "mean: 213.28498594385906 usec\nrounds: 2490"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1743.5183101223554,
            "unit": "iter/sec",
            "range": "stddev: 0.00012785587956652973",
            "extra": "mean: 573.5529097654402 usec\nrounds: 1618"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1430.6959308738901,
            "unit": "iter/sec",
            "range": "stddev: 0.0007218416872844179",
            "extra": "mean: 698.9605397068441 usec\nrounds: 1297"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 10463.97618484395,
            "unit": "iter/sec",
            "range": "stddev: 0.0003340564842770558",
            "extra": "mean: 95.56596673532214 usec\nrounds: 13137"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 119531.55781741098,
            "unit": "iter/sec",
            "range": "stddev: 9.627314928906166e-7",
            "extra": "mean: 8.36599152775653 usec\nrounds: 33639"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 16145.565283963628,
            "unit": "iter/sec",
            "range": "stddev: 0.0000034862760313536896",
            "extra": "mean: 61.9365121265365 usec\nrounds: 6391"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 122449.21994298293,
            "unit": "iter/sec",
            "range": "stddev: 9.629811654000927e-7",
            "extra": "mean: 8.166650636611964 usec\nrounds: 31254"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 20766.283207384495,
            "unit": "iter/sec",
            "range": "stddev: 0.000002537295880895041",
            "extra": "mean: 48.154982286112705 usec\nrounds: 10331"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 105.55066391217515,
            "unit": "iter/sec",
            "range": "stddev: 0.00007648453213377283",
            "extra": "mean: 9.474123259253618 msec\nrounds: 27"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 77.99891835840005,
            "unit": "iter/sec",
            "range": "stddev: 0.00009842125897402022",
            "extra": "mean: 12.820690607593606 msec\nrounds: 79"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 829.1398067165654,
            "unit": "iter/sec",
            "range": "stddev: 0.0006963225601052891",
            "extra": "mean: 1.2060692200511387 msec\nrounds: 768"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 297.8961024381677,
            "unit": "iter/sec",
            "range": "stddev: 0.004153778665377819",
            "extra": "mean: 3.35687507092364 msec\nrounds: 423"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 118.7313301398161,
            "unit": "iter/sec",
            "range": "stddev: 0.0015030967734048866",
            "extra": "mean: 8.422376796608074 msec\nrounds: 118"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 927.3552195953388,
            "unit": "iter/sec",
            "range": "stddev: 0.0012169057718910818",
            "extra": "mean: 1.0783354413386064 msec\nrounds: 895"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 62577.869513204365,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015526890794705444",
            "extra": "mean: 15.980090210469584 usec\nrounds: 25119"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 24.002158298077276,
            "unit": "iter/sec",
            "range": "stddev: 0.00015900811633608647",
            "extra": "mean: 41.66291995833168 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 64.24668482341775,
            "unit": "iter/sec",
            "range": "stddev: 0.00004978728630673332",
            "extra": "mean: 15.565005459013234 msec\nrounds: 61"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 13.12125611527239,
            "unit": "iter/sec",
            "range": "stddev: 0.012676495470006285",
            "extra": "mean: 76.21221560000322 msec\nrounds: 15"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 27.34779579769965,
            "unit": "iter/sec",
            "range": "stddev: 0.005286284580947648",
            "extra": "mean: 36.56601824137193 msec\nrounds: 29"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 13.260288078761985,
            "unit": "iter/sec",
            "range": "stddev: 0.001765552288896465",
            "extra": "mean: 75.41314291667807 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 16.258249648663526,
            "unit": "iter/sec",
            "range": "stddev: 0.004739922611354319",
            "extra": "mean: 61.507236117647075 msec\nrounds: 17"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "3f5775fc5d76a87d4766b7f36e744e50246f1bb0",
          "message": "chore(benchmarks): record the 0.6.0 snapshot\n\nRESULTS.md is regenerated from the 0.6.0 release-prep commit and the\nhistory gains a 0.6.0 milestone: fib(15) 29.43 ms (3.12x), loop 10000\n67.59 ms (2.11x). Python VM numbers are unchanged within noise; the\nrelease work is the typed backend, module artifacts/cache, collection\nsurface, closures, big integers and the new diagnostics, with no Python\nVM micro-optimizations.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-25T20:09:37+08:00",
          "tree_id": "25d956d8f6dee6f2cf968d5bad234652f3621c1f",
          "url": "https://github.com/fyabc/oort-lang/commit/3f5775fc5d76a87d4766b7f36e744e50246f1bb0"
        },
        "date": 1795608629338,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 19.954699877981522,
            "unit": "iter/sec",
            "range": "stddev: 0.00032656757773867216",
            "extra": "mean: 50.11350739999969 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.8019871090649906,
            "unit": "iter/sec",
            "range": "stddev: 0.004493941980762308",
            "extra": "mean: 554.9429266000004 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 30.46069710443157,
            "unit": "iter/sec",
            "range": "stddev: 0.00020611315871774298",
            "extra": "mean: 32.82918958064539 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 27.047033869401847,
            "unit": "iter/sec",
            "range": "stddev: 0.0028281424416021187",
            "extra": "mean: 36.97263089285713 msec\nrounds: 28"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 26.454163726841795,
            "unit": "iter/sec",
            "range": "stddev: 0.00022406510917391106",
            "extra": "mean: 37.80123274074043 msec\nrounds: 27"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 103.81831349737092,
            "unit": "iter/sec",
            "range": "stddev: 0.00013618396418591452",
            "extra": "mean: 9.632211950980341 msec\nrounds: 102"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 31.136887878602625,
            "unit": "iter/sec",
            "range": "stddev: 0.0005443164735906798",
            "extra": "mean: 32.11624758064544 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 46.057335533455785,
            "unit": "iter/sec",
            "range": "stddev: 0.0009353429268734477",
            "extra": "mean: 21.7120679782617 msec\nrounds: 46"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 69.41358605947711,
            "unit": "iter/sec",
            "range": "stddev: 0.0007800754640048109",
            "extra": "mean: 14.406401639344043 msec\nrounds: 61"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 100.33029686358141,
            "unit": "iter/sec",
            "range": "stddev: 0.004260957738823406",
            "extra": "mean: 9.9670790505055 msec\nrounds: 99"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 53.64813953642066,
            "unit": "iter/sec",
            "range": "stddev: 0.00015347415726457667",
            "extra": "mean: 18.63997537735898 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 31843.340218435318,
            "unit": "iter/sec",
            "range": "stddev: 0.0000024304567838443765",
            "extra": "mean: 31.40374072381584 usec\nrounds: 13125"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 35730.00242566171,
            "unit": "iter/sec",
            "range": "stddev: 0.0000024998602021780927",
            "extra": "mean: 27.987683518369654 usec\nrounds: 12699"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 54753.95832598246,
            "unit": "iter/sec",
            "range": "stddev: 0.0000022485685878142973",
            "extra": "mean: 18.26351976319982 usec\nrounds: 10980"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 38279.316114684385,
            "unit": "iter/sec",
            "range": "stddev: 0.0000164798141409986",
            "extra": "mean: 26.123768695449304 usec\nrounds: 6753"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 79672.19873792323,
            "unit": "iter/sec",
            "range": "stddev: 0.000001513556441117161",
            "extra": "mean: 12.551429681129276 usec\nrounds: 20855"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 74213.51703922224,
            "unit": "iter/sec",
            "range": "stddev: 0.000001705964485056763",
            "extra": "mean: 13.474634270081753 usec\nrounds: 17543"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 36184.937860438804,
            "unit": "iter/sec",
            "range": "stddev: 0.000009280746964417919",
            "extra": "mean: 27.635808132568485 usec\nrounds: 8386"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 32687.816250219177,
            "unit": "iter/sec",
            "range": "stddev: 0.000009323538897798002",
            "extra": "mean: 30.592438245038615 usec\nrounds: 8137"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3855.248701435078,
            "unit": "iter/sec",
            "range": "stddev: 0.00004779186465345133",
            "extra": "mean: 259.3866381766136 usec\nrounds: 2106"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1156.4026565532627,
            "unit": "iter/sec",
            "range": "stddev: 0.0016149203603075324",
            "extra": "mean: 864.7506941747855 usec\nrounds: 824"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1082.8102791150995,
            "unit": "iter/sec",
            "range": "stddev: 0.00021320881420258333",
            "extra": "mean: 923.5228176973216 usec\nrounds: 938"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6859.089819857913,
            "unit": "iter/sec",
            "range": "stddev: 0.0009329684682282339",
            "extra": "mean: 145.79193832757173 usec\nrounds: 8383"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 81940.88852576968,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013020174512241028",
            "extra": "mean: 12.203919410582285 usec\nrounds: 17645"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 10795.642951192507,
            "unit": "iter/sec",
            "range": "stddev: 0.00001465955794110976",
            "extra": "mean: 92.62996233953237 usec\nrounds: 3505"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 84272.45955710928,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018558733420595248",
            "extra": "mean: 11.866272863702592 usec\nrounds: 21989"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 13915.80161352118,
            "unit": "iter/sec",
            "range": "stddev: 0.000003885086909981011",
            "extra": "mean: 71.86075425423985 usec\nrounds: 6523"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 85.65739696593128,
            "unit": "iter/sec",
            "range": "stddev: 0.0001220407476229718",
            "extra": "mean: 11.674414999999737 msec\nrounds: 85"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 58.96135128135775,
            "unit": "iter/sec",
            "range": "stddev: 0.005565145130657056",
            "extra": "mean: 16.960262583333595 msec\nrounds: 60"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 658.7839201175241,
            "unit": "iter/sec",
            "range": "stddev: 0.00005519515513110315",
            "extra": "mean: 1.517948403812899 msec\nrounds: 577"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 139.91280886337336,
            "unit": "iter/sec",
            "range": "stddev: 0.012348922783472884",
            "extra": "mean: 7.147308442478005 msec\nrounds: 226"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 93.36391098628789,
            "unit": "iter/sec",
            "range": "stddev: 0.00011722052092244337",
            "extra": "mean: 10.71077667415697 msec\nrounds: 89"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 546.4700109326142,
            "unit": "iter/sec",
            "range": "stddev: 0.0035644139842563967",
            "extra": "mean: 1.8299265833332456 msec\nrounds: 528"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 50990.80694475085,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018030040004375192",
            "extra": "mean: 19.611378205555994 usec\nrounds: 14545"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 14.682730031982375,
            "unit": "iter/sec",
            "range": "stddev: 0.0005813700402235",
            "extra": "mean: 68.10722514285621 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 41.4765777372259,
            "unit": "iter/sec",
            "range": "stddev: 0.0017628835765745718",
            "extra": "mean: 24.109993026316726 msec\nrounds: 38"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.934006556652998,
            "unit": "iter/sec",
            "range": "stddev: 0.017069722481581992",
            "extra": "mean: 100.66431849999944 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 17.682280214696366,
            "unit": "iter/sec",
            "range": "stddev: 0.01564860346149498",
            "extra": "mean: 56.55379215000025 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 10.183277574426631,
            "unit": "iter/sec",
            "range": "stddev: 0.015344116028313504",
            "extra": "mean: 98.20021036363678 msec\nrounds: 11"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.988208613795099,
            "unit": "iter/sec",
            "range": "stddev: 0.0012724502403919015",
            "extra": "mean: 83.41529850000089 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "d8bfd73536eb62baafaf623c2ef2db85d93b2235",
          "message": "feat(core): support top-level declarations in the typed backend (B5)\n\nEntry modules may declare top-level val/var bindings: main initializes\nthem in module order via the new STORE_G (A=source register, Bx=name\nconstant) and functions can read/write var globals through LOAD_G, so a\nread before initialization fails at runtime with \"unknown name\", matching\nthe dynamic semantics. Immutable globals stay a checker error.\n\n- chained calls are now allowed: any function-typed expression can be a\n  callee (add(2)(3)), which 08_05 needs\n- dependency modules and the object->core boundary reject top-level\n  declarations explicitly: a linked program only runs the entry module's\n  main, and module-level values do not cross the boundary yet (OP 0028);\n  cross-module value exports wait for an export kind 4 design\n- HIR validation tracks TypedModule.global_types and checks every\n  Load/StoreGlobal against the declared type\n- the Rust GlobalTable gains value slots with interior mutability;\n  STORE_G bumps the version so cached LOAD_G targets refresh lazily,\n  which is exactly the hook U2a reserved\n- versions move to proto v11 / artifact v13 / bundle v6\n\n08_04/08_05 now run under -t tvm; covered by test_core_top_level.py and\nthe typed_top_level/typed_currying differentials.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-28T15:50:24+08:00",
          "tree_id": "0788ae48069ed7b3b64a72c2ad8e189575fb09de",
          "url": "https://github.com/fyabc/oort-lang/commit/d8bfd73536eb62baafaf623c2ef2db85d93b2235"
        },
        "date": 1795852280641,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 18.879818457706968,
            "unit": "iter/sec",
            "range": "stddev: 0.00039272890462241735",
            "extra": "mean: 52.966611000000796 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.4860607201295455,
            "unit": "iter/sec",
            "range": "stddev: 0.034127047172544056",
            "extra": "mean: 672.9200136000003 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 24.721224902360802,
            "unit": "iter/sec",
            "range": "stddev: 0.0023774851776206442",
            "extra": "mean: 40.451070040000445 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.641861366877063,
            "unit": "iter/sec",
            "range": "stddev: 0.0007590664959338376",
            "extra": "mean: 46.20674640909137 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 19.91660930857,
            "unit": "iter/sec",
            "range": "stddev: 0.006571910795615292",
            "extra": "mean: 50.209349619049156 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 97.35160386995686,
            "unit": "iter/sec",
            "range": "stddev: 0.0001380495918193487",
            "extra": "mean: 10.272044427083182 msec\nrounds: 96"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.032201299261075,
            "unit": "iter/sec",
            "range": "stddev: 0.0005946241421924466",
            "extra": "mean: 41.61083654166742 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 38.46713039069607,
            "unit": "iter/sec",
            "range": "stddev: 0.000790345213564529",
            "extra": "mean: 25.996220405405314 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 63.49462152819337,
            "unit": "iter/sec",
            "range": "stddev: 0.0006091274821430018",
            "extra": "mean: 15.749365472727042 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 95.81171732830502,
            "unit": "iter/sec",
            "range": "stddev: 0.003335659016454909",
            "extra": "mean: 10.437136791666468 msec\nrounds: 96"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 43.07454209295169,
            "unit": "iter/sec",
            "range": "stddev: 0.00045290018683461495",
            "extra": "mean: 23.215568904762204 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29987.36658827147,
            "unit": "iter/sec",
            "range": "stddev: 0.0000027015935445985105",
            "extra": "mean: 33.34737637119212 usec\nrounds: 13492"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 30070.57076432679,
            "unit": "iter/sec",
            "range": "stddev: 0.000004128026353586375",
            "extra": "mean: 33.25510539315457 usec\nrounds: 12553"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 41862.064409008446,
            "unit": "iter/sec",
            "range": "stddev: 0.000002552494762247196",
            "extra": "mean: 23.887976240961645 usec\nrounds: 11322"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27411.896314597616,
            "unit": "iter/sec",
            "range": "stddev: 0.000011745749338573293",
            "extra": "mean: 36.480511545911234 usec\nrounds: 8791"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 71882.86316487088,
            "unit": "iter/sec",
            "range": "stddev: 0.000002376104289528552",
            "extra": "mean: 13.911521550086217 usec\nrounds: 21392"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 66302.0314078567,
            "unit": "iter/sec",
            "range": "stddev: 0.00000335849642316824",
            "extra": "mean: 15.082494137298808 usec\nrounds: 17995"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27638.629442301724,
            "unit": "iter/sec",
            "range": "stddev: 0.000007743249928498538",
            "extra": "mean: 36.18124415639333 usec\nrounds: 9027"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23509.327459208023,
            "unit": "iter/sec",
            "range": "stddev: 0.000010418770371442378",
            "extra": "mean: 42.53630826892603 usec\nrounds: 8139"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3069.6907539558283,
            "unit": "iter/sec",
            "range": "stddev: 0.000047613299976859826",
            "extra": "mean: 325.76571392780426 usec\nrounds: 1996"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1114.2996719291193,
            "unit": "iter/sec",
            "range": "stddev: 0.001298689132257064",
            "extra": "mean: 897.4246562136743 usec\nrounds: 861"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1044.6349019092156,
            "unit": "iter/sec",
            "range": "stddev: 0.00021408190252766052",
            "extra": "mean: 957.272247148129 usec\nrounds: 789"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6527.048203462967,
            "unit": "iter/sec",
            "range": "stddev: 0.0009540556606005811",
            "extra": "mean: 153.20861265731784 usec\nrounds: 3018"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 79602.2758310847,
            "unit": "iter/sec",
            "range": "stddev: 0.0000016568270241470508",
            "extra": "mean: 12.5624548991789 usec\nrounds: 19789"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 9827.829583040955,
            "unit": "iter/sec",
            "range": "stddev: 0.000007783301396905094",
            "extra": "mean: 101.75186612165257 usec\nrounds: 3914"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 81369.52830080142,
            "unit": "iter/sec",
            "range": "stddev: 0.0000014795434431054045",
            "extra": "mean: 12.289612842577469 usec\nrounds: 20214"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 12642.022499276112,
            "unit": "iter/sec",
            "range": "stddev: 0.000006965486335251576",
            "extra": "mean: 79.10126722660559 usec\nrounds: 5834"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 73.41069862661163,
            "unit": "iter/sec",
            "range": "stddev: 0.005442763188846484",
            "extra": "mean: 13.621992689189538 msec\nrounds: 74"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 52.16841137082056,
            "unit": "iter/sec",
            "range": "stddev: 0.0004721732010367737",
            "extra": "mean: 19.16868798039213 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 574.6236355292853,
            "unit": "iter/sec",
            "range": "stddev: 0.0015897658021643251",
            "extra": "mean: 1.7402695228136607 msec\nrounds: 526"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 146.9537584115631,
            "unit": "iter/sec",
            "range": "stddev: 0.010622512253057994",
            "extra": "mean: 6.804861684444776 msec\nrounds: 225"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 83.87144738096868,
            "unit": "iter/sec",
            "range": "stddev: 0.004578030318781803",
            "extra": "mean: 11.923008738095422 msec\nrounds: 84"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 561.4648358357329,
            "unit": "iter/sec",
            "range": "stddev: 0.0023132112895122166",
            "extra": "mean: 1.7810554395833418 msec\nrounds: 480"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 43173.612649778646,
            "unit": "iter/sec",
            "range": "stddev: 0.000002578408841369959",
            "extra": "mean: 23.162296102295876 usec\nrounds: 14701"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.214135872793651,
            "unit": "iter/sec",
            "range": "stddev: 0.0020607403198907625",
            "extra": "mean: 81.87234941666628 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 41.93079293387981,
            "unit": "iter/sec",
            "range": "stddev: 0.0003363089153370658",
            "extra": "mean: 23.8488215945949 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.8097713901692,
            "unit": "iter/sec",
            "range": "stddev: 0.0009582488275510474",
            "extra": "mean: 101.93917474999914 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 17.759984097947225,
            "unit": "iter/sec",
            "range": "stddev: 0.012069179624597253",
            "extra": "mean: 56.30635672222163 msec\nrounds: 18"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.626160169301754,
            "unit": "iter/sec",
            "range": "stddev: 0.0011796887596626166",
            "extra": "mean: 115.92643544444472 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.09956019962889,
            "unit": "iter/sec",
            "range": "stddev: 0.012799891037327864",
            "extra": "mean: 90.09365974999935 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "8e6e2c1d3739064728c07b2a8413338ca20e2d04",
          "message": "feat(core): add generic functions with inference and monomorphization (OP 0033)\n\ndef f[T](x: T) -> T { x } now works across all targets. The checker reuses\nthe machinery OP 0022 built for constructors: the signature becomes a\nForallType scheme, the body is checked once against rigid parameters (no\nbounds, so operators on T stay rejected), and each call site unifies argument\nor expected types to solve the parameters, recording the instantiation in\nmetadata for the backend.\n\n- eval/vm erase: the HIR carries no types, so lifting the type_params\n  rejection is the whole change; one function serves every instantiation\n- tvm/tbc monomorphize: a pre-pass rewrites each same-module generic call to\n  a cloned declaration with substituted metadata, stripped type parameters\n  and an internal <generic:{module_id}:{name}:{N}> name. The module-id salt\n  fixes a real cross-module hazard found while reviewing this against C++\n  template linkage: two linked modules with same-named private generics\n  produced identical internal names, and since instantiations are called by\n  name through the merged globals table, the second silently shadowed the\n  first and dispatched arguments to the wrong instantiation (regression test\n  included)\n- lambdas and generic instantiations now share the is_internal_function_name\n  predicate: excluded from exports, interface hashes and collision checks\n- bounds, variance, defaults, generic lambdas/methods/classes and explicit\n  type-argument syntax stay explicitly rejected; cross-module generic calls\n  on the typed path wait for an export kind 4 design\n- OP 0033 records the cross-language survey (ML-style checking, C++ COMDAT/\n  ODR linkage, Go dictionaries) and how the three generic carriers split\n  across proposals with design 03 #2.5 as the shared frame\n\nExample 08_24; three-target tests, nine error cases, dedup check and the\nlinked-module regression; typed_generic_functions differential.\n\nCo-Authored-By: Claude Code <noreply@anthropic.com>",
          "timestamp": "2026-11-28T18:13:57+08:00",
          "tree_id": "a8067d6fd104480cfd0fecbd24e59da3ba2dab6c",
          "url": "https://github.com/fyabc/oort-lang/commit/8e6e2c1d3739064728c07b2a8413338ca20e2d04"
        },
        "date": 1795860886461,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 34.30009156109135,
            "unit": "iter/sec",
            "range": "stddev: 0.00025658635176500547",
            "extra": "mean: 29.15444112500154 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 3.146782565840545,
            "unit": "iter/sec",
            "range": "stddev: 0.06826753932142597",
            "extra": "mean: 317.7849053999978 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 57.41306593983175,
            "unit": "iter/sec",
            "range": "stddev: 0.0005701141496216922",
            "extra": "mean: 17.417638017241384 msec\nrounds: 58"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 52.93397333769964,
            "unit": "iter/sec",
            "range": "stddev: 0.0003406559562627786",
            "extra": "mean: 18.89145924528206 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 50.826403232983736,
            "unit": "iter/sec",
            "range": "stddev: 0.00022924752374886816",
            "extra": "mean: 19.67481341176334 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 200.49000729857147,
            "unit": "iter/sec",
            "range": "stddev: 0.0008101596878985835",
            "extra": "mean: 4.987779757575605 msec\nrounds: 198"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 57.881270927247876,
            "unit": "iter/sec",
            "range": "stddev: 0.0010795343674585805",
            "extra": "mean: 17.27674572413795 msec\nrounds: 58"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 87.28610902675132,
            "unit": "iter/sec",
            "range": "stddev: 0.0008306359976288478",
            "extra": "mean: 11.456576666666646 msec\nrounds: 87"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 110.57124011248423,
            "unit": "iter/sec",
            "range": "stddev: 0.0004174422689725528",
            "extra": "mean: 9.043943063157283 msec\nrounds: 95"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 200.099053094226,
            "unit": "iter/sec",
            "range": "stddev: 0.00010368694310144107",
            "extra": "mean: 4.997524898476672 msec\nrounds: 197"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 101.53318362618019,
            "unit": "iter/sec",
            "range": "stddev: 0.0001469069898786149",
            "extra": "mean: 9.848996793814228 msec\nrounds: 97"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 60475.99431013932,
            "unit": "iter/sec",
            "range": "stddev: 9.416489582557958e-7",
            "extra": "mean: 16.5354867068691 usec\nrounds: 24900"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 68012.1641173581,
            "unit": "iter/sec",
            "range": "stddev: 9.714152378160362e-7",
            "extra": "mean: 14.703252175220513 usec\nrounds: 26549"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 108199.4530634605,
            "unit": "iter/sec",
            "range": "stddev: 8.373029541812814e-7",
            "extra": "mean: 9.242190895488962 usec\nrounds: 16695"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 70156.88462804933,
            "unit": "iter/sec",
            "range": "stddev: 0.00000476683665738223",
            "extra": "mean: 14.253768611615223 usec\nrounds: 18389"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 150584.80916823732,
            "unit": "iter/sec",
            "range": "stddev: 7.349592397930885e-7",
            "extra": "mean: 6.640776088395302 usec\nrounds: 42816"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 144003.57501436723,
            "unit": "iter/sec",
            "range": "stddev: 6.821025737944799e-7",
            "extra": "mean: 6.944272042553319 usec\nrounds: 36112"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 69284.75049254771,
            "unit": "iter/sec",
            "range": "stddev: 0.0000037802515165766854",
            "extra": "mean: 14.433190462417274 usec\nrounds: 10380"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 63246.34152413036,
            "unit": "iter/sec",
            "range": "stddev: 0.000004213133404799863",
            "extra": "mean: 15.811191223107667 usec\nrounds: 17660"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6411.504890810364,
            "unit": "iter/sec",
            "range": "stddev: 0.00002524708628119153",
            "extra": "mean: 155.96962289357435 usec\nrounds: 3442"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2176.7309185800636,
            "unit": "iter/sec",
            "range": "stddev: 0.0007530499237627939",
            "extra": "mean: 459.40450951664945 usec\nrounds: 1366"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 2101.7734535413692,
            "unit": "iter/sec",
            "range": "stddev: 0.00009319312308388648",
            "extra": "mean: 475.78867185474087 usec\nrounds: 1542"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 13205.4936838749,
            "unit": "iter/sec",
            "range": "stddev: 0.00036583995033338953",
            "extra": "mean: 75.72605946728748 usec\nrounds: 6306"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 159642.45536630714,
            "unit": "iter/sec",
            "range": "stddev: 6.544434251752415e-7",
            "extra": "mean: 6.263997867643997 usec\nrounds: 31890"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 22301.443989310574,
            "unit": "iter/sec",
            "range": "stddev: 0.000001732001385158102",
            "extra": "mean: 44.840145798600105 usec\nrounds: 7188"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 166381.86350913797,
            "unit": "iter/sec",
            "range": "stddev: 8.320968805464548e-7",
            "extra": "mean: 6.010270464034551 usec\nrounds: 33339"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 26995.840723977613,
            "unit": "iter/sec",
            "range": "stddev: 0.000011579673180336621",
            "extra": "mean: 37.04274337015937 usec\nrounds: 12029"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 154.51631035855561,
            "unit": "iter/sec",
            "range": "stddev: 0.0028029420763262167",
            "extra": "mean: 6.471808689189488 msec\nrounds: 148"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 117.82713750326306,
            "unit": "iter/sec",
            "range": "stddev: 0.00011919623588782762",
            "extra": "mean: 8.4870092000012 msec\nrounds: 115"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1218.5623860697096,
            "unit": "iter/sec",
            "range": "stddev: 0.0006541104767105671",
            "extra": "mean: 820.6391494040367 usec\nrounds: 1091"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 358.8935551062924,
            "unit": "iter/sec",
            "range": "stddev: 0.0033200978908278743",
            "extra": "mean: 2.786341481400615 msec\nrounds: 457"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 175.89114391618972,
            "unit": "iter/sec",
            "range": "stddev: 0.001516800944988287",
            "extra": "mean: 5.685334563953314 msec\nrounds: 172"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1206.428394011205,
            "unit": "iter/sec",
            "range": "stddev: 0.0009690663836076069",
            "extra": "mean: 828.8929578946169 usec\nrounds: 1140"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 93201.6472541641,
            "unit": "iter/sec",
            "range": "stddev: 8.81401793528836e-7",
            "extra": "mean: 10.729424097762623 usec\nrounds: 30368"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 25.44878864081362,
            "unit": "iter/sec",
            "range": "stddev: 0.0005060631113328957",
            "extra": "mean: 39.29460117391383 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 77.945209845261,
            "unit": "iter/sec",
            "range": "stddev: 0.0003605851789087592",
            "extra": "mean: 12.82952476470623 msec\nrounds: 68"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 17.88988887712511,
            "unit": "iter/sec",
            "range": "stddev: 0.01296170574919131",
            "extra": "mean: 55.89749645000026 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 33.58334552501765,
            "unit": "iter/sec",
            "range": "stddev: 0.007480507746299837",
            "extra": "mean: 29.77666412820777 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 19.990282133665616,
            "unit": "iter/sec",
            "range": "stddev: 0.0047095317092031375",
            "extra": "mean: 50.02430647619029 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 22.029447820315536,
            "unit": "iter/sec",
            "range": "stddev: 0.0038966086276983887",
            "extra": "mean: 45.3937841818169 msec\nrounds: 22"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "e77a11ed9942244875a591aae38fa3e13675150e",
          "message": "feat(core): support typed classes, extended slices and keyed sorting (B7/B8)\n\nLower static classes and interfaces to typed factories and bound methods. Qualify member symbols and include inherited layouts in class ABI hashes.\n\nImplement stepped reads, list slice assignment and stable key/reverse sorting in both typed VMs. Update bytecode versions, specs and cross-backend regression coverage.",
          "timestamp": "2026-12-25T05:25:13+08:00",
          "tree_id": "4da882bb4ddababc08d2b857fcd58161b5e3d8b5",
          "url": "https://github.com/fyabc/oort-lang/commit/e77a11ed9942244875a591aae38fa3e13675150e"
        },
        "date": 1798147569755,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 23.076047163425397,
            "unit": "iter/sec",
            "range": "stddev: 0.0003251446823604477",
            "extra": "mean: 43.33497816666624 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.1812719408773193,
            "unit": "iter/sec",
            "range": "stddev: 0.0032515270939801437",
            "extra": "mean: 458.44811059999915 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 37.25291816984684,
            "unit": "iter/sec",
            "range": "stddev: 0.0002795469226224288",
            "extra": "mean: 26.843534657894725 msec\nrounds: 38"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 34.2751763337859,
            "unit": "iter/sec",
            "range": "stddev: 0.0004543021336813316",
            "extra": "mean: 29.17563400000002 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 33.20354254103167,
            "unit": "iter/sec",
            "range": "stddev: 0.0006226109302519808",
            "extra": "mean: 30.11726832353018 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 132.00083085621245,
            "unit": "iter/sec",
            "range": "stddev: 0.00011350586292255204",
            "extra": "mean: 7.575709891472523 msec\nrounds: 129"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 39.73149601692724,
            "unit": "iter/sec",
            "range": "stddev: 0.00030099040479080776",
            "extra": "mean: 25.168949076922733 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 59.52180304529779,
            "unit": "iter/sec",
            "range": "stddev: 0.0002728396542672499",
            "extra": "mean: 16.800566327585397 msec\nrounds: 58"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 97.2568817203066,
            "unit": "iter/sec",
            "range": "stddev: 0.0002459093146306212",
            "extra": "mean: 10.282048759036108 msec\nrounds: 83"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 130.13747497350067,
            "unit": "iter/sec",
            "range": "stddev: 0.0017987893906534257",
            "extra": "mean: 7.684181671756162 msec\nrounds: 131"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 64.71045852431105,
            "unit": "iter/sec",
            "range": "stddev: 0.000310167793595464",
            "extra": "mean: 15.453452545453844 msec\nrounds: 66"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 40199.92046762771,
            "unit": "iter/sec",
            "range": "stddev: 0.0000019948628296705124",
            "extra": "mean: 24.875671105003367 usec\nrounds: 18851"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 43127.10753458498,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017091195935930415",
            "extra": "mean: 23.1872726265741 usec\nrounds: 18054"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 69689.85352675234,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018774319084706612",
            "extra": "mean: 14.349291172152094 usec\nrounds: 14998"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 46907.07479788396,
            "unit": "iter/sec",
            "range": "stddev: 0.00000830216776796712",
            "extra": "mean: 21.318745718185596 usec\nrounds: 11035"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 94597.03761963334,
            "unit": "iter/sec",
            "range": "stddev: 0.000001416765119075281",
            "extra": "mean: 10.571155557966998 usec\nrounds: 27546"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 88499.59020767981,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018747098146511746",
            "extra": "mean: 11.299487349639978 usec\nrounds: 20197"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 44516.83692811193,
            "unit": "iter/sec",
            "range": "stddev: 0.000008348113631995232",
            "extra": "mean: 22.46341090259515 usec\nrounds: 11190"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 40783.96637528777,
            "unit": "iter/sec",
            "range": "stddev: 0.0000076281086686707395",
            "extra": "mean: 24.519439595407523 usec\nrounds: 10678"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4463.805567784881,
            "unit": "iter/sec",
            "range": "stddev: 0.0005351547108524809",
            "extra": "mean: 224.02409442224882 usec\nrounds: 2510"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1639.15947306905,
            "unit": "iter/sec",
            "range": "stddev: 0.00013368862972393096",
            "extra": "mean: 610.0687678226137 usec\nrounds: 1038"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1341.1602383278193,
            "unit": "iter/sec",
            "range": "stddev: 0.0009945149743948733",
            "extra": "mean: 745.6230593644921 usec\nrounds: 1196"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9491.180324265988,
            "unit": "iter/sec",
            "range": "stddev: 0.00008102306146816719",
            "extra": "mean: 105.36097364448042 usec\nrounds: 1328"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 104036.54069696595,
            "unit": "iter/sec",
            "range": "stddev: 8.88968316728433e-7",
            "extra": "mean: 9.61200740913489 usec\nrounds: 21595"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 14087.998979269702,
            "unit": "iter/sec",
            "range": "stddev: 0.0000032385157905023213",
            "extra": "mean: 70.98240150865189 usec\nrounds: 4640"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 110261.44028663135,
            "unit": "iter/sec",
            "range": "stddev: 9.675963697900485e-7",
            "extra": "mean: 9.069353687022762 usec\nrounds: 26105"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 16929.759076785882,
            "unit": "iter/sec",
            "range": "stddev: 0.00000589152475062072",
            "extra": "mean: 59.067585986572126 usec\nrounds: 9234"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 100.7679335915272,
            "unit": "iter/sec",
            "range": "stddev: 0.003241732594445912",
            "extra": "mean: 9.923791868687108 msec\nrounds: 99"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 72.55853969557587,
            "unit": "iter/sec",
            "range": "stddev: 0.003321289780528543",
            "extra": "mean: 13.781975273972792 msec\nrounds: 73"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 801.9546215974017,
            "unit": "iter/sec",
            "range": "stddev: 0.000044405920021902127",
            "extra": "mean: 1.2469533475698595 msec\nrounds: 679"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 212.92478402635467,
            "unit": "iter/sec",
            "range": "stddev: 0.006269193033170121",
            "extra": "mean: 4.696494137931005 msec\nrounds: 290"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 104.98465215143047,
            "unit": "iter/sec",
            "range": "stddev: 0.0027702546499235874",
            "extra": "mean: 9.525201822430143 msec\nrounds: 107"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 663.1914287840995,
            "unit": "iter/sec",
            "range": "stddev: 0.0022109887270286765",
            "extra": "mean: 1.5078602596438981 msec\nrounds: 674"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 61855.133974603734,
            "unit": "iter/sec",
            "range": "stddev: 0.000001804577898186519",
            "extra": "mean: 16.16680679101878 usec\nrounds: 21764"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 18.548794997057918,
            "unit": "iter/sec",
            "range": "stddev: 0.0011879339714551199",
            "extra": "mean: 53.911857894737274 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 53.383929791574865,
            "unit": "iter/sec",
            "range": "stddev: 0.00027704027679494253",
            "extra": "mean: 18.73222904166605 msec\nrounds: 48"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 12.463885946113612,
            "unit": "iter/sec",
            "range": "stddev: 0.010908910850500171",
            "extra": "mean: 80.23179964285632 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 23.096520751939604,
            "unit": "iter/sec",
            "range": "stddev: 0.009983232061929935",
            "extra": "mean: 43.29656447999952 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 12.961294166797343,
            "unit": "iter/sec",
            "range": "stddev: 0.0076499830004125215",
            "extra": "mean: 77.15278946153987 msec\nrounds: 13"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 14.732427194220895,
            "unit": "iter/sec",
            "range": "stddev: 0.008286577181976668",
            "extra": "mean: 67.87747781249998 msec\nrounds: 16"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "aecd4992899477a299dceacaf11d6d45dbb3bf56",
          "message": "feat(vm): expose typed Rust embedding API and root exports in v8 bundles (E1)",
          "timestamp": "2026-12-25T06:09:36+08:00",
          "tree_id": "0408a0c0f522254716f2f147f22a748136c5aafd",
          "url": "https://github.com/fyabc/oort-lang/commit/aecd4992899477a299dceacaf11d6d45dbb3bf56"
        },
        "date": 1798150231701,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 31.247632991801254,
            "unit": "iter/sec",
            "range": "stddev: 0.00006284103335920044",
            "extra": "mean: 32.00242399999961 msec\nrounds: 7"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.4996781401928274,
            "unit": "iter/sec",
            "range": "stddev: 0.002812089895163474",
            "extra": "mean: 400.05150420000035 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 42.64686383810158,
            "unit": "iter/sec",
            "range": "stddev: 0.0002382639972700295",
            "extra": "mean: 23.448383069767008 msec\nrounds: 43"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 38.101162969317265,
            "unit": "iter/sec",
            "range": "stddev: 0.0003476625300629098",
            "extra": "mean: 26.2459180263158 msec\nrounds: 38"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 35.28902985859188,
            "unit": "iter/sec",
            "range": "stddev: 0.0003024018317585216",
            "extra": "mean: 28.337418285714882 msec\nrounds: 35"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 158.55928225514242,
            "unit": "iter/sec",
            "range": "stddev: 0.00008966815196601793",
            "extra": "mean: 6.306789396226394 msec\nrounds: 159"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 42.777682743987285,
            "unit": "iter/sec",
            "range": "stddev: 0.000258917152980643",
            "extra": "mean: 23.37667530952357 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 64.74550244077506,
            "unit": "iter/sec",
            "range": "stddev: 0.00014535766724900048",
            "extra": "mean: 15.44508826562485 msec\nrounds: 64"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 111.69789165962338,
            "unit": "iter/sec",
            "range": "stddev: 0.00003755703518716414",
            "extra": "mean: 8.952720460000236 msec\nrounds: 100"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 153.1283852101866,
            "unit": "iter/sec",
            "range": "stddev: 0.0011958522935864198",
            "extra": "mean: 6.5304678726114895 msec\nrounds: 157"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 74.97687465761867,
            "unit": "iter/sec",
            "range": "stddev: 0.00018740007488247707",
            "extra": "mean: 13.337445773333343 msec\nrounds: 75"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 46258.6300026002,
            "unit": "iter/sec",
            "range": "stddev: 0.0000028215256690976018",
            "extra": "mean: 21.617587895356824 usec\nrounds: 21975"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 51153.627584147376,
            "unit": "iter/sec",
            "range": "stddev: 0.0000020071992765361426",
            "extra": "mean: 19.54895570905517 usec\nrounds: 18672"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 73759.17703928381,
            "unit": "iter/sec",
            "range": "stddev: 0.0000019127789533013446",
            "extra": "mean: 13.557634997302161 usec\nrounds: 18430"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 46745.07727898887,
            "unit": "iter/sec",
            "range": "stddev: 0.000007188184928200619",
            "extra": "mean: 21.39262695046358 usec\nrounds: 15317"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 115476.45129736865,
            "unit": "iter/sec",
            "range": "stddev: 0.000001073422470498062",
            "extra": "mean: 8.659774254967834 usec\nrounds: 39394"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 109535.494503862,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011061307521737022",
            "extra": "mean: 9.129460770040547 usec\nrounds: 30232"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 46065.5109513417,
            "unit": "iter/sec",
            "range": "stddev: 0.000007590457562299514",
            "extra": "mean: 21.708214656650284 usec\nrounds: 15597"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 37108.30389209189,
            "unit": "iter/sec",
            "range": "stddev: 0.00016955327855447218",
            "extra": "mean: 26.948146239933887 usec\nrounds: 14654"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 5073.201022370321,
            "unit": "iter/sec",
            "range": "stddev: 0.00003231028897155348",
            "extra": "mean: 197.11420769460779 usec\nrounds: 3327"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1852.8448383615953,
            "unit": "iter/sec",
            "range": "stddev: 0.0001214436628774548",
            "extra": "mean: 539.7106003135505 usec\nrounds: 1276"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1519.2818790335664,
            "unit": "iter/sec",
            "range": "stddev: 0.0008553451055806471",
            "extra": "mean: 658.2057048137191 usec\nrounds: 1101"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 10978.674882023779,
            "unit": "iter/sec",
            "range": "stddev: 0.00033529623716792035",
            "extra": "mean: 91.08567388559581 usec\nrounds: 13483"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 124581.486450255,
            "unit": "iter/sec",
            "range": "stddev: 9.912720649923654e-7",
            "extra": "mean: 8.0268748470849 usec\nrounds: 37602"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 17126.294999462676,
            "unit": "iter/sec",
            "range": "stddev: 0.0000032969536585494696",
            "extra": "mean: 58.38974512767498 usec\nrounds: 5285"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 135401.35830113408,
            "unit": "iter/sec",
            "range": "stddev: 8.847727306630245e-7",
            "extra": "mean: 7.385450283120419 usec\nrounds: 42913"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 21821.781991990418,
            "unit": "iter/sec",
            "range": "stddev: 0.000002682410367948234",
            "extra": "mean: 45.825771715941684 usec\nrounds: 11236"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 114.3970670057915,
            "unit": "iter/sec",
            "range": "stddev: 0.0019946096050897917",
            "extra": "mean: 8.741482855931732 msec\nrounds: 118"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 84.8180324957152,
            "unit": "iter/sec",
            "range": "stddev: 0.00010498066149839468",
            "extra": "mean: 11.78994572941217 msec\nrounds: 85"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 922.1315480568314,
            "unit": "iter/sec",
            "range": "stddev: 0.00002858940091634373",
            "extra": "mean: 1.0844439734301003 msec\nrounds: 828"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 291.2911952196622,
            "unit": "iter/sec",
            "range": "stddev: 0.004268903758669018",
            "extra": "mean: 3.4329908229663504 msec\nrounds: 418"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 129.99539816290667,
            "unit": "iter/sec",
            "range": "stddev: 0.001577337084640577",
            "extra": "mean: 7.692579999999903 msec\nrounds: 130"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 979.8802257460579,
            "unit": "iter/sec",
            "range": "stddev: 0.001233995738104525",
            "extra": "mean: 1.0205328913935612 msec\nrounds: 976"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 69540.13501482409,
            "unit": "iter/sec",
            "range": "stddev: 0.00000151318802150013",
            "extra": "mean: 14.380184907418238 usec\nrounds: 25602"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 21.02743268593372,
            "unit": "iter/sec",
            "range": "stddev: 0.00012456310241415374",
            "extra": "mean: 47.556923136363146 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 66.6453905700282,
            "unit": "iter/sec",
            "range": "stddev: 0.00006507904084016527",
            "extra": "mean: 15.004788650000359 msec\nrounds: 60"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 15.087490528214822,
            "unit": "iter/sec",
            "range": "stddev: 0.006460444246544046",
            "extra": "mean: 66.28007475000031 msec\nrounds: 16"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 30.869885131080444,
            "unit": "iter/sec",
            "range": "stddev: 0.005743009906479972",
            "extra": "mean: 32.394030484848784 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 15.097415265230952,
            "unit": "iter/sec",
            "range": "stddev: 0.004452578686041159",
            "extra": "mean: 66.23650356249922 msec\nrounds: 16"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 19.27370556116636,
            "unit": "iter/sec",
            "range": "stddev: 0.0043227699850039575",
            "extra": "mean: 51.88415880000008 msec\nrounds: 20"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "83147bcbc829156f636f97e1d6e390b148fc0c95",
          "message": "chore(deps): update filelock to 4.7.0 for the CI dependency audit",
          "timestamp": "2026-12-25T06:18:31+08:00",
          "tree_id": "a41188994e8c6e53e4cdafc30c406161811a920c",
          "url": "https://github.com/fyabc/oort-lang/commit/83147bcbc829156f636f97e1d6e390b148fc0c95"
        },
        "date": 1798150765181,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 26.65239673654331,
            "unit": "iter/sec",
            "range": "stddev: 0.00345182974971096",
            "extra": "mean: 37.52007783333392 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.0695736367623896,
            "unit": "iter/sec",
            "range": "stddev: 0.035412946315509015",
            "extra": "mean: 483.19131159999955 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 37.34410971652217,
            "unit": "iter/sec",
            "range": "stddev: 0.00026510619331406303",
            "extra": "mean: 26.777984736842434 msec\nrounds: 38"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 33.00238089076509,
            "unit": "iter/sec",
            "range": "stddev: 0.00047778372072540505",
            "extra": "mean: 30.300844151514703 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 30.673442343007284,
            "unit": "iter/sec",
            "range": "stddev: 0.0004438168769866333",
            "extra": "mean: 32.60149248387092 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 132.42329091390616,
            "unit": "iter/sec",
            "range": "stddev: 0.00013974606851411693",
            "extra": "mean: 7.551541674418448 msec\nrounds: 129"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 36.46239228947674,
            "unit": "iter/sec",
            "range": "stddev: 0.0009401462801648193",
            "extra": "mean: 27.4255181081085 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 54.87312017660391,
            "unit": "iter/sec",
            "range": "stddev: 0.00031590402345182906",
            "extra": "mean: 18.22385890909056 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 103.45593109687603,
            "unit": "iter/sec",
            "range": "stddev: 0.00008312999068736371",
            "extra": "mean: 9.665951380434642 msec\nrounds: 92"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 131.35784992595603,
            "unit": "iter/sec",
            "range": "stddev: 0.0018901509398793123",
            "extra": "mean: 7.612792083333286 msec\nrounds: 132"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 64.17664400162768,
            "unit": "iter/sec",
            "range": "stddev: 0.00021423860486974842",
            "extra": "mean: 15.581992725805943 msec\nrounds: 62"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 37504.3990121885,
            "unit": "iter/sec",
            "range": "stddev: 0.000008713188890619205",
            "extra": "mean: 26.66353884713661 usec\nrounds: 17157"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 42266.678714595946,
            "unit": "iter/sec",
            "range": "stddev: 0.0000032601826836340703",
            "extra": "mean: 23.659299249710624 usec\nrounds: 17193"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 64558.69959021829,
            "unit": "iter/sec",
            "range": "stddev: 0.0000024852986504365757",
            "extra": "mean: 15.489779167601395 usec\nrounds: 13671"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 37270.870803996724,
            "unit": "iter/sec",
            "range": "stddev: 0.000012429807727312636",
            "extra": "mean: 26.83060466332773 usec\nrounds: 11451"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 97598.69732055337,
            "unit": "iter/sec",
            "range": "stddev: 0.000001784375838209911",
            "extra": "mean: 10.246038394504362 usec\nrounds: 26384"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 91346.71292463667,
            "unit": "iter/sec",
            "range": "stddev: 0.000001648185856098337",
            "extra": "mean: 10.947301418771632 usec\nrounds: 22132"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 37666.21653297727,
            "unit": "iter/sec",
            "range": "stddev: 0.000009109517159264108",
            "extra": "mean: 26.548989838798565 usec\nrounds: 10235"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 31478.36521570115,
            "unit": "iter/sec",
            "range": "stddev: 0.000008393778027381156",
            "extra": "mean: 31.767850495018976 usec\nrounds: 10100"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 3879.958001560483,
            "unit": "iter/sec",
            "range": "stddev: 0.0005339476110750466",
            "extra": "mean: 257.73474857145607 usec\nrounds: 2275"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1532.8179000897433,
            "unit": "iter/sec",
            "range": "stddev: 0.00013492467216952896",
            "extra": "mean: 652.393216403235 usec\nrounds: 1012"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1257.6532912267992,
            "unit": "iter/sec",
            "range": "stddev: 0.0010014551040810355",
            "extra": "mean: 795.1317004263815 usec\nrounds: 938"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9414.25308164499,
            "unit": "iter/sec",
            "range": "stddev: 0.00043482748856723717",
            "extra": "mean: 106.2219159956199 usec\nrounds: 10928"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 105985.59025959401,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011817870643095312",
            "extra": "mean: 9.435244900279999 usec\nrounds: 17746"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 14537.876515470844,
            "unit": "iter/sec",
            "range": "stddev: 0.000004124074242519304",
            "extra": "mean: 68.78583670289296 usec\nrounds: 4501"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 112658.49657633834,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011697207545502505",
            "extra": "mean: 8.876383321185115 usec\nrounds: 24726"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 19360.56901465381,
            "unit": "iter/sec",
            "range": "stddev: 0.00000432472809842162",
            "extra": "mean: 51.651374463380215 usec\nrounds: 8153"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 98.49599531033016,
            "unit": "iter/sec",
            "range": "stddev: 0.003291800201767747",
            "extra": "mean: 10.152697039603611 msec\nrounds: 101"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 73.75916472777764,
            "unit": "iter/sec",
            "range": "stddev: 0.00013189907707882186",
            "extra": "mean: 13.557637260273918 msec\nrounds: 73"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 808.879253609007,
            "unit": "iter/sec",
            "range": "stddev: 0.00003909322666908208",
            "extra": "mean: 1.2362784625001348 msec\nrounds: 720"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 250.8906014213106,
            "unit": "iter/sec",
            "range": "stddev: 0.0049190623070408486",
            "extra": "mean: 3.9858009599998514 msec\nrounds: 350"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 105.5832077707613,
            "unit": "iter/sec",
            "range": "stddev: 0.0027474068265096892",
            "extra": "mean: 9.471203055046084 msec\nrounds: 109"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 817.4959646770076,
            "unit": "iter/sec",
            "range": "stddev: 0.0019211181910165289",
            "extra": "mean: 1.2232476283783245 msec\nrounds: 740"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 59315.647468126495,
            "unit": "iter/sec",
            "range": "stddev: 0.0000020502375295197135",
            "extra": "mean: 16.858957841391753 usec\nrounds: 19735"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 18.326301550719148,
            "unit": "iter/sec",
            "range": "stddev: 0.0016348864890432203",
            "extra": "mean: 54.56638357894742 msec\nrounds: 19"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 54.439513131880936,
            "unit": "iter/sec",
            "range": "stddev: 0.0001884209287341829",
            "extra": "mean: 18.369010714285373 msec\nrounds: 49"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 12.75102458239513,
            "unit": "iter/sec",
            "range": "stddev: 0.009576091913465744",
            "extra": "mean: 78.42507035714316 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 23.361762632954672,
            "unit": "iter/sec",
            "range": "stddev: 0.008509469286549767",
            "extra": "mean: 42.804989320000004 msec\nrounds: 25"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 12.449110132580207,
            "unit": "iter/sec",
            "range": "stddev: 0.007222234388807957",
            "extra": "mean: 80.32702653846148 msec\nrounds: 13"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 14.557172218598879,
            "unit": "iter/sec",
            "range": "stddev: 0.00723272811483666",
            "extra": "mean: 68.69466026666609 msec\nrounds: 15"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "4fa6832095cbfaa7115dfb42c6499618b664eb94",
          "message": "fix(core): enforce invariant writable collections and variance-aware ADT joins (11a)",
          "timestamp": "2026-12-26T07:17:03+08:00",
          "tree_id": "c7e57af7ea235d9ff99800c3f08b5e398780905c",
          "url": "https://github.com/fyabc/oort-lang/commit/4fa6832095cbfaa7115dfb42c6499618b664eb94"
        },
        "date": 1798240692016,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 41.53053783130881,
            "unit": "iter/sec",
            "range": "stddev: 0.0001688709028654587",
            "extra": "mean: 24.078667222222332 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.3900633171128565,
            "unit": "iter/sec",
            "range": "stddev: 0.0023583155446995382",
            "extra": "mean: 418.39895739999804 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 39.34404030142037,
            "unit": "iter/sec",
            "range": "stddev: 0.0002607317503025784",
            "extra": "mean: 25.416810076922847 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 35.206123267649495,
            "unit": "iter/sec",
            "range": "stddev: 0.0004148652146507591",
            "extra": "mean: 28.404149823530513 msec\nrounds: 34"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 32.794670534515454,
            "unit": "iter/sec",
            "range": "stddev: 0.00047652020694711214",
            "extra": "mean: 30.49275945454395 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 145.68958317673827,
            "unit": "iter/sec",
            "range": "stddev: 0.00008163647531531197",
            "extra": "mean: 6.863908717391859 msec\nrounds: 138"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 39.76599680824672,
            "unit": "iter/sec",
            "range": "stddev: 0.00024166799375574606",
            "extra": "mean: 25.14711261538448 msec\nrounds: 39"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 59.58816492861065,
            "unit": "iter/sec",
            "range": "stddev: 0.00017713463454148017",
            "extra": "mean: 16.781855947368843 msec\nrounds: 57"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 177.02253460250898,
            "unit": "iter/sec",
            "range": "stddev: 0.0000826088136195777",
            "extra": "mean: 5.648998316770382 msec\nrounds: 161"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 142.48158976815878,
            "unit": "iter/sec",
            "range": "stddev: 0.0017089609888678466",
            "extra": "mean: 7.018450605633794 msec\nrounds: 142"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 70.7031880452882,
            "unit": "iter/sec",
            "range": "stddev: 0.00019112742799946256",
            "extra": "mean: 14.143633797099223 msec\nrounds: 69"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 42248.8310759389,
            "unit": "iter/sec",
            "range": "stddev: 0.000001966833608933536",
            "extra": "mean: 23.669293907861732 usec\nrounds: 18499"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 46071.01885779398,
            "unit": "iter/sec",
            "range": "stddev: 0.000004372109257875616",
            "extra": "mean: 21.705619384860356 usec\nrounds: 18210"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 68165.01879639536,
            "unit": "iter/sec",
            "range": "stddev: 0.0000016190543902517117",
            "extra": "mean: 14.670281291741988 usec\nrounds: 13470"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 41947.881259154216,
            "unit": "iter/sec",
            "range": "stddev: 0.000006904916201632759",
            "extra": "mean: 23.83910629054171 usec\nrounds: 8966"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 106571.83292796205,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012656882953402692",
            "extra": "mean: 9.383342413524563 usec\nrounds: 25440"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 99887.74270674239,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011700335514480316",
            "extra": "mean: 10.011238345187875 usec\nrounds: 22480"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 42637.71940858215,
            "unit": "iter/sec",
            "range": "stddev: 0.000008201933227838787",
            "extra": "mean: 23.45341199929937 usec\nrounds: 10534"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 35884.00398074246,
            "unit": "iter/sec",
            "range": "stddev: 0.000006962634559931439",
            "extra": "mean: 27.867570200266968 usec\nrounds: 10933"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4400.621556513744,
            "unit": "iter/sec",
            "range": "stddev: 0.0005144913203662527",
            "extra": "mean: 227.2406266155318 usec\nrounds: 2089"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1718.6426794890297,
            "unit": "iter/sec",
            "range": "stddev: 0.0001309296132383596",
            "extra": "mean: 581.8545134101466 usec\nrounds: 1044"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1395.940266592739,
            "unit": "iter/sec",
            "range": "stddev: 0.0009180373256091343",
            "extra": "mean: 716.363030662362 usec\nrounds: 1011"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 9958.436518986198,
            "unit": "iter/sec",
            "range": "stddev: 0.0004678034647594831",
            "extra": "mean: 100.41736954324665 usec\nrounds: 11958"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 115328.4620697792,
            "unit": "iter/sec",
            "range": "stddev: 0.0000010707423764657525",
            "extra": "mean: 8.670886458149008 usec\nrounds: 27382"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 16117.855287757602,
            "unit": "iter/sec",
            "range": "stddev: 0.000003059493394788441",
            "extra": "mean: 62.0429940675516 usec\nrounds: 5057"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 122794.3612589381,
            "unit": "iter/sec",
            "range": "stddev: 9.083229378494504e-7",
            "extra": "mean: 8.143696418529242 usec\nrounds: 23203"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 21084.9660020742,
            "unit": "iter/sec",
            "range": "stddev: 0.0000027150819748099034",
            "extra": "mean: 47.42715733578259 usec\nrounds: 7627"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 104.36630277047458,
            "unit": "iter/sec",
            "range": "stddev: 0.002423286459777625",
            "extra": "mean: 9.58163673000115 msec\nrounds: 100"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 75.1187105489881,
            "unit": "iter/sec",
            "range": "stddev: 0.0006522171415852741",
            "extra": "mean: 13.312262586667506 msec\nrounds: 75"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 837.6036919790258,
            "unit": "iter/sec",
            "range": "stddev: 0.00003222703278071046",
            "extra": "mean: 1.1938820346377375 msec\nrounds: 664"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 283.320715965514,
            "unit": "iter/sec",
            "range": "stddev: 0.004560023461049558",
            "extra": "mean: 3.5295689430691706 msec\nrounds: 404"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 114.97765094173549,
            "unit": "iter/sec",
            "range": "stddev: 0.0022074236646266207",
            "extra": "mean: 8.69734241228103 msec\nrounds: 114"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 900.3085959733817,
            "unit": "iter/sec",
            "range": "stddev: 0.0018450411310866038",
            "extra": "mean: 1.1107302590161716 msec\nrounds: 915"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 61128.58257133602,
            "unit": "iter/sec",
            "range": "stddev: 0.0000020507742366514057",
            "extra": "mean: 16.358959392408895 usec\nrounds: 19750"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 23.928007731353148,
            "unit": "iter/sec",
            "range": "stddev: 0.00019039467326572695",
            "extra": "mean: 41.79202929166929 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 66.66953007006738,
            "unit": "iter/sec",
            "range": "stddev: 0.00011415037161261608",
            "extra": "mean: 14.999355761905543 msec\nrounds: 63"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 13.69280955498409,
            "unit": "iter/sec",
            "range": "stddev: 0.00931596810920012",
            "extra": "mean: 73.03103106666715 msec\nrounds: 15"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 28.45772367755185,
            "unit": "iter/sec",
            "range": "stddev: 0.007697838999552552",
            "extra": "mean: 35.1398450322583 msec\nrounds: 31"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 13.10833375314352,
            "unit": "iter/sec",
            "range": "stddev: 0.006838699800654877",
            "extra": "mean: 76.28734657142745 msec\nrounds: 14"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 17.84920264605567,
            "unit": "iter/sec",
            "range": "stddev: 0.005945723424907208",
            "extra": "mean: 56.02491157894836 msec\nrounds: 19"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "7bad2c8b15c572397f91796d220d5392a8ce3d7f",
          "message": "release: prepare Oort 0.7.0 and record benchmark snapshot",
          "timestamp": "2026-12-30T04:06:33+08:00",
          "tree_id": "e009076bd56de92d211b7413d171ea4c22b784e8",
          "url": "https://github.com/fyabc/oort-lang/commit/7bad2c8b15c572397f91796d220d5392a8ce3d7f"
        },
        "date": 1798574850642,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 32.89632484726269,
            "unit": "iter/sec",
            "range": "stddev: 0.00020134714888601644",
            "extra": "mean: 30.3985324999978 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 2.5233258983855333,
            "unit": "iter/sec",
            "range": "stddev: 0.0012165495523618302",
            "extra": "mean: 396.3023566000004 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 43.44647024583329,
            "unit": "iter/sec",
            "range": "stddev: 0.00021594275201011295",
            "extra": "mean: 23.016829545454375 msec\nrounds: 44"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 38.41930023493698,
            "unit": "iter/sec",
            "range": "stddev: 0.00015628677000642624",
            "extra": "mean: 26.028584432431693 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 35.653871219888224,
            "unit": "iter/sec",
            "range": "stddev: 0.0004293630697013994",
            "extra": "mean: 28.047445222222777 msec\nrounds: 36"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 159.00989059484525,
            "unit": "iter/sec",
            "range": "stddev: 0.00007718084711015945",
            "extra": "mean: 6.288916974026381 msec\nrounds: 154"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 42.78473693911443,
            "unit": "iter/sec",
            "range": "stddev: 0.00028276096241086754",
            "extra": "mean: 23.372821046511692 msec\nrounds: 43"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 65.27855613250111,
            "unit": "iter/sec",
            "range": "stddev: 0.0001997015082355604",
            "extra": "mean: 15.318966276922852 msec\nrounds: 65"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 110.6581232310174,
            "unit": "iter/sec",
            "range": "stddev: 0.0001064390159653934",
            "extra": "mean: 9.036842219999812 msec\nrounds: 100"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 147.15088585627734,
            "unit": "iter/sec",
            "range": "stddev: 0.0015188946163425198",
            "extra": "mean: 6.795745701298072 msec\nrounds: 154"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 75.25810537147862,
            "unit": "iter/sec",
            "range": "stddev: 0.00015124130565178625",
            "extra": "mean: 13.28760530263071 msec\nrounds: 76"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 45494.55955686434,
            "unit": "iter/sec",
            "range": "stddev: 0.0000018338321803686876",
            "extra": "mean: 21.98065020829765 usec\nrounds: 22319"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 49909.96424762719,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017759242687496057",
            "extra": "mean: 20.03607926943249 usec\nrounds: 22228"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 72008.75963959568,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015435654017930857",
            "extra": "mean: 13.887199349148725 usec\nrounds: 18440"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 46075.351158737896,
            "unit": "iter/sec",
            "range": "stddev: 0.000006110284868028551",
            "extra": "mean: 21.703578482881653 usec\nrounds: 15411"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 109539.58172015125,
            "unit": "iter/sec",
            "range": "stddev: 0.000002659702393847308",
            "extra": "mean: 9.129120125314818 usec\nrounds: 37028"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 110696.8097720559,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011284656719326351",
            "extra": "mean: 9.033684006424169 usec\nrounds: 29662"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 45950.86642304249,
            "unit": "iter/sec",
            "range": "stddev: 0.0000073882853136471175",
            "extra": "mean: 21.76237529002371 usec\nrounds: 15079"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 36296.977960975666,
            "unit": "iter/sec",
            "range": "stddev: 0.00017249477898868975",
            "extra": "mean: 27.550502994357824 usec\nrounds: 14193"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 4827.061073352025,
            "unit": "iter/sec",
            "range": "stddev: 0.00003310851248123728",
            "extra": "mean: 207.16539211002282 usec\nrounds: 3346"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1853.1756346069815,
            "unit": "iter/sec",
            "range": "stddev: 0.00012101218156137688",
            "extra": "mean: 539.6142606915282 usec\nrounds: 1707"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1532.763711473562,
            "unit": "iter/sec",
            "range": "stddev: 0.0006526833207992377",
            "extra": "mean: 652.4162808099262 usec\nrounds: 1136"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 11178.562103274297,
            "unit": "iter/sec",
            "range": "stddev: 0.0003345244048195329",
            "extra": "mean: 89.45694363563015 usec\nrounds: 12845"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 122932.16917804339,
            "unit": "iter/sec",
            "range": "stddev: 8.900159563065741e-7",
            "extra": "mean: 8.134567271416923 usec\nrounds: 41340"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 17148.792237264744,
            "unit": "iter/sec",
            "range": "stddev: 0.0000031733860640642765",
            "extra": "mean: 58.31314451562225 usec\nrounds: 6719"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 127098.17477242122,
            "unit": "iter/sec",
            "range": "stddev: 9.006479695296222e-7",
            "extra": "mean: 7.867933601647504 usec\nrounds: 36025"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 22107.65970873128,
            "unit": "iter/sec",
            "range": "stddev: 0.00000242766264464672",
            "extra": "mean: 45.23319126379788 usec\nrounds: 11126"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 115.8244575162114,
            "unit": "iter/sec",
            "range": "stddev: 0.002240972093313687",
            "extra": "mean: 8.63375509321971 msec\nrounds: 118"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 84.24479585520486,
            "unit": "iter/sec",
            "range": "stddev: 0.001862398612241214",
            "extra": "mean: 11.870169425287028 msec\nrounds: 87"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 927.5301641069358,
            "unit": "iter/sec",
            "range": "stddev: 0.000033182366398179275",
            "extra": "mean: 1.078132052948209 msec\nrounds: 831"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 296.64908407766444,
            "unit": "iter/sec",
            "range": "stddev: 0.004093920861967602",
            "extra": "mean: 3.3709863056182376 msec\nrounds: 445"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 130.4149186627751,
            "unit": "iter/sec",
            "range": "stddev: 0.0015397857097453737",
            "extra": "mean: 7.66783440310065 msec\nrounds: 129"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 997.7893868461967,
            "unit": "iter/sec",
            "range": "stddev: 0.0010622419224314127",
            "extra": "mean: 1.0022155107911004 msec\nrounds: 834"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 70006.4309102272,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015154195220854258",
            "extra": "mean: 14.284401975617795 usec\nrounds: 25815"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 20.830669591734036,
            "unit": "iter/sec",
            "range": "stddev: 0.0003568256452555647",
            "extra": "mean: 48.0061380454528 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 68.16602380425809,
            "unit": "iter/sec",
            "range": "stddev: 0.00011672859702284872",
            "extra": "mean: 14.670064999999802 msec\nrounds: 61"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 15.133038227737954,
            "unit": "iter/sec",
            "range": "stddev: 0.00499109513232769",
            "extra": "mean: 66.0805837500007 msec\nrounds: 12"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 30.630073390741746,
            "unit": "iter/sec",
            "range": "stddev: 0.005399088752710981",
            "extra": "mean: 32.647652757575834 msec\nrounds: 33"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 14.700294266668246,
            "unit": "iter/sec",
            "range": "stddev: 0.004899465982676825",
            "extra": "mean: 68.02584913333476 msec\nrounds: 15"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 19.43168691315579,
            "unit": "iter/sec",
            "range": "stddev: 0.0044836000131719895",
            "extra": "mean: 51.46233594999785 msec\nrounds: 20"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "4f8f41a00b1732b1e51e4434ef5564a72a15df98",
          "message": "chore(benchmarks): verify measurement provenance and recheck the 0.7.0 snapshot",
          "timestamp": "2026-12-30T04:51:03+08:00",
          "tree_id": "21f304c86bcb6838b827a589c41da97681cd5119",
          "url": "https://github.com/fyabc/oort-lang/commit/4f8f41a00b1732b1e51e4434ef5564a72a15df98"
        },
        "date": 1798577530971,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 18.477521278657893,
            "unit": "iter/sec",
            "range": "stddev: 0.00020211592687988044",
            "extra": "mean: 54.11981320000052 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.502037525468987,
            "unit": "iter/sec",
            "range": "stddev: 0.009962142042510894",
            "extra": "mean: 665.7623282000003 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 24.03595343583206,
            "unit": "iter/sec",
            "range": "stddev: 0.0003461667058438269",
            "extra": "mean: 41.604340875000645 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.337819499960695,
            "unit": "iter/sec",
            "range": "stddev: 0.0003684987510875771",
            "extra": "mean: 46.865144772728165 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 19.73385404922509,
            "unit": "iter/sec",
            "range": "stddev: 0.0023623344951685375",
            "extra": "mean: 50.67433849999858 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 92.33076928690427,
            "unit": "iter/sec",
            "range": "stddev: 0.0003646262866848228",
            "extra": "mean: 10.830625670329328 msec\nrounds: 91"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 24.260390875270463,
            "unit": "iter/sec",
            "range": "stddev: 0.0007595434998302021",
            "extra": "mean: 41.21945129166645 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 36.99171822014169,
            "unit": "iter/sec",
            "range": "stddev: 0.0009270632830530295",
            "extra": "mean: 27.033077891891704 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 65.44577852411545,
            "unit": "iter/sec",
            "range": "stddev: 0.0008152406371383941",
            "extra": "mean: 15.279824345454461 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 90.18963397400925,
            "unit": "iter/sec",
            "range": "stddev: 0.0025591102104452787",
            "extra": "mean: 11.087748734939748 msec\nrounds: 83"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 41.97845356760324,
            "unit": "iter/sec",
            "range": "stddev: 0.00047759122303426356",
            "extra": "mean: 23.82174460975731 msec\nrounds: 41"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29074.689128347272,
            "unit": "iter/sec",
            "range": "stddev: 0.000003189112414189919",
            "extra": "mean: 34.394176858971775 usec\nrounds: 12722"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 30065.155575714554,
            "unit": "iter/sec",
            "range": "stddev: 0.0000027866404871283426",
            "extra": "mean: 33.261095139908754 usec\nrounds: 13580"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 41893.81931443339,
            "unit": "iter/sec",
            "range": "stddev: 0.0000025670465222455978",
            "extra": "mean: 23.86986950257545 usec\nrounds: 9709"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27731.77958496251,
            "unit": "iter/sec",
            "range": "stddev: 0.000009711970487062523",
            "extra": "mean: 36.05971253796664 usec\nrounds: 11198"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 72906.45780958085,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015629331399402442",
            "extra": "mean: 13.716206081659163 usec\nrounds: 23020"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 67283.82173617669,
            "unit": "iter/sec",
            "range": "stddev: 0.000001780907303377853",
            "extra": "mean: 14.862413789767343 usec\nrounds: 20856"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27748.252035306916,
            "unit": "iter/sec",
            "range": "stddev: 0.000007948022474561941",
            "extra": "mean: 36.03830607879727 usec\nrounds: 9821"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 22900.81814157107,
            "unit": "iter/sec",
            "range": "stddev: 0.000012227950520571705",
            "extra": "mean: 43.666562208305315 usec\nrounds: 7499"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 2984.695356954609,
            "unit": "iter/sec",
            "range": "stddev: 0.000056719454566423155",
            "extra": "mean: 335.0425689743879 usec\nrounds: 1921"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1193.2712186423173,
            "unit": "iter/sec",
            "range": "stddev: 0.0008036948785939823",
            "extra": "mean: 838.0324475920756 usec\nrounds: 1059"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1069.4381497571892,
            "unit": "iter/sec",
            "range": "stddev: 0.00017646329341659494",
            "extra": "mean: 935.070438834677 usec\nrounds: 515"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 7071.547715785991,
            "unit": "iter/sec",
            "range": "stddev: 0.0005653987955814728",
            "extra": "mean: 141.41175881026373 usec\nrounds: 7094"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 82188.80180384833,
            "unit": "iter/sec",
            "range": "stddev: 0.0000017088946785171045",
            "extra": "mean: 12.167107660075134 usec\nrounds: 21475"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 9950.884057146066,
            "unit": "iter/sec",
            "range": "stddev: 0.00000618409316733661",
            "extra": "mean: 100.49358371147598 usec\nrounds: 4187"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 84183.61982479783,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013324159211065735",
            "extra": "mean: 11.878795448344828 usec\nrounds: 25705"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 13243.919582803906,
            "unit": "iter/sec",
            "range": "stddev: 0.000006629652590402868",
            "extra": "mean: 75.50634793180218 usec\nrounds: 7809"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 74.54439293073482,
            "unit": "iter/sec",
            "range": "stddev: 0.0035836383532222896",
            "extra": "mean: 13.414825189188681 msec\nrounds: 74"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 53.18409600687772,
            "unit": "iter/sec",
            "range": "stddev: 0.0003129392259462439",
            "extra": "mean: 18.802613470588668 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 597.493665968426,
            "unit": "iter/sec",
            "range": "stddev: 0.00008115679228300643",
            "extra": "mean: 1.6736579096268513 msec\nrounds: 509"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 174.93160665500835,
            "unit": "iter/sec",
            "range": "stddev: 0.006982451594256256",
            "extra": "mean: 5.716519839505914 msec\nrounds: 243"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 88.67248280319191,
            "unit": "iter/sec",
            "range": "stddev: 0.00027483917885370743",
            "extra": "mean: 11.277455738095147 msec\nrounds: 84"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 555.5424852892421,
            "unit": "iter/sec",
            "range": "stddev: 0.00216391460195094",
            "extra": "mean: 1.8000423486591703 msec\nrounds: 522"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 43533.81714139881,
            "unit": "iter/sec",
            "range": "stddev: 0.000002301988213603857",
            "extra": "mean: 22.97064823771317 usec\nrounds: 18612"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 12.629169813070563,
            "unit": "iter/sec",
            "range": "stddev: 0.0008424042447915944",
            "extra": "mean: 79.18176846153813 msec\nrounds: 13"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 41.37489972653123,
            "unit": "iter/sec",
            "range": "stddev: 0.00042194098985364137",
            "extra": "mean: 24.169242864865733 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.170226666343238,
            "unit": "iter/sec",
            "range": "stddev: 0.00965947611336169",
            "extra": "mean: 109.04855859999856 msec\nrounds: 10"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 17.79674331627895,
            "unit": "iter/sec",
            "range": "stddev: 0.010226430937631648",
            "extra": "mean: 56.19005580000049 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.335027859932824,
            "unit": "iter/sec",
            "range": "stddev: 0.010406418019334474",
            "extra": "mean: 119.97560377777303 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 11.242539036526772,
            "unit": "iter/sec",
            "range": "stddev: 0.0007281198609336936",
            "extra": "mean: 88.94787883333304 msec\nrounds: 12"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "1744d5805f696f671831dd30c3c5543226464984",
          "message": "docs: record caller locations as a deferred draft (OP 0039)",
          "timestamp": "2026-12-31T01:15:42+08:00",
          "tree_id": "2561636e4edf4ebdf4c67f75a710712e19677397",
          "url": "https://github.com/fyabc/oort-lang/commit/1744d5805f696f671831dd30c3c5543226464984"
        },
        "date": 1798651181289,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 31.788206454610084,
            "unit": "iter/sec",
            "range": "stddev: 0.0004813803507800744",
            "extra": "mean: 31.458207666666738 msec\nrounds: 6"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 3.2860671956235015,
            "unit": "iter/sec",
            "range": "stddev: 0.002013159771398402",
            "extra": "mean: 304.31514039999996 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 54.68708346153669,
            "unit": "iter/sec",
            "range": "stddev: 0.0015755946845761913",
            "extra": "mean: 18.285853563636 msec\nrounds: 55"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 51.58122440640126,
            "unit": "iter/sec",
            "range": "stddev: 0.0003264654175419545",
            "extra": "mean: 19.386899235294216 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 49.126272647204026,
            "unit": "iter/sec",
            "range": "stddev: 0.0003439027559718547",
            "extra": "mean: 20.35570675555647 msec\nrounds: 45"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 188.7220947564456,
            "unit": "iter/sec",
            "range": "stddev: 0.0004952651771127717",
            "extra": "mean: 5.298796631579069 msec\nrounds: 190"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 55.369584615201134,
            "unit": "iter/sec",
            "range": "stddev: 0.00022818444528567737",
            "extra": "mean: 18.060456962963393 msec\nrounds: 54"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 80.92874636618544,
            "unit": "iter/sec",
            "range": "stddev: 0.0015925219308729913",
            "extra": "mean: 12.356548753087212 msec\nrounds: 81"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 112.49283489351751,
            "unit": "iter/sec",
            "range": "stddev: 0.00022987726958190624",
            "extra": "mean: 8.889455056818253 msec\nrounds: 88"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 188.4937733939407,
            "unit": "iter/sec",
            "range": "stddev: 0.0017667037243821351",
            "extra": "mean: 5.30521503174569 msec\nrounds: 189"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 101.35636147682024,
            "unit": "iter/sec",
            "range": "stddev: 0.0001398096302190861",
            "extra": "mean: 9.866178949494902 msec\nrounds: 99"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 58755.17269589445,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013553572508484908",
            "extra": "mean: 17.01977807427797 usec\nrounds: 22111"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 65302.29572838467,
            "unit": "iter/sec",
            "range": "stddev: 0.000002382496967143096",
            "extra": "mean: 15.313397313922215 usec\nrounds: 16604"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 104260.9613221814,
            "unit": "iter/sec",
            "range": "stddev: 0.0000011614218628039212",
            "extra": "mean: 9.591317664047386 usec\nrounds: 13168"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 65864.06877217007,
            "unit": "iter/sec",
            "range": "stddev: 0.000010667868977677004",
            "extra": "mean: 15.182785069945997 usec\nrounds: 8868"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 150997.48090426574,
            "unit": "iter/sec",
            "range": "stddev: 8.355663512285816e-7",
            "extra": "mean: 6.62262703994388 usec\nrounds: 30148"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 146113.73634960124,
            "unit": "iter/sec",
            "range": "stddev: 0.0000013517515199379862",
            "extra": "mean: 6.843983495209067 usec\nrounds: 28416"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 65819.49813695313,
            "unit": "iter/sec",
            "range": "stddev: 0.00000700645537834931",
            "extra": "mean: 15.193066314775933 usec\nrounds: 11747"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 59367.47528084217,
            "unit": "iter/sec",
            "range": "stddev: 0.000005770736453498081",
            "extra": "mean: 16.844239969266457 usec\nrounds: 10418"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 6103.111976571456,
            "unit": "iter/sec",
            "range": "stddev: 0.000027016515755107273",
            "extra": "mean: 163.85083607162815 usec\nrounds: 2678"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 2036.1865084659994,
            "unit": "iter/sec",
            "range": "stddev: 0.0011697025158110377",
            "extra": "mean: 491.1141468830227 usec\nrounds: 1171"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 1824.1158550898085,
            "unit": "iter/sec",
            "range": "stddev: 0.00012508008667507975",
            "extra": "mean: 548.2107933055414 usec\nrounds: 1195"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 10349.290889630738,
            "unit": "iter/sec",
            "range": "stddev: 0.0007875072065895238",
            "extra": "mean: 96.62497756265887 usec\nrounds: 13326"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 151480.11145712546,
            "unit": "iter/sec",
            "range": "stddev: 0.000001195491750829361",
            "extra": "mean: 6.601526697998485 usec\nrounds: 20657"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 20406.529228856045,
            "unit": "iter/sec",
            "range": "stddev: 0.0000028001299226004697",
            "extra": "mean: 49.00392363567346 usec\nrounds: 5369"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 157953.84401549314,
            "unit": "iter/sec",
            "range": "stddev: 7.341165306381514e-7",
            "extra": "mean: 6.330963366120507 usec\nrounds: 24895"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 25821.03990806789,
            "unit": "iter/sec",
            "range": "stddev: 0.0000024815875077882397",
            "extra": "mean: 38.72810713899814 usec\nrounds: 9231"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 138.13905343489478,
            "unit": "iter/sec",
            "range": "stddev: 0.0039503842839065445",
            "extra": "mean: 7.239082468965244 msec\nrounds: 145"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 105.55290753123845,
            "unit": "iter/sec",
            "range": "stddev: 0.003580833895422947",
            "extra": "mean: 9.473921878504857 msec\nrounds: 107"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 1169.891156992049,
            "unit": "iter/sec",
            "range": "stddev: 0.000032235367495783545",
            "extra": "mean: 854.7803733905789 usec\nrounds: 932"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 232.48110857617507,
            "unit": "iter/sec",
            "range": "stddev: 0.008612630388249932",
            "extra": "mean: 4.301424774358982 msec\nrounds: 390"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 164.1548446012591,
            "unit": "iter/sec",
            "range": "stddev: 0.0022347251451842244",
            "extra": "mean: 6.091809245283339 msec\nrounds: 159"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 1110.780375333223,
            "unit": "iter/sec",
            "range": "stddev: 0.0018801604942416724",
            "extra": "mean: 900.2679757463397 usec\nrounds: 1072"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 94543.0076849755,
            "unit": "iter/sec",
            "range": "stddev: 0.0000012976819279518845",
            "extra": "mean: 10.577196817474604 usec\nrounds: 25577"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 23.400674518061397,
            "unit": "iter/sec",
            "range": "stddev: 0.001368755499006964",
            "extra": "mean: 42.733810909090145 msec\nrounds: 22"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 84.45722059984757,
            "unit": "iter/sec",
            "range": "stddev: 0.00028191694457823074",
            "extra": "mean: 11.840313864197949 msec\nrounds: 81"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 18.187880367689004,
            "unit": "iter/sec",
            "range": "stddev: 0.011756733292472715",
            "extra": "mean: 54.98166800000028 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 33.49516831699164,
            "unit": "iter/sec",
            "range": "stddev: 0.011630200443159404",
            "extra": "mean: 29.85505224324291 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 19.273792730993105,
            "unit": "iter/sec",
            "range": "stddev: 0.00674938343075475",
            "extra": "mean: 51.88392414285727 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 21.578952724149204,
            "unit": "iter/sec",
            "range": "stddev: 0.008283382791256602",
            "extra": "mean: 46.34145191304353 msec\nrounds: 23"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "committer": {
            "email": "12120155+fyabc@users.noreply.github.com",
            "name": "fyabc",
            "username": "fyabc"
          },
          "distinct": true,
          "id": "a89826776f872d93773f0b2f5622d2888781d72a",
          "message": "release: date Oort 0.8.0 for publication on January 1",
          "timestamp": "2027-01-01T00:04:42+08:00",
          "tree_id": "b1fa2169b5e2ef3d6767fe2ea90a59264652fb59",
          "url": "https://github.com/fyabc/oort-lang/commit/a89826776f872d93773f0b2f5622d2888781d72a"
        },
        "date": 1798733142712,
        "tool": "pytest",
        "benches": [
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[10-55]",
            "value": 16.887005100689954,
            "unit": "iter/sec",
            "range": "stddev: 0.0002484485563149737",
            "extra": "mean: 59.21713139999838 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_ast_interpreter.py::test_recursion[20-6765]",
            "value": 1.530267594907262,
            "unit": "iter/sec",
            "range": "stddev: 0.005907641071696815",
            "extra": "mean: 653.4804783999903 msec\nrounds: 5"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_member_call",
            "value": 23.428715457255485,
            "unit": "iter/sec",
            "range": "stddev: 0.0006408328052058523",
            "extra": "mean: 42.68266443478089 msec\nrounds: 23"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_method_call",
            "value": 21.289543648241533,
            "unit": "iter/sec",
            "range": "stddev: 0.000523359568331787",
            "extra": "mean: 46.97141547618836 msec\nrounds: 21"
          },
          {
            "name": "benchmarks/test_extensions.py::test_extension_operator_call",
            "value": 19.920959191875763,
            "unit": "iter/sec",
            "range": "stddev: 0.00500514230271569",
            "extra": "mean: 50.1983860499962 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_builtin_loop",
            "value": 94.6687833316388,
            "unit": "iter/sec",
            "range": "stddev: 0.0006434891075363632",
            "extra": "mean: 10.563144098903768 msec\nrounds: 91"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_user_closure",
            "value": 23.93325668089753,
            "unit": "iter/sec",
            "range": "stddev: 0.0003906506638556747",
            "extra": "mean: 41.782863624997425 msec\nrounds: 24"
          },
          {
            "name": "benchmarks/test_iterators.py::test_iterator_infinite_break",
            "value": 37.21783434683934,
            "unit": "iter/sec",
            "range": "stddev: 0.0002801688015078873",
            "extra": "mean: 26.868839027032838 msec\nrounds: 37"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_fibonacci",
            "value": 64.47530407085442,
            "unit": "iter/sec",
            "range": "stddev: 0.0001620567450114653",
            "extra": "mean: 15.509814407405683 msec\nrounds: 54"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_loop",
            "value": 94.71321583729006,
            "unit": "iter/sec",
            "range": "stddev: 0.002147644828481018",
            "extra": "mean: 10.558188645161433 msec\nrounds: 93"
          },
          {
            "name": "benchmarks/test_macro.py::test_macro_method_dispatch",
            "value": 42.488747854119815,
            "unit": "iter/sec",
            "range": "stddev: 0.000757777119518541",
            "extra": "mean: 23.53564297619181 msec\nrounds: 42"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_arithmetic",
            "value": 29708.9539962698,
            "unit": "iter/sec",
            "range": "stddev: 0.0000032870609743938758",
            "extra": "mean: 33.65988584201107 usec\nrounds: 15207"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_variable_lookup",
            "value": 29775.875061303825,
            "unit": "iter/sec",
            "range": "stddev: 0.0000031464143633928015",
            "extra": "mean: 33.584235490683575 usec\nrounds: 12871"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_function_call",
            "value": 41959.728602850526,
            "unit": "iter/sec",
            "range": "stddev: 0.0000023657176321616504",
            "extra": "mean: 23.832375310741767 usec\nrounds: 13277"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_attribute",
            "value": 27340.789543139163,
            "unit": "iter/sec",
            "range": "stddev: 0.000011446795075286157",
            "extra": "mean: 36.57538852059003 usec\nrounds: 11307"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_index",
            "value": 72834.03234371093,
            "unit": "iter/sec",
            "range": "stddev: 0.000001639526056107052",
            "extra": "mean: 13.729845345935292 usec\nrounds: 14471"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_dict",
            "value": 68602.26379440843,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015959501299818313",
            "extra": "mean: 14.5767784427182 usec\nrounds: 20726"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_closure",
            "value": 27225.34503274166,
            "unit": "iter/sec",
            "range": "stddev: 0.00000889243308364652",
            "extra": "mean: 36.73048032255911 usec\nrounds: 7064"
          },
          {
            "name": "benchmarks/test_micro.py::test_micro_class_instantiation",
            "value": 23518.156287167825,
            "unit": "iter/sec",
            "range": "stddev: 0.000010076843168049996",
            "extra": "mean: 42.52033993607009 usec\nrounds: 9390"
          },
          {
            "name": "benchmarks/test_startup.py::test_compiler_construction",
            "value": 2711.052260454755,
            "unit": "iter/sec",
            "range": "stddev: 0.00004915850773897454",
            "extra": "mean: 368.8604659477346 usec\nrounds: 1762"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program",
            "value": 1080.604281280039,
            "unit": "iter/sec",
            "range": "stddev: 0.0008717206724279276",
            "extra": "mean: 925.4081418365671 usec\nrounds: 839"
          },
          {
            "name": "benchmarks/test_startup.py::test_empty_program_vm",
            "value": 960.5984494143048,
            "unit": "iter/sec",
            "range": "stddev: 0.000156185727818793",
            "extra": "mean: 1.0410177120416122 msec\nrounds: 764"
          },
          {
            "name": "benchmarks/test_startup.py::test_runtime_construction",
            "value": 6601.586448864381,
            "unit": "iter/sec",
            "range": "stddev: 0.0005743871487631413",
            "extra": "mean: 151.47874041277183 usec\nrounds: 8371"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_empty",
            "value": 74969.53951194024,
            "unit": "iter/sec",
            "range": "stddev: 0.0000015159017766927125",
            "extra": "mean: 13.338750731431825 usec\nrounds: 16753"
          },
          {
            "name": "benchmarks/test_startup.py::test_hir_lowering_fib",
            "value": 9427.94926759264,
            "unit": "iter/sec",
            "range": "stddev: 0.000007168074314442964",
            "extra": "mean: 106.06760511932018 usec\nrounds: 4024"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_empty",
            "value": 55653.75515934028,
            "unit": "iter/sec",
            "range": "stddev: 0.00000178841169513893",
            "extra": "mean: 17.968239468063487 usec\nrounds: 16996"
          },
          {
            "name": "benchmarks/test_startup.py::test_bytecode_compile_fib",
            "value": 6638.585862229527,
            "unit": "iter/sec",
            "range": "stddev: 0.00002354493087713628",
            "extra": "mean: 150.63449065101892 usec\nrounds: 4439"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_map",
            "value": 75.02787060309328,
            "unit": "iter/sec",
            "range": "stddev: 0.004175103300374111",
            "extra": "mean: 13.328380399999938 msec\nrounds: 75"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_filter",
            "value": 53.34511316898212,
            "unit": "iter/sec",
            "range": "stddev: 0.0004170832274586835",
            "extra": "mean: 18.745859566035318 msec\nrounds: 53"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_sorted",
            "value": 589.1047033686543,
            "unit": "iter/sec",
            "range": "stddev: 0.00006731549691739826",
            "extra": "mean: 1.6974911153853285 msec\nrounds: 520"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_zip_enumerate",
            "value": 185.2051737063277,
            "unit": "iter/sec",
            "range": "stddev: 0.006098867871039191",
            "extra": "mean: 5.399417197630014 msec\nrounds: 253"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_stdlib_string_join",
            "value": 77.16848894926036,
            "unit": "iter/sec",
            "range": "stddev: 0.004585262978771308",
            "extra": "mean: 12.958657265629725 msec\nrounds: 64"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_list_equality_projection",
            "value": 553.6347959118161,
            "unit": "iter/sec",
            "range": "stddev: 0.00208546037143962",
            "extra": "mean: 1.8062448519931569 msec\nrounds: 527"
          },
          {
            "name": "benchmarks/test_stdlib.py::test_host_len_does_not_project",
            "value": 46158.89336951003,
            "unit": "iter/sec",
            "range": "stddev: 0.000003405628578427696",
            "extra": "mean: 21.664297538392542 usec\nrounds: 13447"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_fib",
            "value": 11.696978871546097,
            "unit": "iter/sec",
            "range": "stddev: 0.001046786354999855",
            "extra": "mean: 85.49216092307269 msec\nrounds: 13"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_fib",
            "value": 50.465038995516686,
            "unit": "iter/sec",
            "range": "stddev: 0.00047095179103856706",
            "extra": "mean: 19.815698549025992 msec\nrounds: 51"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_loop",
            "value": 9.616743257776953,
            "unit": "iter/sec",
            "range": "stddev: 0.0010352637509893168",
            "extra": "mean: 103.98530699998787 msec\nrounds: 8"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_loop",
            "value": 18.366993374152212,
            "unit": "iter/sec",
            "range": "stddev: 0.008251590195709105",
            "extra": "mean: 54.4454925000025 msec\nrounds: 20"
          },
          {
            "name": "benchmarks/test_vm.py::test_interpreter_methods",
            "value": 8.387648623751334,
            "unit": "iter/sec",
            "range": "stddev: 0.009629609031276763",
            "extra": "mean: 119.22292466666956 msec\nrounds: 9"
          },
          {
            "name": "benchmarks/test_vm.py::test_vm_methods",
            "value": 13.369142794843436,
            "unit": "iter/sec",
            "range": "stddev: 0.000725954723147319",
            "extra": "mean: 74.79911130769779 msec\nrounds: 13"
          }
        ]
      }
    ]
  }
}