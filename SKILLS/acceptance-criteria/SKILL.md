---
name: acceptance-criteria
description: "Use when defining testable acceptance criteria for a task and verifying each one with attached evidence. A criterion without evidence is a wish, not a test."
version: 1.0.0
author: Hermes Agent
license: MIT
category: software-development
metadata:
  hermes:
    tags: [acceptance, criteria, evidence, quality, validation]
---

# ✅ SKILL: acceptance-criteria

> Every task is born with acceptance criteria that can be ** tested** and later
> **verified with evidence**. A criterion without evidence is a wish, not a test.
> This skill defines the format and the verification pass.

## 🎯 When to use it

At the **IDEIAS** stage (each task gets criteria) and at the **VALIDATION**
stage (each criterion is verified with evidence before the human confirms).

## ▶️ Usage

```bash
node SDD/SKILLS/acceptance-criteria/acceptance-criteria.mjs <project-name>
```

## 🧩 Criterion format

Every criterion is one line, testable, and names its evidence type:

```text
AC-1: a visitor creates an example and sees it in the list
     evidence: e2e (playwright trace) + screenshot
AC-2: the empty state shows "Nothing here yet", not a blank box
     evidence: unit + screenshot
AC-3: no tap target is below 44px at 390px
     evidence: visual-qa analysis
```

| Field | Rule |
|-------|------|
| `id` | stable name (AC-1, AC-2...) so evidence can attach to it |
| `statement` | one sentence, testable — no "should be good" |
| `evidence` | the concrete proof required: unit / e2e / visual / lint / build |

## 📜 Verification pass (at VALIDATION)

For each criterion:
1. Run the named evidence command / check.
2. Attach its output (test log, screenshot, analysis) to the criterion.
3. Verdict: ✅ (with evidence) or ❌ (with the failing evidence).
4. A criterion with no evidence is ❌ by definition — absence of proof is failure.

## 📐 Where it fits in the state machine

- **IDEIAS** writes the criteria into the state (`acceptanceCriteria[]`).
- **TEST** runs each evidence layer and records the verdict per AC.
- **VALIDATION** assembles the AC → evidence map for the human.

## 📂 Evidence written into the repo

```
docs/evidence/<run-id>/
├── acceptance.json      # AC → { verdict, evidenceType, evidenceRef }
└── summary.md           # the map the human reads before confirm=true
```

## 🧠 Example verification

> **acceptance-criteria:** 3 criteria for `create-example`.
> AC-1 ✅ (e2e trace + screenshot attached).
> AC-2 ✅ (empty-state screenshot attached).
> AC-3 ✅ (visual-qa: no target under 44px).
> Evidence in `docs/evidence/run-42/acceptance.json`. 3/3 GREEN.

## 📋 Skill contract

The mechanism (running the evidence, attaching it, building the map) is
performed by the agent. This skill is the contract: the format, the rule that
an unproven criterion fails, and the map the human reads before confirming.