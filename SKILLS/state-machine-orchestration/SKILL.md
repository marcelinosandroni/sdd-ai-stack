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

## ▶️ Usage

```bash
node SDD/SKILLS/state-machine-orchestration/state-machine.mjs <project-name>
```

## 🧩 The six stages

| Stage | Node | What it does |
|-------|------|--------------|
| **Ideas** | Planner | Decomposes the user goal by context boundary, not by role |
| **Prototype** | Designer | Creates a design prototype via MCP (default: Google Stitch; see `mcp-stitch-design` skill) |
| **Refinement** | Reviewer | Critique → revision loop (capped at 3 revisions) |
| **Implementation** | Executor | Generates code with deterministic tools |
| **Test** | Verifier | Independent test agent that did not produce the output |
| **Validation** | Human | Pauses and waits for explicit `confirm=true` |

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
- **State is minimal.** Only stage, links, decisions, and pending confirmations are stored.
- **Human-in-the-loop at Validation.** The machine pauses and waits for explicit confirmation before advancing to main/release.
- **Compatible with develop-flow.** Validation maps to the `confirm=true` gate in the release workflow.

## 📂 Files written into the repo

```
docs/orchestration/
├── provider.md          # chosen model provider (or "detect automatically")
├── framework.md         # orchestration framework (or "none / native")
├── state-persistence.md # where state is saved (detected from environment)
└── state-machine.md     # definition of the 6 nodes and transitions
```

## 🧠 Example conversation

> **Agent:** "I will orchestrate this work in 6 stages: ideas, prototype, refinement, implementation, test and validation. I detected that you are running on Hermes Agent with NVIDIA models available. Do you want me to use model X or do you prefer another? I will not impose an orchestration framework — if Hermes is already handling that, I will not add anything extra."

## 📋 Skill contract

This skill defines the contract. The actual execution (detecting providers,
persisting state, running each node) is performed by the agent following this
skill, adapted to whatever environment it is running in.