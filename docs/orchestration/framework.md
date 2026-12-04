# Orchestration — framework

Nothing is imposed. The running environment decides:

- If Hermes (or another agent) already provides orchestration, **no framework is added**.
- If a framework is needed, the agent detects what is available and asks the user
  to choose (LangGraph, OpenAI Agents SDK, Google ADK, or a minimal Node.js state
  machine written in this repo).

The default is **none**: six plain functions (nodes) with conditional edges
written in code, sharing a typed state object. This works in any environment
without adding dependencies.

## Files

None created yet — the agent decides at runtime whether a framework is needed.