---
name: domain-workflow
description: Formulate, solve, and summarize <domain> tasks using deterministic scripts. Use when the user provides <domain inputs> or asks to solve/analyze <domain problem>; do not use for unrelated general Q&A.
---

# Domain Workflow

## 1. Understand Inputs & Assumptions

- Read the user's original files without modifying them.
- Record the objective, hard constraints, units, and any missing assumptions in `Task.md`.
- If a missing parameter materially changes the result and cannot be inferred safely, ask a concise question instead of guessing silently.

## 2. Formulate & Execute Deterministically

- Write the problem formulation or algorithm plan to `model/model.md` before coding.
- Run the deterministic script (use `${SKILL_ROOT:-skills/domain-workflow}` so the command works both locally from the repo root and after platform deployment):

```bash
python3 "${SKILL_ROOT:-skills/domain-workflow}/scripts/solve.py" --input inputs/data.json --time-limit 120 --out runs/run-1/
```

- Inspect `runs/run-1/summary.json` directly. Never hand-calculate or fabricate solver metrics.

## 3. Verify & Deliver

- Run the deterministic checker on the original input and candidate output:

```bash
python3 "${SKILL_ROOT:-skills/domain-workflow}/scripts/verify.py" --input inputs/data.json --solution runs/run-1/solution.json --out runs/run-1/audit_summary.json
```

- Use explicit status labels (`optimal` / `feasible` / `infeasible` / `unresolved`). Only report `optimal` when the solver gap is closed and `audit_summary.json` passes with zero hard-constraint violations.
- Deliver the verified summary, key file paths under `results/`, and any assumptions or remaining gaps.
