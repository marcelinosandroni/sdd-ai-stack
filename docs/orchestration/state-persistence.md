# Orchestration — state persistence

Nothing is imposed. The running environment decides where state is saved:

- If a database is available (Postgres, SQLite, Redis, etc.), state is persisted there.
- Otherwise, state is written to a local JSON file in the project (`.orchestration-state.json`).
- Only minimal state is stored: current stage, links (Stitch project/model ID), decisions, pending confirmations.
- Never full conversation history.

## Files

None created yet — the agent detects available storage at runtime and writes the
appropriate file.