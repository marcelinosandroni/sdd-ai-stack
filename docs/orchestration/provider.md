# Orchestration — state machine for agêntic development

This directory defines how the agent orchestrates multi-step development work.
Nothing here is hardcoded: the agent detects the running environment (which agent,
which models, which providers, where state can be persisted) and adapts. The user
always chooses when there is more than one option.

## The six-stage flow

```
IDEAS → PROTOTYPE → REFINEMENT → IMPLEMENTATION → TEST → VALIDATION → MAIN
   ↓         ↓           ↓             ↓           ↓         ↓         ↓
 [planner] [stitch/mcp] [reviewer] [executor] [verifier] [human]
```

Each stage is a node in an explicit state machine. Transitions are conditional
edges decided by code (not by the agent's guess), reading a typed shared state.
State is persisted externally so work can resume after interruptions.

## What the agent detects automatically

| Decision | How it is made |
|----------|----------------|
| Which agent is running | Environment detection (Hermes, OpenCode, Claude Code, etc.) |
| Which models/providers are available | Health check against configured providers |
| Which model to use | Auto-detect best available; ask user if multiple good options |
| Orchestration framework | None by default — only add if the environment needs it |
| Where to persist state | Detect available storage (DB, filesystem, etc.); fallback to local JSON |

## Rules

- **No framework imposed.** If the running environment (e.g. Hermes) already
  orchestrates, no extra framework is added.
- **User chooses when unsure.** If auto-detection finds multiple viable models
  or providers, the agent asks before picking.
- **State is minimal.** Only stage, links, decisions, and pending confirmations
  are stored — never full conversation history.
- **Human-in-the-loop at VALIDATION.** The machine pauses and waits for explicit
  user confirmation before advancing to MAIN/release.
- **Compatible with develop-flow.** VALIDATION maps to the `confirm=true` gate in
  the release workflow.

## Files

| File | Purpose |
|------|---------|
| `provider.md` | Chosen model provider (or "detect automatically") |
| `framework.md` | Orchestration framework (or "none / native") |
| `state-persistence.md` | Where state is saved (detected from environment) |
| `state-machine.md` | Definition of the 6 nodes and transitions |

## Compatibility

- Works inside Hermes Agent (this environment).
- Works in any other agent as long as it can run Node.js and read/write files.
- Does not require OpenAI, Anthropic, NVIDIA, or any specific provider — detects what is available.