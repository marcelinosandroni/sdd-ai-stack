# Orchestration — state machine definition

Six stages, one per node. Transitions are conditional edges decided by code,
not by the agent's guess. State is a typed object shared between nodes.

## Nodes

| Stage | Node | Responsibility |
|-------|------|----------------|
| 1 | `ideas` | Planner: decomposes the user goal into subtasks by context boundary, not by role |
| 2 | `prototype` | Design prototype via MCP (default: Google Stitch; see `mcp-stitch-design` skill) |
| 3 | `refinement` | Reviewer: critique → revision loop (capped at 3 revisions) |
| 4 | `implementation` | Executor: generates code with deterministic tools |
| 5 | `test` | Verifier: independent test agent that did not produce the output |
| 6 | `validation` | Human-in-the-loop: pauses and waits for explicit `confirm=true` |

## Transitions

```
IDEAS ──► PROTOTYPE ──► REFINEMENT ──► IMPLEMENTATION ──► TEST ──► VALIDATION ──► MAIN
                                                                           ↳ (no confirm) stays in VALIDATION
```

## Conditional edges

- After `REFINEMENT`: if reviewer approves → `IMPLEMENTATION`; if rejected → back to `REFINEMENT` (counted, capped).
- After `TEST`: if tests pass → `VALIDATION`; if failed → back to `IMPLEMENTATION`.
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
}
```

## Compatibility

Works inside Hermes Agent and any other agent that can run Node.js and read/write
files. No specific model provider required — detects what is available.