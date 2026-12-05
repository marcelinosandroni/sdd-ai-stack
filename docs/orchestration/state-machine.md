# Orchestration — state machine definition

Six stages, one per node. Transitions are conditional edges decided by code,
not by the agent's guess. State is a typed object shared between nodes.

## Nodes

| Stage | Node | What it does |
|-------|------|--------------|
| 1 | `ideas` | Planner decomposes by context boundary; writes acceptance criteria |
| 2 | `prototype` | Design prototype via MCP (default: Google Stitch; see `mcp-stitch-design`); its visual criteria seed the criteria |
| 3 | `refinement` | Ensemble of 3 reviewers (architecture / security / UX) + an arbiter; capped at 3 loops |
| 4 | `implementation` | Executor generates code + tests; parallel per frontier when there are 2+; deterministic tools before LLM |
| 5 | `test` | Four quality layers: 5a deterministic, 5b e2e per criterion, 5c visual QA, 5d arbiter |
| 6 | `validation` | Evidence package assembled; human reviews it and the live preview; `confirm=true` |

## Transitions

```
IDEAS → PROTOTYPE → REFINEMENT → IMPLEMENTATION → TEST → VALIDATION → MAIN
                              ↳ rejected       ↳ failed          ↳ no confirm
                              (capped)         back to IMPL      stays in VALIDATION
```

## Conditional edges

- After `REFINEMENT`: if the arbiter approves → `IMPLEMENTATION`; if rejected → back to `IMPLEMENTATION`/`REFINEMENT` (counted, capped at 3).
- After `TEST`: if all four layers are green → `VALIDATION`; if any layer is red → back to `IMPLEMENTATION`.
- After `VALIDATION`: if user confirms → `MAIN`; if not confirmed → stays in `VALIDATION` indefinitely.

## State schema (example)

```ts
{
  stage: "ideas" | "prototype" | "refinement" | "implementation" | "test" | "validation" | "main",
  projectName: string,
  stitchProjectId?: string,
  stitchModelLink?: string,
  revisionCount: number,
  userConfirmed: boolean,
  provider: string,        // detected or chosen
  framework: string,       // detected or "none"
  persistence: string,     // detected storage

  // quality over cost — added in the 2.0 pass
  acceptanceCriteria: { id: string; statement: string; evidence: string }[],
  frontiers: string[],              // named context boundaries (parallel seeds)
  reviewers: { role: string; verdict: string; evidence: string }[],  // architecture / security / UX
  evidence: {
    runId: string,
    screenshots: string[],          // every screen, both widths
    analysis: string,               // analysis.json path
    gates: string,                  // typecheck/lint/test/build output path
    e2e: string,                    // playwright traces path
    acceptance: string,             // acceptance.json path
    summary: string,                // summary.md the human reads
  },
  circuitBreaker: { provider: string; opened: boolean; openedAt?: string },
  transitions: { at: string; from: string; to: string; decision: string; provider: string }[],
}
```

## Quality layers (TEST node)

See `docs/orchestration/quality-layers.md`. Four layers: 5a deterministic
commands, 5b e2e per acceptance criterion (see `acceptance-criteria` skill),
5c visual QA (see `visual-qa` skill — the delivery is SEEN, evidence kept),
5d arbiter. Any red layer fails TEST.

## Ensemble (REFINEMENT node)

Three reviewers with different perspectives — architecture (SRP, boundaries),
security (leaks, validation, failures), UX (tokens, contrast, responsive,
accessibility) — plus an arbiter that approves only with agreement. Quality over
cost: sub-agents are used whenever they improve the validation.

## Compatibility

Works inside Hermes Agent and any other agent that can run Node.js and read/write
files. No specific model provider required — detects what is available.