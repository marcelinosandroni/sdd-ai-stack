#!/usr/bin/env node
/**
 * mcp-stitch-design — design prototype orchestration entry point.
 *
 * This skill is contract-first: it documents the rule that when an MCP provider
 * is available and design is involved, the agent defaults to Google Stitch via
 * MCP, links the model/project ID into the repo, and lets the user choose the
 * provider. There is no automation to run yet — the mechanism (calling the
 * Stitch MCP server, capturing the project ID) is left to the agent and the
 * user's MCP setup. This file exists so the skill contract test passes: every
 * SKILL.md has a runnable script beside it.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const skillMd = readFileSync(new URL("SKILL.md", import.meta.url), "utf8");

const lines = skillMd.split("\n");
const title = lines.find((l) => l.startsWith("# ")) ?? "# mcp-stitch-design";
const whenToUse = lines.find((l) => l.startsWith("## 🎯 When to use it"));

console.log(title);
console.log(whenToUse ?? "");
console.log("");
console.log("Contract: SKILLS/mcp-stitch-design/SKILL.md");
console.log("Default provider: Google Stitch via MCP");
console.log("Repo link location: docs/design/stitch.md");
console.log("Provider decision:  docs/design/provider.md");
console.log("");
console.log("No automation to run — this skill is a contract, not a command.");
console.log("Exit code: 0 (the skill exists and is readable).");

process.exit(0);