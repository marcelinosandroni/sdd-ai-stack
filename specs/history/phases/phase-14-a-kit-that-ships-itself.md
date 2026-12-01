# Phase 14 — A kit that ships itself (CLOSED)

**Problem.** The package published *rules* very well and *software* badly. Four
things were true at once: `installTheme`/`installThemeAssets` were dead code —
they read `themes/tokens.css`, a path that does not exist, so the `existsSync`
guard returned false, the installers returned `null`/`[]`, and every test that
mocked the theme stayed green on byte-identical guards; the CLI could only ever
run `npm install`, so a project whose lockfile said otherwise, or a developer on
bun/pnpm/yarn, got a second lockfile beside their own on the first run; the
generated app's first commit asked git for identity and trusted the exit code,
which git 2.50 on AL2023 returns *success* for after inventing
`EC2 Default User` — a commit authored by a name nobody chose; and
`check-rules`' language scan stopped one directory above the `.md` at the
repository root, so `docs/CHANGELOG.md` was written entirely in Portuguese for
months while every gate was green, with CI citing the language check as evidence
that the repository obeyed its own law.

Meanwhile the generated app looked like a scaffold: no icons, no manifest, no
Open Graph card, no header on the landing page — the first thing a visitor would
share was a 404 or a blank card. And the design system was one palette bolted to
one framework, with the signature rain mounted by default in the SPA: a design
system that turns its own special effects on by default is a costume, not a
system.

**Delivered.**

1. **A theme that is an asset** — `themes/carbon/tokens.css` with two palettes
   (`carbon` and `phosphor`) as `[data-theme]` blocks, one portable file, a
   working `ThemeSwitcher` with an anti-flash boot script, `theme.ts` as the
   typed contract (`sdd:theme:v1`), and a completeness test that fails when a
   theme omits a token instead of inheriting it silently.
2. **The identity, not a globe** — `public/` favicon, apple-touch, PWA icons,
   `manifest.ts`, `opengraph-image.tsx` via `ImageResponse`, `metadataBase` via
   env. Both templates.
3. **A responsive law with teeth** — `tests/e2e/design.spec.ts` asserts the
   four hard rules of `DESIGN.md` §4b at 390/768/1440: no horizontal scroll, no
   target below 44px (the `.tap-target` class and its `pointer:coarse`
   backstop), no body text below 13px (chrome excepted, by design). It
   immediately found two real defects in this very phase's own header — the
   skip link and the brand link were under 44px.
4. **The signature ships opt-in** — `themes/carbon/signature/matrix-rain.tsx`
   is a byte-identical copy in both templates' `src/shared/ui/signature/`, and
   **no template imports it**. A repo test fails if any template file
   references `matrix-rain`. `DESIGN.md` §7 (themes) and §8 (signature) state
   the rule: the costume is the app's decision, not the kit's.
5. **The rules see their own markdown** — `checkEnglish(PKG_ROOT,
   { includeMarkdown: true })` in repository mode. The exemption list grew to
   twelve entries, each one asserted to exist where it claims to live (the
   contract test walks the tree for each tail), and `phase-11-the-audit.md` was
   translated — the last Portuguese document inside `specs/`.
6. **The install speaks your manager** — `--pm <npm|pnpm|yarn|bun|auto>`. The
   lockfile already in the project decides; with no lockfile, pnpm → yarn →
   bun → npm; npm is the floor every template is gated on. An explicit flag
   skips detection, because the developer may want a manager this host does
   not have yet.
7. **The emptiest case does the talking** — `Badge` and `EmptyState` in
   `shared/ui`. "Nothing here" and "this failed to load" used to look
   identical, which is the definition of a page that reads as broken
   (`DESIGN.md` §6 rule 6). The e2e example-flow now asserts the empty state's
   heading by role, not by text: "Signed out" appears twice on that screen and
   a text locator that resolves to two elements is a failure, not a pass.
8. **`create-feature` generates clean, or it does not generate** — the emitted
   test is lint-clean *by construction*: imports sorted with the same ASCII
   comparison Biome uses (proved by probe — it sorts by import *source*, not
   by group), `rejects.toThrow` line-breaks fixed by reading `lineWidth` from
   the app's own `biome.json` and measuring the expression the way Biome does
   (without indentation), and `detectStack` keys off `next.config.ts` rather
   than a filename guess.
9. **A storefront that answers the question** — the landing page gained
   "What lands on disk": six things `npx create-sdd-ai-stack` actually puts in
   a new project, badges read live from npm and GitHub (a typed number is a
   number waiting to be wrong), and `tests/e2e/a11y.spec.ts` — heading
   hierarchy, labelled controls, real skip link, visible focus, alternative
   text: five checks a page can prove without an axe dependency.

## What was NOT delivered (on purpose)

- **Seven templates.** Two prove the seam; seven prove nothing extra, and the
  backend gap (rules without a project) stays listed in the ROADMAP rather
  than quietly claimed.
- **The rain, mounted.** Opt-in is the contract.
- **A third theme.** Two palettes prove the mechanism; the switcher, the boot
  script and the completeness test are the mechanism.

## Evidence

- `npm test` **201/201** (was 192 at the start of the phase).
- `SKILLS/dogfood/dogfood.mjs --full`: **30/30** across `next` and `spa`,
  chromium + firefox.
- `check:rules` / `check:docs` / `check:context` / `check:facts` / `check:pack`
  all green; `check-facts` verified 201 tests, 68 documents.
- Site: 8 unit / 78 e2e green.