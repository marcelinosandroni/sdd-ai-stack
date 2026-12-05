---
name: develop-flow
description: "Use when orchestrating agêntic development on the develop branch: work trees, PRs, CI, user validation, and release to main."
version: 1.0.0
author: Hermes Agent
license: MIT
category: software-development
metadata:
  hermes:
    tags: [develop, flow, release, worktree, pr, ci, agêntico]
---

# Develop Flow — orchestration of agêntic development

This skill governs how the agent operates in the repository after the project has passed its first version. The full contract is in `docs/DEVELOPMENT-FLOW.md`; this skill is the step-by-step the agent follows.

## When to use

Whenever the user asks to:
- add a feature, fix a bug, refactor, or any change after the first version
- prepare a release to `main`
- validate whether something can go to production

Do not use for the first version of a project from scratch (that can go straight to `main`).

## The mandatory flow

Every change after the first version follows this path, without exception:

```
1. Create a work tree in develop (one per feature)
2. Work isolated in the work tree (lint, typecheck, tests)
3. Open a PR against develop
4. CI runs on the PR (develop.yml)
5. Merge into develop when CI is green
6. Automatic deploy to the develop environment (live preview)
7. User accesses the develop preview and validates
8. User gives explicit authorization ("go to main")
9. Agent does the release: merge develop → main + tag + npm publish
```

## Rules of ouro

- **Nothing goes straight to `main`** after the first version.
- **Never `git push origin develop` either** — the ruleset rejects the direct push (`push declined due to repository rule violations`). The branch + PR is the only door into a protected branch; the rejection is the mechanism working, not an obstacle. Before any push to a protected branch: `gh ruleset check <branch>`.
- **`gh pr merge` waits for every check.** The six CI checks (Quality, Template, Supply Chain, Actions, Site, Dogfood) are the gate — never `--admin` to force a merge the policy blocked: the policy and the checks disagreeing is a ruleset defect to fix, not a wall to bypass.
- **Each feature = one work tree isolated.** Never share state between work trees.
- **Each PR = one feature.** Don't stack features into a single PR.
- **Green CI before merge.** If CI fails, don't merge. On `develop`, green CI IS the approval: merge the moment the checks pass — no review, no human in the loop. On `main`, never without the user's explicit authorization.
- **Automatic deploy to develop** on every merge. The user validates there.
- **Release only with `confirm=true`**. The release workflow requires explicit confirmation in `workflow_dispatch`. Without it, it doesn't publish.
- **If the user doesn't authorize, it stays in `develop` forever.** Don't force the release.

## Step by step for the agent

### 1. Prepare the environment

```bash
# Make sure develop exists and is up to date
git fetch origin
git checkout develop
git pull origin develop
```

### 2. Create a work tree for the feature

```bash
git worktree add ../<feature-name> develop
cd ../<feature-name>
```

### 3. Work on the feature

Write code, tests, update documentation if needed. Run locally:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

### 4. Commit in the work tree

```bash
git add -A
git commit -m "feat(scope): description of the change"
```

### 5. Push and open a PR

```bash
git push origin HEAD:<feature-branch>
gh pr create --base develop --head <feature-branch> --title "..." --body "..."
```

### 6. Wait for green CI

The `develop.yml` workflow runs Guard → CI → Template → Site. Follow it until all pass.

### 7. Merge into develop

```bash
gh pr merge <number> --squash --delete-branch
```

**On `develop`, the merge is automatic: the moment the checks are green, merge.**
No review is required, no approval, no waiting for a human — the checks ARE the
review. (`gh pr merge` refuses while anything is pending, so the command is the
gate.) The one exception to automaticity: if the merge is blocked by *policy*
(`mergeable_state: blocked`), stop — the ruleset and the checks disagree (a
required check that no check reports is the usual suspect); fix the ruleset,
never `--admin`. `main` is the opposite: explicit user authorization only.

### 8. User validates in the develop preview

The automatic deploy goes to the develop environment. Tell the user the preview is ready and ask for validation.

### 9. Wait for explicit authorization

Don't proceed without the user saying "ok, release to main" or similar.

### 10. Release to main

```bash
git checkout main
git pull origin main
git merge develop
git push origin main
```

Then trigger the release:

```bash
gh workflow run release.yml -f version=<new-version> -f confirm=yes
```

Or create and push a `v*` tag (tag push triggers the release automatically, but the Guard still requires green CI).

## What NOT to do

- Don't push directly to `develop` OR `main` (except first version) — this skill used to forbid only `main`, and an agent session pushed straight to `develop` because of exactly that hole. The ruleset catches even that; the skill must say it too.
- Don't merge a policy-blocked PR with `--admin` — fix the ruleset (a required check that no check reports is the usual suspect).
- Don't commit directly to `main` (except first version).
- Don't merge develop to main without explicit user authorization.
- Don't skip the develop deploy. The user needs to see the preview before authorizing.
- Don't open a PR straight from a work tree to main. Always goes to develop first.

## Example messages to the user

Before the release:

> PR #N was merged into develop and the automatic deploy went up to the develop preview environment. You can access and validate it. When satisfied, let me know and I'll do the release to main (I need your `confirm=true`).

After user validation:

> I received your authorization. I'll merge develop → main and trigger the release with `confirm=yes`.

## Pitfalls

- **Forgotten work trees:** after the merge, remove the work tree (`git worktree remove`).
- **Feature branch not deleted:** delete it after the merge so it doesn't pollute the repository.
- **Confirm forgotten:** if you trigger the release without `confirm=yes`, the Guard blocks the workflow. Re-trigger with `confirm=yes`.