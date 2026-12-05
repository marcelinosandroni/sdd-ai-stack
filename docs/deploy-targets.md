# Deploy targets — recommendation per stack

The user always chooses where to deploy. This document gives the **most popular
free option** per stack (and paid alternatives), so the choice is informed, not
guesswork. The agent presents these options and the user picks.

## Libraries first (this repository)

The kit publishes to npm, so its channels are dist-tags, not hosts:

| Channel | Target | Who decides |
|---------|--------|-------------|
| `develop` (push) | npm dist-tag **`next`** (prerelease) | automatic, after green CI + visual QA |
| `main` (release tag) | npm dist-tag **`latest`** + GitHub Packages | the user, with `confirm=yes` |

No hosted preview to run: `next` IS the preview — `npm i <pkg>@next` and run
it. The workflow refuses a non-prerelease from `develop`.

## Next.js 16 App Router (`--template next`)

| Tier | Recommended | Why |
|------|-------------|-----|
| **Free (default)** | **Vercel Hobby** | Built by the creators of Next.js: zero-config deploys, auto-deploy on git push, preview deploy per PR, edge network. The path of least resistance for Next. |
| Free alternative | **Netlify** | Git-based deploys, good free tier, but Next-specific features (ISR, middleware) work better on Vercel. |
| Free alternative | **Cloudflare Pages** | Fast static export, but Next App Router features (RSC, Server Actions) need Vercel or a Node runtime. |
| Paid | **Vercel Pro** ($20/mo) | Team collaboration, password-protected previews, analytics. |
| Paid | **AWS Amplify** | If you're already in the AWS ecosystem. |

**Link into the repo:** `docs/deploy-target.md` records the choice.

## Vite 7 + React 19 SPA (`--template spa`)

| Tier | Recommended | Why |
|------|-------------|-----|
| **Free (default)** | **Cloudflare Pages** | Unlimited free bandwidth, fastest global CDN, zero-config for static SPAs. The free tier is genuinely production-grade. |
| Free alternative | **Vercel Hobby** | Also excellent; pick this if you want one platform for both templates. |
| Free alternative | **Netlify** | Git-based, generous free tier, good DX. |
| Free alternative | **GitHub Pages** | Only if public repos and a `username.github.io` URL are acceptable; no env secrets. |
| Paid | **Vercel Pro** ($20/mo) | One platform for everything. |
| Paid | **Cloudflare Pro** ($20/mo) | Paid Cloudflare Pages with higher limits. |

**Link into the repo:** `docs/deploy-target.md` records the choice.

## Backend rules (Go, Python, Java, .NET — rules only, no template yet)

| Tier | Recommended | Why |
|------|-------------|-----|
| **Free (default)** | **Render** | Deploys Go/Python/Java/.NET from git, free PostgreSQL for 90 days, no cold-start gymnastics. The friendly option. |
| Free alternative | **Fly.io** | Runs Docker anywhere; good free tier, more setup. |
| Paid | **Render** ($7/mo) | Always-on web services. |
| Paid | **Railway** ($5/mo + usage) | Excellent DX, consumption-based. |
| Paid | **Heroku** | The classic; expensive at scale. |

## How the agent uses this document

1. When a project's stack is known (`--template next|spa`, or backend rules),
   the agent presents the recommended free option and the alternatives.
2. The **user picks**. The choice is recorded in the project's
   `docs/deploy-target.md`.
3. The deploy job in the develop workflow reads that choice — no hardcoded host.

## Rule

- **The user always chooses.** This document recommends; it never decides.
- **Free option is presented first** — a paid service is never the default.
- **The choice is recorded** in `docs/deploy-target.md`, like every other
  environment decision (see `docs/DEVELOPMENT-FLOW.md`).