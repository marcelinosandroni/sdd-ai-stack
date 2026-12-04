---
name: mcp-stitch-design
description: "Use when orchestrating with an MCP provider to create design prototypes: defaults to Google Stitch via MCP, links the model/project ID into the repo, and offers alternatives when another provider is in play."
version: 1.0.0
author: Hermes Agent
license: MIT
category: software-development
metadata:
  hermes:
    tags: [design, mcp, stitch, prototyping, ui, provider]
---

# 🎨 SKILL: mcp-stitch-design

> When orchestrating with an MCP provider to create a **design prototype**, default to
> **Google Stitch via MCP**. Link the Stitch model and project ID into the repo so
> everyone stays on the same page about the design. If another provider is in play,
> list recommended alternatives and let the **user choose** — never impose silently.

## 🎯 When to use it

Every time you are working with an MCP (Model Context Protocol) provider and the
work includes a UI/design prototype, mockup, or visual specification. This is the
design counterpart of `develop-flow`: the prototype lives in Stitch, the repo holds
the link, and the user decides the provider.

## ▶️ Usage

```bash
node SDD/SKILLS/mcp-stitch-design/mcp-stitch-design.mjs <project-name>
```

## 🧩 The default provider: Google Stitch via MCP

**Stitch is the default.** When an MCP provider is available and the task touches
design, the agent **asks to use Stitch via MCP** before touching any other tool:

1. Propose Stitch (Google) as the design prototyping provider.
2. If the user agrees, create the prototype in Stitch via MCP.
3. Capture from Stitch: **project model link**, **project ID**, and **prototype name**.
4. Write those into `docs/design/stitch.md` (or `<project>/docs/design/stitch.md`)
   so the repo is the single source of truth for "what the design looks like".
5. Every subsequent design decision references that link — nobody drifts to a
   second prototype without updating the same file.

### Why Stitch by default

- It is built for design prototyping, not just code generation.
- The model link + project ID make the prototype **shareable and reviewable** by
  the user, not just the agent.
- It keeps the agent and the user "on the same page": the user opens the link and
  sees exactly what the agent is building.

## 🔀 When another provider is in play

If the user already uses a different design/MCP provider (Figma, Builder.io,
Uizard, Locofy, etc.):

1. **List recommended alternatives** — do not assume Stitch is right for every case.
2. Present each option with: what it is good at, how it links into the repo, and
   whether the user already has an account/project there.
3. **Let the user choose.** Record the choice in `docs/design/provider.md` so the
   decision is visible, not implicit.
4. Once chosen, apply the same rule: link the model/project ID into the repo,
   and every design decision references that link.

## 📂 What gets written into the repo

```
docs/design/
├── provider.md        # chosen design provider + why
├── stitch.md          # only when Stitch is the provider
│   ├─ project name
│   ├─ project model link
│   └─ project ID
└── prototype.md       # summary of what the prototype covers
```

## 📜 Rules (non-negotiable)

1. **Default to Stitch via MCP** when an MCP provider is available and design is
   involved. Ask first — do not create the prototype silently.
2. **Link everything.** A prototype without a project ID and model link in the
   repo is a prototype nobody can find. The link goes in `docs/design/stitch.md`.
3. **One source of truth.** If the prototype changes in Stitch, update the link
   and note in the repo. Do not keep a second copy elsewhere.
4. **User chooses the provider.** The agent recommends Stitch by default, but the
   final decision is the user's. Record it in `docs/design/provider.md`.
5. **No design work outside the chosen provider.** If Stitch is chosen, the
   prototype lives in Stitch. If Figma is chosen, it lives in Figma. The repo
   only holds the link — never a duplicate screenshot or HTML copy as the source.

## 🧠 Example conversation

> **Agent:** "We need to create a design prototype for this feature. We have an
> MCP provider available, so my default recommendation is **Google Stitch via MCP**
> — it generates the prototype and leaves a model link + project ID that gets
> registered in the repo, so everyone stays on the same page about the design.
> Do you want to use Stitch, or do you prefer another provider (Figma, Builder.io,
> Uizard)? If another one, I'll list the alternatives and you choose."

## 📋 Skill contract

This skill has no automation to run yet — it is a **contract** the agent follows
when orchestrating design through MCP. The mechanism (calling the Stitch MCP
server, capturing the project ID) is left to the agent and the user's MCP setup.
