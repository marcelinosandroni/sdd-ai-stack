# Phase 17 — A library has environments too (CLOSED)

**Problem.** Phase 16 built the develop-first contract for an *app*: preview
deploy, user validates, confirm. This repository is a *library* that publishes
to npm — and its "develop environment" was a placeholder waiting for a hosting
decision that no library needs. Three more gaps sat behind it: the state
machine was a document (the stages existed in prose, and the only thing
enforcing them was politeness), the release skill treated a prerelease as
"not semver" — which is the exact version `develop` carries — and the kit's
own landing preached WCAG AA while its muted tokens measured 3.2:1.

**Delivered.**

1. **`.github/workflows/develop.yml`** — rewritten for what a library's
   develop environment actually is: guard (CI green on this commit) → Visual
   QA → `npm publish --tag next`, provenance on. The workflow refuses a
   non-prerelease from `develop`. `ci.yml` triggers on `develop` as well, or
   the guard would never find a run to wait for. The Visual QA job captures
   from a spec that asserts the heading is visible *before* the screenshot:
   a blank screen fails the job instead of decorating the artifacts.
2. **The two-channel model documented** —
   `docs/DEVELOPMENT-FLOW.md` (libraries: `develop` publishes `next`, `main`
   publishes `latest`), `docs/deploy-targets.md` (libraries before apps), and
   the README. `npm version 0.11.0` strips the prerelease when a release
   leaves `main` — semver says `0.11.0-next.0` < `0.11.0`.
3. **The run ledger** — `SKILLS/state-machine-orchestration/state-machine-orchestration.mjs`
   is the executable half of the state machine: `init`, `add-criterion`,
   `prove`, `advance`, `show`, state in `.orchestration-state.json`
   (gitignored). Two things a conversation cannot do: survive a context reset
   (`show` answers where the run stands in five lines) and make a claim
   falsifiable (`advance validation` exits 1 naming the unproven criteria).
   `advance main` records the release; the workflow still demands the user's
   explicit `confirm=yes`. Verified by 30/30 checks in a probe before it was
   documented.
4. **`SKILLS/release/release.mjs`** — the full semver grammar is accepted (a
   prerelease used to abort the dry run on `develop`'s own version), and a
   real release refuses to start from a prerelease: `latest` is main's.
5. **Quality gates with teeth** — `site/tests/e2e/axe.spec.ts` runs axe-core
   against the built landing, the independent judge next to our own
   assertions. It convicted color-contrast on 41 nodes; the tokens were
   raised to 5.5:1 and DESIGN.md moved with them (RULE 7 exists to keep the
   doc and the tokens one truth). `template/next/tests/e2e/design.spec.ts`
   drives `/app` as well as the landing — a contract asserted on one route
   is decoration.
6. **`site/tests/e2e/seo.spec.ts`** — the hero-version assertion captures the
   prerelease suffix, so a page that states the truth stops failing against
   a truncated expectation.

**Scope out.** A hosted preview for the library: `next` IS the preview —
`npm i <pkg>@next` and run it. An orchestration engine: the agent is the
engine, the ledger is the bookkeeping. An axe gate inside every generated
app: it is a dependency decision for every project the kit creates, and the
landing plus the 13px-floor/44px contract already cover the templates.