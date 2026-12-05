# Branch rulesets — reference

These JSONs are this repository's own protection model, and an example for
kit consumers. After creating a repo, apply them and adjust the `reviewers`.

| File | Branch | What it guarantees |
|------|--------|--------------------|
| `main.json` | `main` | nothing merges without a PR + the six checks green |
| `develop.json` | `develop` | the same, on the integration channel |

## How to apply

`gh` has no ruleset subcommand for writing (only `ruleset list/view/check`),
but the REST endpoints work. **The payload must be the current schema** —
`rules` as an array of typed rules (`required_status_checks` with
`parameters.required_status_checks[].context`, `pull_request`, `deletion`,
`non_fast_forward`) and `conditions.ref_name.{include,exclude}`. The legacy
shape (`actions.conditions[]`, `ref.pattern`) answers **HTTP 500**, which is
how this repository spent a day believing its own API was broken. The safe
recipe is to read, edit and write back:

```bash
# read the ruleset, edit only the check list, write it back
gh api repos/OWNER/REPO/rulesets/ID > ruleset.json
# (edit ruleset.json — keep every rule, change the contexts)
gh api -X PUT repos/OWNER/REPO/rulesets/ID --input ruleset.json
```

The UI (`/settings/rulesets`) also works and is fine for the first creation;
the API is what makes the same change repeatable.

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