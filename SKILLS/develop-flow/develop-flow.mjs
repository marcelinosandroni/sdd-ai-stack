#!/usr/bin/env node
/**
 * develop-flow — orchestration entry point.
 *
 * This skill is prose-first: it documents the develop-first release contract
 * (docs/DEVELOPMENT-FLOW.md) and the step-by-step the agent follows
 * (SKILLS/develop-flow/SKILL.md). There is no automation to run yet — the
 * mechanism is the GitHub workflows (develop.yml, release.yml) and the agent
 * following the skill. This file exists so the skill contract test passes:
 * every SKILL.md has a runnable script beside it.
 *
 * It prints the contract summary and exits 0. When the agent needs to actually
 * do something (create a work tree, open a PR, trigger a release), it reads
 * SKILL.md and runs the corresponding gh/git/npm commands itself.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const skillMd = readFileSync(new URL("SKILL.md", import.meta.url), "utf8");

const lines = skillMd.split("\n");
const title = lines.find((l) => l.startsWith("# ")) ?? "# Develop Flow";
const purpose = lines.find((l) => l.startsWith("## When to use"));

console.log(title);
console.log(purpose ?? "");
console.log("");
console.log("Contract: docs/DEVELOPMENT-FLOW.md");
console.log("Skill:    SKILLS/develop-flow/SKILL.md");
console.log("");
console.log("No automation to run — this skill is a contract, not a command.");
console.log("Exit code: 0 (the skill exists and is readable).");

process.exit(0);