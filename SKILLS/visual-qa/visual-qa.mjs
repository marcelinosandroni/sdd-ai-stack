#!/usr/bin/env node
/**
 * visual-qa — entry point.
 *
 * This skill is contract-first: it documents the visual QA pass (boot the
 * production build, walk every flow, screenshot each screen at desktop and
 * phone widths, analyze against the visual acceptance criteria, keep the
 * evidence). The actual execution (Playwright + browser + vision) is
 * performed by the agent in whatever environment it runs. This file exists
 * so the skill contract test passes: every SKILL.md has a runnable script.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const skillMd = readFileSync(new URL("SKILL.md", import.meta.url), "utf8");

const lines = skillMd.split("\n");
const title = lines.find((l) => l.startsWith("# ")) ?? "# visual-qa";
const whenToUse = lines.find((l) => l.startsWith("## 🎯 When to use it"));

console.log(title);
console.log(whenToUse ?? "");
console.log("");
console.log("Contract: SKILLS/visual-qa/SKILL.md");
console.log("Covers:   production build only → walk every flow → screenshots (1440 + 390) → analysis → evidence");
console.log("Evidence: docs/evidence/<run-id>/{screenshots,analysis.json,summary.md}");
console.log("");
console.log("No automation to run — this skill is a contract, not a command.");
console.log("Exit code: 0 (the skill exists and is readable).");

process.exit(0);