# Branch rulesets — reference

These JSONs are this repository's own protection model, and an example for
kit consumers. After creating a repo, apply them and adjust the `reviewers`.

| File | Branch | What it guarantees |
|------|--------|--------------------|
| `main.json` | `main` | nothing merges without a PR + the six checks green |
| `develop.json` | `develop` | the same, on the integration channel |

## How to apply

In `github.com/<owner>/<repo>/settings/rulesets` → **New ruleset** → import
the JSON (or fill in the fields by hand). The rulesets REST API
(`POST/PUT /repos/{owner}/{repo}/rulesets`) is unstable — the UI is the
supported path.

## The rule this repository already paid to learn

**`checks` must be the names of checks that actually exist.** A workflow
named `CI` does NOT create a check called `CI` — GitHub Actions reports one
check per JOB. Before requiring a check, list the ones that exist:

```bash
gh api repos/OWNER/REPO/commits/SHA/check-runs --jq '.check_runs[].name'
```

Requiring a context that no check reports blocks every PR forever — the
gate that looks active and that nothing can pass.

## Approving your own PR

With agents operating under the owner's credentials, author and reviewer
are the same person: **approving your own PR works and counts** (GitHub's
default). For agent-written code, a human read before merge is still the
recommendation — the configuration does not block it, discipline does.

## The law that governs

After the first version, nothing lands directly: feature → PR → **on
`develop`, checks green means merge — automatic, no human review** → `develop`
publishes `next` → user validates → `main` (publishes `latest` with
`confirm=yes`, the only branch that waits for a human). Full contract:
`docs/DEVELOPMENT-FLOW.md`.