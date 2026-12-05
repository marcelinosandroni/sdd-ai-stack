---
name: visual-qa
description: "Use when validating that a delivered app actually looks and works like it should: boots the production build, navigates every flow, screenshots each screen, and analyzes the images against the visual acceptance criteria. The delivery is SEEN, and the evidence is kept."
version: 1.0.0
author: Hermes Agent
license: MIT
category: software-development
metadata:
  hermes:
    tags: [visual-qa, screenshots, evidence, e2e, quality, acceptance]
---

# 🖼️ SKILL: visual-qa

> A delivery nobody has seen is a delivery nobody can trust. This skill boots the
> real production build, walks every flow, screenshots each screen at desktop and
> phone widths, and **analyzes the images** against the visual acceptance
> criteria. Nothing passes on "it should work" — it passes on evidence that is
> attached to the state.

## 🎯 When to use it

At the **TEST** stage of the state machine (layer 5c), and again at **VALIDATION**
when assembling the evidence package. Use it whenever a change touches UI.

## ▶️ Usage

```bash
node SDD/SKILLS/visual-qa/visual-qa.mjs <url> <output-dir>
```

## 🧩 What it does

1. **Boots the production build** (never the dev server — a route that only
   breaks after bundling passes dev and fails the user).
2. **Navigates every flow** named in the acceptance criteria (Playwright).
3. **Screenshots each screen** at 1440px and 390px.
4. **Analyzes each screenshot** against the visual criteria (see below).
5. **Writes the evidence** into the state: screenshots + per-screen verdict.

## 📐 Visual criteria (per screen)

| Criterion | Pass looks like | Fail looks like |
|-----------|-----------------|-----------------|
| `renders` | screen has real content | blank / only a spinner |
| `no-overflow` | no horizontal scroll at 390 | content wider than viewport |
| `no-clipping` | no text cut off or overlapped | text clipped / overlapping |
| `targets` | interactive elements ≥ 44px | tap targets under 44px |
| `tokens-applied` | colors come from design tokens | generic/default colors |
| `content-present` | named elements appear (hero, KPI, list) | expected content missing |
| `density-ok` | text ≥ 13px (chrome excepted) | body text below the floor |

## 📜 Rules (non-negotiable)

- **Production build only.** Dev server screenshots prove nothing.
- **No "should work" without evidence.** Each verdict has a screenshot attached.
- **Both widths, every flow.** A phone is not an optional afterthought.
- **Failure is a failure, not a warning.** A broken screen fails the TEST node.
- **Evidence goes in the state.** Screenshots + analysis are part of the
  persisted state so VALIDATION can show the human exactly what shipped.

## 📂 Evidence written into the repo

```
docs/evidence/<run-id>/
├── screenshots/<flow>-<width>.png   # every screen, both widths
├── analysis.json                     # per-screen verdicts + reasons
└── summary.md                        # what passed, what failed, why
```

## 🧠 Example report

> **visual-qa:** Built the app, walked 3 flows (create example, list, empty state),
> took 6 screenshots (1440 + 390 each). Analysis: `create-example` renders ✅,
> list shows KPI ✅, empty state ✅ — all screens have real content, no overflow,
> tap targets ≥ 44px. Evidence in `docs/evidence/run-42/`. TEST layer 5c: GREEN.

## 📋 Skill contract

The mechanism (Playwright + a browser + vision analysis) is executed by the
agent in whatever environment it runs. This skill is the contract: what to
check, what counts as failure, and what evidence to keep.