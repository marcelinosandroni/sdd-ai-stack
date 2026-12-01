# Phase 15 — The law holds everywhere (CLOSED)

**Problem.** Three things were false at once, and none of them was red:

1. **The responsive law was asserted in one template.** `template/next` had
   `tests/e2e/design.spec.ts` — overflow, 44px targets, 13px text, no
   desktop-only hiding, at 390/768/1440. `template/spa` had the same law in
   prose and nothing in CI. A law asserted unequally is decoration: a SPA
   user was told their app obeyed a contract no gate ever checked, and the
   kit's flagship claim ("a responsive law with teeth") was half-true.
2. **The 44px floor was violated by the design system itself.** `Button`
   ships `size.md` as `h-10` = 40px, in BOTH templates. The Next spec could
   not see it because it only drives `/` — and the form lives at `/app`. The
   SPA, one page, could not miss it: the port ran for thirty seconds and
   named the submit button.
3. **Releases shipped without their notes.** 0.7.2 was published to npm and
   GitHub Packages and never got a GitHub Release. The notes are the README
   of a release; the pipeline never touched them, so the failure was
   structural and silent.

**Delivered.**

1. **The design contract ports to the SPA** (`template/spa/tests/e2e/design.spec.ts`)
   — the four rules at the three named widths, with the chrome exemption
   (`label-mono`, `btn-ghost`, `chip`) documented as DESIGN.md §4b.2 rule 3
   already stated. The one deliberate difference: the primary action in a
   single-page app is the form's own submit, not a link to another route.
2. **`size.md` is `min-h-11` in both templates** — the floor is the box a
   thumb hits, not the glyph on it. The SPA nav link (`label-mono`, 11px +
   py-2 ≈ 36px) grows a 44px target with `tap-target inline-flex items-center`
   and keeps its 11px label.
3. **The release workflow writes its own notes.** A `release-notes` job
   (after both publishes) extracts this version's section from
   `docs/CHANGELOG.md` — heading dropped, trailing separator trimmed — and
   creates the GitHub Release, skipping when one already exists so a retry
   never overwrites. No CHANGELOG section means the release FAILS: the
   release exists, its notes do not. The extraction is proven by a scratch
   probe before it ever ran in CI: 70 lines for a section that exists,
   empty (job exits 1) for one that does not.
4. **The README shows what the kit produces.** Four screenshots — both
   templates, desktop and phone — captured from apps the dogfood walked
   from this exact version, with no edits after, plus live badges (npm
   version, downloads, license, CI). The vitrine answers the question a
   visitor actually has: *what will I have when it finishes?*

## What was NOT delivered (on purpose)

- **The Next spec still only drives `/`.** Porting it to also walk `/app`
  would have caught the Button defect locally; it is listed as follow-up
  because the SPA port already caught and fixed the defect itself, and a
  second route walk is a different test (the slice flow already has
  `example-flow.spec.ts`).
- **The live demo deploy.** A hosted preview of a generated app is a real
  idea, parked on purpose: where it lives (Vercel / Pages / static) is a
  hosting decision, and a parked decision is honest while a guessed one is
  not.
- **The backend template.** Unchanged in ROADMAP, recorded, unscheduled.

## Evidence

- `npm test` **201/201** unchanged (contract tests cover the workflow YAML
  and the template invariants; the new spec is asserted by the dogfood
  legs).
- `dogfood --full` **30/30** — the SPA leg grew from 20 e2e checks to 26
  with the port in place, and the first run failed twice: once naming the
  real 44px defects, once on Biome formatting the new spec — the same
  lesson as phase 14, learned again, transcribed again.
- `check:rules` / `check:docs` / `check:context` / `check:facts` /
  `check:pack` green; `release verify 0.9.0` holds the packaging contract.