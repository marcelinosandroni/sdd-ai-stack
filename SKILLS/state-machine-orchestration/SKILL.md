---
name: state-machine-orchestration
description: "Use when orchestrating multi-step development work: ideas → prototype → refinement → implementation → test → validation → main. Detects environment (agent, models, providers, persistence) and adapts. Nothing is hardcoded."
version: 1.0.0
author: Hermes Agent
license: MIT
category: software-development
metadata:
  hermes:
    tags: [orchestration, state-machine, develop-flow, mcp, stitch]
---

# 🎯 SKILL: state-machine-orchestration

> Multi-step development orchestration as an explicit state machine.
> Detects the running environment (agent, models, providers, persistence) and
> adapts. Nothing is hardcoded — the user chooses when there is more than one
> option.

## 🎯 When to use it

Whenever a task spans multiple steps and needs a tracked, resumable flow:
ideas → prototype → refinement → implementation → test → validation → main.

## ▶️ Usage — the ledger

```bash
node SDD/SKILLS/state-machine-orchestration/state-machine-orchestration.mjs init "tela de login"
node SDD/SKILLS/state-machine-orchestration/state-machine-orchestration.mjs add-criterion AC-1 e2e "visitante ve o form em /login"
node SDD/SKILLS/state-machine-orchestration/state-machine-orchestration.mjs prove AC-1 --evidence docs/evidence/run-1/form.png
node SDD/SKILLS/state-machine-orchestration/state-machine-orchestration.mjs advance test --evidence docs/evidence/run-1/gates.txt
node SDD/SKILLS/state-machine-orchestration/state-machine-orchestration.mjs show
```

The stages are fixed: `ideas → prototype → refinement → implementation → test → validation → main`. `advance` only accepts the next legal stage, `--evidence` paths must exist, and `validation`/`main` require every criterion proven.

## 🧩 The six stages

| Stage | Node | What it does |
|-------|------|--------------|
| **Ideas** | Planner | Decomposes by context boundary; writes acceptance criteria |
| **Prototype** | Designer | Prototype via MCP (default: Google Stitch; `mcp-stitch-design`); seeds visual criteria |
| **Refinement** | **3 reviewers** (architecture / security / UX) + arbiter | Ensemble critique; capped at 3 loops |
| **Implementation** | Executor | Code + tests; parallel per frontier when 2+; deterministic tools before LLM |
| **Test** | **4 layers** | 5a deterministic, 5b e2e per criterion, 5c visual QA, 5d arbiter |
| **Validation** | **Human + evidence package** | Human reads the evidence, then `confirm=true` |

## 🏗️ Quality layers (TEST node)

Quality over cost — see `docs/orchestration/quality-layers.md`:

| Layer | Name | Evidence kept |
|-------|------|---------------|
| 5a | Deterministic — `typecheck`/`lint`/`test`/`build` run for real | command output |
| 5b | E2E per criterion (`acceptance-criteria` skill) | playwright trace |
| 5c | Visual QA (`visual-qa` skill) — build, walk flows, screenshot (1440+390), analyze | screenshots + analysis.json |
| 5d | Arbiter — consolidates; any red layer fails TEST | summary.md |

**A delivery nobody has seen is a delivery nobody can trust.** Layer 5c makes
the delivery VISIBLE and keeps the evidence — screenshots of the real app, not
"it should work".

## 👥 Ensemble (REFINEMENT node)

Three reviewers with different perspectives — architecture (SRP, boundaries),
security (leaks, validation, failures), UX (tokens, contrast, responsive,
accessibility) — plus an arbiter. **Sub-agents whenever they improve the
quality**, regardless of cost: quality is the priority, not the bill.

## 🔍 Environment detection (automatic)

The agent detects at runtime:

1. **Which agent is running** (Hermes, OpenCode, Claude Code, etc.)
2. **Which models/providers are available** (health check against configured providers)
3. **Which model to use** — auto-detect best available; asks user if multiple good options
4. **Orchestration framework** — none by default; only added if the environment needs it
5. **Where to persist state** — detects available storage; fallback to local JSON

## 📜 Rules (non-negotiable)

- **No framework imposed.** If the environment already orchestrates (e.g. Hermes), no extra framework is added.
- **User chooses when unsure.** Auto-detection may find multiple models/providers — the agent asks before picking.
- **State is minimal.** Only stage, links, decisions, evidence references, and pending confirmations are stored.
- **Human-in-the-loop at Validation.** The machine pauses and waits for explicit confirmation before advancing to main/release.
- **Compatible with develop-flow.** Validation maps to the `confirm=true` gate in the release workflow.
- **Quality over cost.** Sub-agents, parallel frontiers, and extra reviewers are used whenever they improve the validation — the bill is not the constraint.
- **No "passed" without evidence.** Every verdict carries its evidence (a command output, a trace, a screenshot). Absence of proof is failure.

## 📂 Files written into the repo

```
docs/orchestration/
├── provider.md          # chosen model provider (or "detect automatically")
├── framework.md         # orchestration framework (or "none / native")
├── state-persistence.md # where state is saved (detected from environment)
├── state-machine.md     # the 6 nodes, layers, and transitions
└── quality-layers.md    # the four TEST layers and the evidence package
```

## 🧠 Example conversation

> **Agent:** "I will orchestrate this work in 6 stages: ideas, prototype, refinement, implementation, test and validation. I detected that you are running on Hermes Agent with NVIDIA models available. Do you want me to use model X or do you prefer another? I will not impose an orchestration framework — if Hermes is already handling that, I will not add anything extra."

## 🪙 The ledger — what the script is, and is not

**The agent does the work; the ledger keeps the truth.** A bookkeeping tool,
not an engine: it holds `.orchestration-state.json` (stage, criteria,
evidence, transitions) and refuses the transitions a forger would want —
a stage out of sequence, an evidence path that does not exist, a validation
with an unproven criterion. Two things a conversation cannot do:

1. **Survive a context reset.** `show` answers "onde estávamos?" in five
   lines; the next session reads the ledger instead of re-reading 200
   messages and guessing.
2. **Make a claim falsifiable.** `advance validation` exits 1 when a
   criterion has no evidence — "it should work" becomes a technical
   impossibility, not a request.

**`advance main` records the release; it does not perform it.** The release
workflow still demands the user's explicit `confirm=yes` — the ledger
refuses to fake that too. Branch and release discipline lives in the
workflows (`.github/workflows/`); this ledger owns the intra-task half.

State file is a run artifact — gitignored, never committed.