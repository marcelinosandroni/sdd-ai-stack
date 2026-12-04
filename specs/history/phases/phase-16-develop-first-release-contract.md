# Phase 16 — Develop-first release contract (CLOSED)

**Problem.** The kit had no operating model for agêntic development after the
first version. Everything could theoretically go straight to `main`, which
meant: no preview, no user validation, no separation between "works on the
agent's machine" and "works in the hands of the user". The release workflow
published on tag push with no gate for "did a human actually look at this?".

**Delivered.**

1. **`docs/DEVELOPMENT-FLOW.md`** — the contract. First version may go
   straight to `main`; everything after goes through `develop` first:
   work tree → PR → CI green → merge → auto-deploy to develop preview →
   user validates → explicit authorization → release to `main`.
2. **`.github/workflows/develop.yml`** — CI + automatic deploy of the
   `develop` environment. Guard → CI → Template → Site → Deploy develop.
   Placeholder for the real preview destination (Vercel/Cloudflare/Pages —
   your hosting decision).
3. **`.github/workflows/release.yml`** — now requires `confirm=yes` in
   `workflow_dispatch` before publishing to `main`. No confirmation, no
   release. Also fixed the `verify` job to actually emit its `version`
   output (it never wrote to `$GITHUB_OUTPUT`, which made the release-notes
   job fail with an empty version).
4. **`SKILLS/develop-flow/`** — the agent's step-by-step: create work tree
   in `develop`, work isolated, open PR, wait for green CI, merge, user
   validates, release with `confirm=true`.
5. **README SKILLS table** — `develop-flow` added (ships to you: no — it's
   an internal orchestration skill).
6. **`check-rules` now passes on the new documents** — both new docs
   translated to English (the kit's law: English by default).

## What was NOT delivered (on purpose)

- **The real preview destination.** The `deploy-develop` job announces the
  contract but doesn't push to Vercel/Cloudflare/Pages yet — that's your
  hosting decision. When you decide, fill in the TODO in `develop.yml`.
- **The AGENTS.md pointer update.** `AGENTS.md` is a protected file
  (Hermes blocks writes without user approval). The develop-flow contract
  is documented in `docs/DEVELOPMENT-FLOW.md` and the `sdd-ai-stack` skill;
  `AGENTS.md` can be updated when you approve it.

## Evidence

- `npm test` **201/201** (was 192 at phase 14).
- `dogfood --full` **29/29** across `next` + `spa` (chromium + firefox).
- `check:rules` / `check:docs` (72 docs) / `check:context` / `check:facts`
  (201 tests, 72 docs) / `check:pack` — all green.
- Site: 8 unit / 78 e2e green (unchanged from phase 15).