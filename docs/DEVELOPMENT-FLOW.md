# Development Flow — the contract for agêntic development

This document defines how code enters this repository and when it reaches
production. Trust in code comes from where it passed, not from who wrote it.

## The golden rule

**After the first version, nothing goes straight to `main`.** `main` is
sacred: only what was already proven in `develop` and explicitly approved by
you gets there.

## The two worlds

| Moment | Where it goes | How it ships | Who decides |
|--------|--------------|--------------|-------------|
| First version of the project (from scratch, initial test) | `main` can receive it directly | No `develop` needed — it's just for testing | You, on the first run |
| Any version after the first | Always `develop` first | Never straight to `main` without passing through `develop` | The agent, in isolated work trees |
| After you validate in `develop` | `main` + release tag | Only with your explicit confirmation (`confirm=true`) | You, at release time |

## The environments (defined once)

```
develop  →  development environment (automatic deploy on every merge to develop)
preview  →  preview of every PR opened against develop
main     →  production environment (release only after your explicit authorization)
```

If you change your mind about an environment, change it here — it doesn't live in anyone's head.

## The complete agêntic flow

```
1. Agent opens a work tree in develop  (one work tree per feature)
2. Each agent works isolated, with code factor (lint, typecheck, tests)
3. PR against develop → CI green → merge into develop
4. Automatic deploy to the develop environment (live preview)
5. You access the develop preview and validate everything
6. You give explicit authorization ("go to main")
7. Agent does the release: merge develop → main + tag + npm publish
```

The agent only advances to `main`/release if you confirm explicitly. Without confirmation, it stays in `develop` forever.

### The push gate — the rule that exists because it was broken once

**Never `git push origin develop` or `main`.** The ruleset rejects it
(`push declined due to repository rule violations`), and the rejection is the
point: after the first version, changes enter a protected branch **only** by
PR — feature branch → PR → the six checks green → merge. One agent session
pushed straight to `develop` because the law lived in the conversation and in
the ruleset config, never in this file. A rule the agent cannot read is not a
rule; it is a surprise. So:

1. **Before any push to a protected branch:** `gh ruleset check <branch>` — it
   prints the rules that apply. If a `pull_request` rule is there, the direct
   push is already dead and the PR is the path.
2. **Open the PR, then merge it the moment the checks are green.** On
   `develop` there is no human review step — the checks ARE the review, and the
   merge is automatic: `gh pr merge <n> --squash --delete-branch` refuses while
   anything is pending, so the command is the gate. The checks required by the
   develop ruleset are the CI jobs plus Visual QA (Quality, Template, Supply
   Chain, Actions, Site, Dogfood, Visual QA). `main` is the only branch that
   waits for a human — the user's explicit authorization.
3. **Never `--admin` to force it.** A merge blocked by policy means the policy
   and the checks disagree (a required check that no check reports, a review
   rule nobody configured). Fix the ruleset; do not bypass the one mechanism
   that catches what the agent's own rules miss.

### When to use each path

- **First version:** can go straight to `main` without passing through `develop`. This is the only moment `main` receives without prior validation in `develop`.
- **Second version and on:** everything goes through `develop`. PRs are reviewed, CI runs on each one, `develop` deploy is automatic, and the release to `main` only happens with your explicit `confirm=true`.

### What the agent does alone (orchestrated)

- Create work trees in `develop` (one per feature, never sharing state)
- Run each feature with its own test suite
- Open PRs against `develop`, one per work tree
- Run CI on each PR before merge
- Integrate everything into `develop` with green CI
- Run the full CI when `develop` is complete
- Auto-deploy to the `develop` environment
- Ask you to validate everything that went up to `develop` (with all deploys done)
- Wait for your explicit authorization before any `main`/release

## When the deliverable is a library (this repository)

For a package that publishes to npm, "the develop environment" is not a hosted
preview — it is the npm **`next` dist-tag**. The channels:

```
develop  ->  npm publish --tag next     (prerelease versions: 0.11.0-next.0)
main     ->  npm publish --tag latest   (via a v* tag, with confirm=yes)
```

Consumers try the channel with `npm i <pkg>@next` and run it — the prerelease
IS the preview. A version on `develop` is a prerelease (contains a hyphen); the
workflow refuses to publish anything else from `develop`.

**How `next` becomes `latest`.** On `main`, `npm version 0.11.0` strips the
prerelease (semver says `0.11.0-next.0` < `0.11.0`), then the `v*` tag and the
release workflow ship `latest` — with `confirm=yes`. The release skill refuses
to start a real run from a prerelease precisely so nobody tags `next` as
`latest`. The app model above — preview deploy, user validates, confirm — is
unchanged for projects that are apps. Deploy targets for apps:
`docs/deploy-targets.md`.

**The kit eats its own dog food.** Work on this repository enters through
`develop` (PR with green CI), publishes `next`, and reaches `main` + `latest`
only when the user says so.

## What is NOT in this contract

- Changing the design system or templates through this flow (already defined in phase 15).
- Creating backend templates (Go, Python, Java) — on the ROADMAP as unscheduled.
- Choosing where the preview is hosted: that's your infrastructure decision. The contract says the preview exists; where it lives, you decide.
- Design prototyping through an MCP provider — governed by the `mcp-stitch-design` skill: default to Google Stitch via MCP, link the model/project ID into `docs/design/stitch.md`, and let the user choose the provider. Record the choice in `docs/design/provider.md`.

## Changing this document

Any change to this flow requires editing this file and updating the corresponding workflows. There is no "informal agreement" about how code enters this repository.