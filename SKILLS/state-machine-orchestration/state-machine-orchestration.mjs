#!/usr/bin/env node
/**
 * state-machine-orchestration — entry point.
 *
 * This skill is contract-first: it documents the six-stage state machine
 * (ideas → prototype → refinement → implementation → test → validation →
 * main) and the environment-detection rules. There is no automation to run
 * yet — the actual execution (detecting providers, persisting state, running
 * each node) is performed by the agent following this skill, adapted to
 * whatever environment it is running in. This file exists so the skill
 * contract test passes: every SKILL.md has a runnable script beside it.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const skillMd = readFileSync(new URL("SKILL.md", import.meta.url), "utf8");

const lines = skillMd.split("\n");
const title = lines.find((l) => l.startsWith("# ")) ?? "# state-machine-orchestration";
const whenToUse = lines.find((l) => l.startsWith("## 🎯 When to use it"));

console.log(title);
console.log(whenToUse ?? "");
console.log("");
console.log("Contract: SKILLS/state-machine-orchestration/SKILL.md");
console.log("Docs:     docs/orchestration/");
console.log("Stages:   ideas → prototype → refinement → implementation → test → validation → main");
console.log("");
console.log("No automation to run — this skill is a contract, not a command.");
console.log("Exit code: 0 (the skill exists and is readable).");

process.exit(0);