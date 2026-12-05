# Quality layers — how TEST proves the delivery

Quality over cost: every change is proven at four layers before the human is
asked to confirm. A layer that cannot produce evidence fails the TEST node.

## The four layers

| Layer | Name | What runs | Evidence kept |
|-------|------|------------|---------------|
| **5a** | Deterministic | `npm run typecheck`, `lint`, `test`, `build` — real commands, output pasted | command output |
| **5b** | E2E per criterion | one Playwright test per acceptance criterion | trace + log |
| **5c** | Visual QA | production build → screenshot each screen (1440 + 390) → image analysis vs visual criteria | screenshots + analysis.json |
| **5d** | Arbiter | consolidates 5a–5c; reproves if ANY layer is red | summary.md |

## Rules

- **Layer 5a never trusts text.** Deterministic commands (typecheck, lint,
  test, build) run for real; their output is the evidence, not the agent's
  summary of it. A tool with a known answer beats a model guessing.
- **Layer 5b maps to criteria.** One E2E test per acceptance criterion (see the
  `acceptance-criteria` skill) — so "tested" and "criterion met" are the same
  sentence.
- **Layer 5c makes the delivery visible.** The `visual-qa` skill boots the
  production build, walks every flow, screenshots each screen, and analyzes the
  images against the visual criteria (renders, no-overflow, no-clipping,
  targets ≥ 44px, tokens-applied, content-present, density-ok). A delivery is
  SEEN, not assumed; the screenshots are the evidence.
- **Layer 5d is an ensemble, not a single judge.** The arbiter consolidates the
  layers and fails on any red. The result is a `summary.md` the human reads.

## The evidence package (what VALIDATION shows the human)

```
docs/evidence/<run-id>/
├── acceptance.json      # each criterion → verdict + evidence reference
├── screenshots/         # every screen, both widths, with analysis
├── gates/               # typecheck / lint / test / build output
├── e2e/                 # Playwright traces
├── reviewers/           # the three refinement verdicts (architecture, security, UX)
└── summary.md           # the one page the human reads before confirm=true
```

## Principle

**A delivery nobody has seen is a delivery nobody can trust.** Quality is
proven with evidence that a human can inspect: a screenshot, a test trace, a
command output. "It should work" is not a layer; it is a failure with better
PR.

## Compatibility

Runs in any environment (Hermes or another agent). The evidence commands are
the ones the generated project already defines — the layer calls them, it does
not reimplement them.