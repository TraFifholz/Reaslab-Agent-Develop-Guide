[手册首页](README.md) › 第 2 章 10 分钟快速上手

# 第 2 章 10 分钟快速上手

> **本章适合**：准备动手开发第一版领域智能体的同学与工程师。  
> **阅读目标**：不讲抽象概念，直接用一个**最小可运行的生产排产示例**，带你走完“脚本 → Skill → 能力包 → 本地自测”的全过程。

假设你手里已经有一个用 Python 写的领域求解脚本（比如排产、排班、回归分析或数值求解），下面演示如何用最少的文件把它做成一个可交给 ReasLab 上线的**能力包（Package）**。

---

## 2.1 最终目录长什么样

一个最小可用的能力包只需要 5 个核心文件（外加一份测试数据）：

```text
mini-scheduling-pack/
├── README.md                              # 简介、依赖与复现说明
├── packages/
│   └── mini-scheduling.json               # 能力包声明（把 Skill 和配置项组合起来）
├── skills/
│   └── mini-scheduling/
│       ├── SKILL.md                       # 告诉智能体什么时候、怎么调用你的脚本
│       └── scripts/
│           ├── solve.py                   # 你的核心计算/求解脚本
│           └── verify.py                  # 独立验算脚本（检查结果是否满足约束）
└── examples/
    └── smoke/
        └── orders.json                    # 一份极小的脱敏测试输入
```

> 当你的任务更复杂、需要拆分“执行角色”和“只读审查角色”时，再按需增加 `subagents/` 和 `experts/` 目录即可（见 [第 5 章](05-package-reference.md)）。

---

## 2.2 第 1 步：准备输入与确定性脚本

先准备一份极简输入 `examples/smoke/orders.json`（3 个订单分配到 2 台机器，最小化总完工时间）：

```json
{
  "machines": ["M1", "M2"],
  "orders": [
    {"id": "O1", "hours": 4},
    {"id": "O2", "hours": 6},
    {"id": "O3", "hours": 3}
  ]
}
```

### 核心求解脚本：`skills/mini-scheduling/scripts/solve.py`

把输入路径和输出路径都做成命令行参数，执行完输出一份结构化 JSON 结果（实际项目中这里可以换成 HiGHS、OR-Tools、SciPy 或你的专有算法）：

```python
#!/usr/bin/env python3
import argparse
import json
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser(description="Assign orders to machines to minimize makespan.")
    parser.add_argument("--input", required=True, help="Path to orders JSON")
    parser.add_argument("--out", required=True, help="Output directory")
    args = parser.parse_args()

    data = json.loads(Path(args.input).read_text(encoding="utf-8"))
    machines = data["machines"]
    orders = sorted(data["orders"], key=lambda x: x["hours"], reverse=True)

    load = {m: 0 for m in machines}
    assignment = {m: [] for m in machines}
    for order in orders:
        best_m = min(machines, key=lambda m: load[m])
        assignment[best_m].append(order["id"])
        load[best_m] += order["hours"]

    result = {
        "status": "feasible",
        "method": "LPT heuristic",
        "makespan": max(load.values()),
        "machine_loads": load,
        "assignment": assignment,
    }

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "solution.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps({"status": result["status"], "makespan": result["makespan"]}))


if __name__ == "__main__":
    main()
```

### 独立验算脚本：`skills/mini-scheduling/scripts/verify.py`

再配一个只读取**原始输入 + 候选结果**的短脚本，独立重算每台机器负荷并核对所有订单是否恰好分配一次：

```python
#!/usr/bin/env python3
import argparse
import json
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser(description="Independently verify a schedule.")
    parser.add_argument("--input", required=True)
    parser.add_argument("--solution", required=True)
    args = parser.parse_args()

    data = json.loads(Path(args.input).read_text(encoding="utf-8"))
    sol = json.loads(Path(args.solution).read_text(encoding="utf-8"))

    hours_by_id = {o["id"]: o["hours"] for o in data["orders"]}
    seen = []
    recomputed_loads = {}
    issues = []

    for m, order_ids in sol["assignment"].items():
        if m not in data["machines"]:
            issues.append(f"Unknown machine: {m}")
        recomputed_loads[m] = sum(hours_by_id[oid] for oid in order_ids if oid in hours_by_id)
        seen.extend(order_ids)

    if sorted(seen) != sorted(hours_by_id.keys()):
        issues.append("Assigned orders do not match input orders exactly.")

    recomputed_makespan = max(recomputed_loads.values(), default=0)
    if recomputed_makespan != sol["makespan"]:
        issues.append(f"Makespan mismatch: declared {sol['makespan']}, actual {recomputed_makespan}")

    report = {
        "verdict": "PASS" if not issues else "FAIL",
        "recomputed_makespan": recomputed_makespan,
        "recomputed_loads": recomputed_loads,
        "issues": issues,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    raise SystemExit(0 if not issues else 1)


if __name__ == "__main__":
    main()
```

---

## 2.3 第 2 步：编写 `SKILL.md`

创建 `skills/mini-scheduling/SKILL.md`，用简洁明了的步骤告诉智能体何时启用本技能、怎样调用脚本以及如何汇报结果：

```markdown
---
name: mini-scheduling
description: Assign production orders to parallel machines and independently verify the resulting schedule. Use when the user provides a machine/order JSON file and asks for a schedule; do not use for unrelated Q&A.
---

# Mini Scheduling

1. Read the user's input file without modifying it. Check that `machines` and `orders` are present.
2. Run the solver script (locate scripts under this skill's `scripts/` directory; in ReasLab, `SKILL_ROOT` points to this skill directory):

   ```bash
   python3 "${SKILL_ROOT:-skills/mini-scheduling}/scripts/solve.py" \
     --input <input-json> --out work/schedule/
   ```

3. Run the independent verification script on the original input and generated solution:

   ```bash
   python3 "${SKILL_ROOT:-skills/mini-scheduling}/scripts/verify.py" \
     --input <input-json> --solution work/schedule/solution.json
   ```

4. Report the verified `makespan`, per-machine assignment, the verification `verdict`, and note that the result comes from the LPT heuristic (`feasible`, not guaranteed globally optimal).
```

> **关于 `SKILL_ROOT`**：在 ReasLab 运行环境中，平台会把当前技能所在目录告知智能体；使用 `${SKILL_ROOT:-skills/mini-scheduling}` 这种带默认回退的写法，既方便你在本地仓库根目录直接跑命令，也能在平台部署后无缝解析。

---

## 2.4 第 3 步：编写能力包声明 `packages/mini-scheduling.json`

```json
{
  "schemaVersion": 1,
  "id": "mini-scheduling",
  "name": "Mini Scheduling",
  "description": "Assign production orders to parallel machines and verify constraints.",
  "skills": [
    "mini-scheduling"
  ],
  "subagents": [],
  "instructions": "Use the mini-scheduling skill for machine scheduling requests. Always run the verification script before reporting results and state the solution status accurately."
}
```

---

## 2.5 第 4 步：在本地验证跑通

在提交之前，你可以在自己电脑上分两步快速确认：

### 1）验证脚本与 JSON 格式

```bash
# 检查 JSON 语法
python3 -m json.tool packages/mini-scheduling.json > /dev/null

# 本地直接跑一遍求解 + 验算
SKILL_ROOT=skills/mini-scheduling \
  python3 "$SKILL_ROOT/scripts/solve.py" --input examples/smoke/orders.json --out /tmp/smoke-out

SKILL_ROOT=skills/mini-scheduling \
  python3 "$SKILL_ROOT/scripts/verify.py" --input examples/smoke/orders.json --solution /tmp/smoke-out/solution.json
```

看到 `"verdict": "PASS"` 且退出码为 `0`，说明确定性脚本链路已经通了。

### 2）验证完整智能体对话（可选，推荐）

如果你本地装有 Codex CLI 或其他支持 `SKILL.md` 的 Agent 工具，可以在一个临时目录里放入 `examples/smoke/orders.json`，让它加载 `skills/mini-scheduling/SKILL.md` 并输入一句自然语言：

> “请根据 `orders.json` 安排这批订单的机器分配，校验无误后给出排产方案。”

观察它是否按预期调用了 `solve.py` 和 `verify.py`，并且回答里的数字与 `solution.json` 一致。跑通后，参照 [第 4 章](04-testing-and-release.md) 补齐 `README.md` 和几组代表性样例，就可以交给北大团队一起在测试环境复测了。

---

## 相关主题

- [第 3 章 领域智能体开发指南](03-building-domain-agent.md) —— 进阶话题：多角色审查、封装 C++/Fortran/GPL 求解器、HTML 预览
- [第 5 章 能力包文件格式参考](05-package-reference.md) —— 查看 `configSchema`、`skillGates`、`subagents`、`experts` 的完整字段说明
- [附录 B：RA 能力包模板](templates/ra-package/) —— 直接复制更完整的模板目录

---

**导航**：[← 第 1 章 合作方式与路线选择](01-collaboration.md) | [手册首页](README.md) | [下一章：第 3 章 领域智能体开发指南 →](03-building-domain-agent.md)
