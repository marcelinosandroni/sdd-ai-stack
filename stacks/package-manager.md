# 📦 PACKAGE MANAGER

> **One manager, one lockfile, one tree.** A second lockfile is not a fallback, it is a bug.
> Spine: [clean-code.md](./clean-code.md). CI: [ci.md](./ci.md).

---

## 🎯 Versions

| Manager | Version | Note |
| --- | --- | --- |
| pnpm | 11.29+ / 12.x | settings live in `pnpm-workspace.yaml`, not `package.json` |
| npm | 11.x | blocks lifecycle scripts unless approved |
| bun | 1.x | a runtime that also installs; see the warning below |
| yarn | 4.x | only when the project already uses it |

---

## 🚨 Rules

1. **Declare the manager in `APP-STACK.md`.** An undeclared manager is re-litigated every
   session, and the answer changes with whoever opens the repo.
2. **Pin it** with `packageManager` in `package.json` (`"pnpm@12.15.0"`). The version string
   is what Corepack and CI read.
3. **One lockfile.** If both exist, convert with `pnpm import`, then delete the npm one **in
   the same commit**. Two lockfiles are two dependency trees under one name.
4. **CI installs frozen**: `pnpm install --frozen-lockfile` or `npm ci`. Never a bare
   `install` in CI — it resolves instead of reproducing.
5. **Build scripts are opt-in.** pnpm and npm 11 block `postinstall` by default. Declare the
   allowlist; a silent block surfaces later as a missing native binary.
6. **Never mix managers in one repo.** `npx`/`pnpm exec` are escape hatches; `npm install`
   inside a pnpm project is corruption.

---

## 🧭 Choosing

| Situation | Choose | Why |
| --- | --- | --- |
| One app, one checkout, zero config | **npm** | nothing to configure; CI templates are gated on it |
| Several worktrees or a monorepo | **pnpm** | one store, hard links, no duplicated 180 MB |
| Phantom dependencies already hurt | **pnpm** | strict layout; an undeclared import fails locally |
| Need TypeScript execution speed | **bun** as a *runner* | keep the installer; see the warning |
| Existing Angular/Yarn workspace | **yarn** | migrating buys nothing |

Measured on macOS, Node 22, warm cache, same `package.json`:

| Command | Time | `node_modules` |
| --- | --- | --- |
| `npm install` | 16.0 s | 184 MB |
| `npm ci` | 1.5 s | 184 MB |
| `pnpm install` | 2.7 s | 184 MB apparent, hard-linked to a shared store |

**Read the numbers honestly:** pnpm is not the fastest installer on a warm machine. It wins on
**disk per extra worktree** and on **dependency hygiene** — and those are the reasons to adopt
it. Adopting it for speed is adopting it for the wrong reason and you will be disappointed.

---

## 🧩 pnpm specifics

| Concern | Do | Never |
| --- | --- | --- |
| Settings | `pnpm-workspace.yaml` (v10+) | `package.json#pnpm` (legacy) |
| Build allowlist | `allowBuilds:\n  esbuild: true` — a **map** | a list; the key rejects it |
| Older pnpm (≤ v11.28) | `onlyBuiltDependencies: [esbuild]` | mixing both keys |
| `package.json#pnpm` | nothing — it is no longer read | putting the allowlist there; pnpm warns and ignores it |
| Converting | `pnpm import` from `package-lock.json` | hand-editing a lockfile |
| CI | `pnpm install --frozen-lockfile` | `pnpm install` |
| Node modules | leave it alone | committing it |
| Many worktrees | one store, `pnpm install --offline` after the first | symlinking `node_modules` by hand |

> A hand-made `node_modules` symlink between checkouts is what creates a circular link inside
> the store the first time it runs twice. The store already does the sharing.

---

## 🧱 Build scripts that must be allowed

| Package | Why it needs a script |
| --- | --- |
| `esbuild` | downloads/links the native binary |
| `sharp` | native image codec |
| `better-sqlite3` | native addon compiled on install |
| `@parcel/watcher` | native watcher |
| `playwright` | browser download is a **separate** command, not a script |

Missing allowlist entry = install "succeeds" and the build fails later with a binary error.

---

## ⚙️ CI snippet

```yaml
# pnpm
- uses: pnpm/action-setup@v4
  with: { version: 12 }
- uses: actions/setup-node@v4
  with: { node-version: 22, cache: pnpm }
- run: pnpm install --frozen-lockfile

# npm
- uses: actions/setup-node@v4
  with: { node-version: 22, cache: npm }
- run: npm ci
```

`cache:` reads the lockfile of the manager you name — naming `npm` in a pnpm project silently
caches nothing.

---

## 🧯 Two failures that look like the code and are not

| Symptom | Cause | Fix |
| --- | --- | --- |
| `ERR_PNPM_PACKAGE_MANAGER_CREATE_SLOT_DIR`, a different package each run | pnpm 12 ships `pacquet`, a Rust installer that collides on some runner images | pin an 11.x, which still uses the JS installer |
| `ENOTDIR: not a directory, mkdir '…/node_modules'` | `node_modules` sits in the workspace as a **symlink** (checkout artefact, CI cache, a worktree copy) | guard the job: `if [ -L node_modules ]; then rm -f node_modules; fi` |
| `Multiple versions of pnpm specified` | `packageManager` **and** the action's `version` input | keep `packageManager`, drop the input |

None of these is your code, and each one costs an hour if you read it as a build failure.

## ⚠️ bun is a runtime first

`bun install` is the fastest installer and its cache also hard-links. Two costs:

1. **Lifecycle scripts run by default.** A malicious `postinstall` executes during install;
   `trustedDependencies` narrows it, but you are opting out, not opting in.
2. **Flat, hoisted `node_modules`** — the phantom-dependency safety of pnpm is gone.

And a runtime decision is bigger than an installer decision: if production runs Node (Vercel,
most containers), switching the local runtime buys startup time you never ship.

---

## 🚫 Smells

| Smell | Fix |
| --- | --- |
| `package-lock.json` **and** `pnpm-lock.yaml` | convert, delete the npm one, one commit |
| `npm install` inside a pnpm repo | `pnpm install` |
| CI without `--frozen-lockfile` | pin it |
| `onlyBuiltDependencies` in `package.json` | move it to `pnpm-workspace.yaml`; the field is ignored |
| `allowBuilds` as a list | it is a map: `esbuild: true` (11.29 already accepts it) |
| `allowBuilds` as a list | it is a map: `esbuild: true` |
| A manager nobody declared | write it in `APP-STACK.md` |
| Symlinking `node_modules` across worktrees | the store already shares it |
