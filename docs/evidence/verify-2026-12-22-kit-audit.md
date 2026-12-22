# Verification — SDD AI Stack (`create-sdd-ai-stack`) — 2026-12-22

| | |
| --- | --- |
| Version | `0.11.0-next.1` |
| Ref | `develop @ 69545b3` (local = `origin/develop`) |
| npm dist-tags | `latest = 0.10.0`, `next = 0.11.0-next.1` |
| Runner | Linux, Node 22.24.0 (coverage gate on Node 26.15.1), pnpm 12.15.0 |

Everything below is a command that ran; the exit code is the one the shell returned.

## 1. The repository's own gates

| Command | Exit | Result |
| --- | --- | --- |
| `npm test` | 0 | 201 tests, 201 pass, 0 fail (6.5s) |
| `npm run check:coverage` (Node 26) | 0 | line 98.88% (floor 95), branch 87.91% (floor 85), func 94.85% (floor 90) |
| `npm run check:rules` | 0 | no violation found |
| `npm run check:docs` | 0 | 85 documents before this file (86 after), every relative link resolves |
| `npm run check:context` | 0 | tier 1 5.1k, full 15.1k tokens |
| `npm run check:facts` | 0 | every documented number matches reality |
| `npm run check:pack` | 0 | `create-sdd-ai-stack-0.11.0-next.1.tgz` |
| `npm run site:check` | 0 | VERSION 0.11.0-next.1, STACK_COUNT 12 |
| `node SKILLS/dogfood/dogfood.mjs` | 0 | 12 checks passed across 2 templates in 1.3s |
| `site`: `pnpm install --frozen-lockfile` + `vitest run` | 0 | 8 tests, 8 pass |

## 2. The scaffold, run the way a user runs it

`npx create-sdd-ai-stack` resolves the `latest` dist-tag, so both channels were
exercised:

| Command | Exit |
| --- | --- |
| `npx --yes create-sdd-ai-stack@latest my-app --template next --no-install --shortcuts stub --yes` | 0 |
| `npx --yes create-sdd-ai-stack@next my-app --template next --no-install --shortcuts stub --yes` | 0 |

### 2.1 Template `next` from `@next` (0.11.0-next.1)

| Step | Exit | Result |
| --- | --- | --- |
| `pnpm install --frozen-lockfile` | 0 | 370ms against the local store, lockfile honoured |
| `pnpm run typecheck` | 0 | `tsc --noEmit` clean |
| `pnpm run lint` | 0 | Biome: 58 files, no fixes |
| `pnpm run test` | 0 | 2 files, 10 tests, 10 pass |
| `pnpm run build` | 0 | Next 16 build, 7 static pages, 29.8s |

The build prints one warning on a fresh app:
`metadataBase property in metadata export is not set`. It is deliberate — see the
comment in `template/next/src/app/layout.tsx` (`undefined` is the honest default
until `NEXT_PUBLIC_SITE_URL` is set) — but every new user sees it before their
first line of code.

### 2.2 Template `spa` from `@next` (0.11.0-next.1)

| Step | Exit | Result |
| --- | --- | --- |
| `pnpm install --frozen-lockfile` | 0 | 479ms |
| `pnpm run typecheck` | 0 | clean |
| `pnpm run lint` | 0 | Biome: 39 files, no fixes |
| `pnpm run test` | 0 | pass |
| `pnpm run build` | 0 | Vite 7, built in 3.8s |

### 2.3 `@latest` (0.10.0) is not the same product the README describes

`diff -rq` between the two scaffolds: 25 files differ, and the differences are
the pnpm migration that only exists on `next`:

- `@latest` ships **no `pnpm-lock.yaml`** and **no `packageManager` field**.
- `@next` ships both (`pnpm@12.15.0` + lockfile), which is what the README's
  "Why pnpm" section promises.

So the front door of the kit (`npx create-sdd-ai-stack`) still hands out the
pre-pnpm migration. This is a release gap, not a code gap: publishing `0.11.0`
to `latest` needs the human's explicit confirmation and was not done here.

Edge cases probed, all with a readable message and no stack trace:

| Input | Behaviour |
| --- | --- |
| existing non-empty directory | `✖ Failed: Folder "…" already exists and is not empty. Choose another name.` |
| `--rules-only` | rules only in `./SDD`, no `package.json` |
| `--template spa` | exit 0, Vite app |

## 3. Findings, prioritized

| # | Pri | Area | Finding |
| --- | --- | --- | --- |
| 1 | P0 | Release | npm `latest` is `0.10.0`; the pnpm-default kit is `0.11.0-next.1` and unreleased. `npx create-sdd-ai-stack` (the README's own command) delivers the old npm-based template. Needs approval to publish `0.11.0`. |
| 1b | P0 | CI / gates | `Template` and `Visual QA` fail for **every** PR to `develop`: both jobs ran `npx playwright install` at the repository root, which has no playwright dependency — npx fetches the latest (chromium 1260) while the generated app pins `@playwright/test 1.65.2` (chromium 1255). Every e2e test fails in 2ms with `Executable doesn't exist at …/chromium_headless_shell-1255`. Fixed in this PR. |
| 2 | P1 | CI / deps | Dependabot watched `/template/next` and `github-actions` only. `template/spa` and `site` never received a dependency PR. |
| 3 | P1 | CI / deps | PR #75 (biome 2.5.14 → 2.6.11) is red on the kit's own contract test: the `$schema` pins in the three `biome.json` files must move with the version. Working as designed, but the bump is stuck. |
| 4 | P1 | CI / deps | PR #71 (upload-artifact 4 → 7) has been green since 2026-12-09 and unmerged; dependabot auto-merge is off. #73 and #74 (docs) also wait. |
| 5 | P1 | Docs | README states Node 22.x as the requirement, but `npm run check:coverage` (and therefore `prepublishOnly`) refuses to run below Node 24 and exits 1. A contributor on the documented version cannot reproduce the release gate. |
| 6 | P2 | CI / flake | The Site job of PR #75 failed on `share-card.test.ts` ("byte-identical"), which passes on `develop` locally (8/8). Probable nondeterministic render; it blocks every dependabot PR that touches the site. |
| 7 | P2 | Docs / DX | `--help` documented only the Next.js template under "WHAT GETS CREATED", and had no `--template spa` example. |
| 8 | P2 | Release | `docs/evidence/` did not exist: verification runs left no auditable file in the repo. |
| 9 | P3 | DX | Every fresh `next` scaffold prints the `metadataBase` build warning (deliberate default, noisy first run). |
| 10 | P3 | Docs | README's `npx create-sdd-ai-stack` block assumes `latest` is the pnpm version; once 0.11.0 ships it becomes true — until then the note belongs next to the command. |

## 4. Quick wins applied in this branch

1. **Dependabot covers `template/spa` and `site`** — two new npm entries with
   the same `@types/node` major ignore as `template/next`, plus a contract
   assertion in `tests/dependabot-contract.test.mjs` so it cannot regress.
2. **README: the Node 24 requirement of the coverage gate** — a second row in
   the Requirements table and a short paragraph on why the two versions differ.
3. **CLI help: the SPA template** — `--template spa` example and both templates
   listed under "WHAT GETS CREATED".
4. **`docs/evidence/` exists and is never copied into a generated app** — this
   file, plus `evidence` in `RULE_DOC_COPY_SKIP` and an assertion in
   `tests/sdd-leak.test.mjs`.
5. **CI installs the browser the app pins** — the `Template` job (`ci.yml`) and
   the `Visual QA` job (`develop.yml`) now run `pnpm exec playwright install`
   inside the generated app, after `pnpm install --frozen-lockfile`, instead of
   `npx playwright install` at the repository root. Proof on the scaffolded app:
   `pnpm exec playwright install chromium firefox` then `pnpm run test:e2e` →
   **74 passed (1.3m), exit 0**.

Not done on purpose: no npm publish, no tag, no merge to `main`, no merge of
PR #71, no dependency bump.
