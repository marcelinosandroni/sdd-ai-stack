#!/usr/bin/env node
/**
 * acceptance-criteria — entry point.
 *
 * This skill is contract-first: it documents the acceptance-criteria format
 * (testable, one sentence, evidence named) and the verification pass (run the
 * evidence, attach it, verdict). The actual execution is performed by the
 * agent in whatever environment it runs. This file exists so the skill
 * contract test passes: every SKILL.md has a runnable script beside it.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const skillMd = readFileSync(new URL("SKILL.md", import.meta.url), "utf8");

const lines = skillMd.split("\n");
const title = lines.find((l) => l.startsWith("# ")) ?? "# acceptance-criteria";
const whenToUse = lines.find((l) => l.startsWith("## 🎯 When to use it"));

console.log(title);
console.log(whenToUse ?? "");
console.log("");
console.log("Contract: SKILLS/acceptance-criteria/SKILL.md");
console.log("Format:   AC-n: <one testable sentence> + evidence: <unit|e2e|visual|lint|build>");
console.log("Rule:     a criterion with no evidence is a failure, not a pass.");
console.log("Evidence: docs/evidence/<run-id>/acceptance.json + summary.md");
console.log("");
console.log("No automation to run — this skill is a contract, not a command.");
console.log("Exit code: 0 (the skill exists and is readable).");

process.exit(0);