#!/usr/bin/env node
/**
 * state-machine-orchestration — the run ledger.
 *
 * A bookkeeping tool, not an engine. The agent does the thinking, the
 * building, the testing; this file holds the truth of WHERE the run is and
 * WHAT is proven, and it refuses the transitions a contract-forger would
 * want: a stage out of sequence, or a validation with a criterion that has
 * no evidence behind it. Two things a conversation cannot do — survive a
 * context reset (`show` answers "where were we?" in five lines) and make a
 * claim falsifiable (`advance validation` fails when the file is missing).
 *
 * Usage:
 *   state-machine-orchestration.mjs init "<task>" [--frontier name]...
 *   state-machine-orchestration.mjs add-criterion <id> <evidence-type> <statement...>
 *   state-machine-orchestration.mjs prove <id> --evidence <path>
 *   state-machine-orchestration.mjs advance <stage> [--evidence path]... [--note text]
 *   state-machine-orchestration.mjs show
 *
 * State lives in `.orchestration-state.json` in the current directory — a run
 * artifact, gitignored, never committed. Stages are fixed:
 *   ideas → prototype → refinement → implementation → test → validation → main
 *
 * `advance main` records the release; the GitHub workflow still demands the
 * user's explicit `confirm=yes` — this ledger refuses to fake that too.
 */
import fs from "node:fs";
import path from "node:path";

const STATE_FILE = ".orchestration-state.json";
const STAGES = [
  "ideas",
  "prototype",
  "refinement",
  "implementation",
  "test",
  "validation",
  "main",
];
const EVIDENCE_TYPES = ["unit", "e2e", "visual", "lint", "build"];

const stamp = () => new Date().toISOString().slice(0, 16);
const die = (message) => {
  console.error(`✖ ${message}`);
  process.exit(1);
};

function usage() {
  console.log(
    [
      "state-machine-orchestration — the run ledger",
      "",
      '  init "<task>" [--frontier name]...     open a run (fails if one is open)',
      "  add-criterion <id> <type> <statement>  add a testable criterion",
      "  prove <id> --evidence <path>           attach evidence to a criterion",
      "  advance <stage> [--evidence path]...   move to the next legal stage",
      "  show                                   where the run stands",
      "",
      `stages: ${STAGES.join(" → ")}`,
      "advance to validation|main fails unless every criterion has evidence that exists.",
    ].join("\n"),
  );
}

function readState() {
  if (!fs.existsSync(STATE_FILE)) {
    die(`no run in progress — ${STATE_FILE} not found. Open one with: init "<task>"`);
  }
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  } catch {
    die(`${STATE_FILE} is not valid JSON — move it aside and open a new run`);
  }
}

function writeState(state) {
  fs.writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`);
}

/** Split the argv into flags and positionals, honouring flag values. */
function flags(argv) {
  const out = { evidence: [], frontiers: [], note: "", positional: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--evidence") {
      if (!value) die("--evidence needs a path");
      out.evidence.push(value);
      i += 1;
    } else if (arg === "--frontier") {
      if (!value) die("--frontier needs a name");
      out.frontiers.push(value);
      i += 1;
    } else if (arg === "--note") {
      if (!value) die("--note needs text");
      out.note = value;
      i += 1;
    } else {
      out.positional.push(arg);
    }
  }
  return out;
}

const command = process.argv[2];
const rest = process.argv.slice(3);

if (!command || command === "help" || command === "--help") {
  usage();
  process.exit(0);
}

// ── init ─────────────────────────────────────────────────────────────────────
if (command === "init") {
  const { positional, frontiers } = flags(rest);
  const task = positional.join(" ");
  if (!task) die('init needs a task: init "<task>"');
  if (fs.existsSync(STATE_FILE)) {
    die(`a run is already open (stage: ${readState().stage}). Finish it or move ${STATE_FILE} aside.`);
  }
  const state = {
    stage: "ideas",
    task,
    frontiers,
    acceptanceCriteria: [],
    evidence: [],
    transitions: [{ at: stamp(), from: "-", to: "ideas", note: "run opened" }],
  };
  writeState(state);
  console.log(`run opened at ideas — "${task}"`);
  console.log("next: add-criterion <id> <type> <statement>, then advance prototype");
  process.exit(0);
}

// ── add-criterion ────────────────────────────────────────────────────────────
if (command === "add-criterion") {
  const state = readState();
  const [id, type, ...statement] = flags(rest).positional;
  if (!id || !type || statement.length === 0) {
    die('add-criterion needs: <id> <type> <statement> — e.g. add-criterion AC-1 e2e "visitor sees the form"');
  }
  if (!EVIDENCE_TYPES.includes(type)) {
    die(`evidence type "${type}" is not one of: ${EVIDENCE_TYPES.join(", ")}`);
  }
  if (state.acceptanceCriteria.some((c) => c.id === id)) {
    die(`criterion ${id} already exists`);
  }
  state.acceptanceCriteria.push({
    id,
    evidence: type,
    statement: statement.join(" "),
    proven: null,
  });
  writeState(state);
  console.log(`${id} added — ${state.acceptanceCriteria.length} criterion(s) in the run`);
  process.exit(0);
}

// ── prove ────────────────────────────────────────────────────────────────────
if (command === "prove") {
  const state = readState();
  const { evidence, positional } = flags(rest);
  const [id] = positional;
  if (!id) die("prove needs a criterion id: prove AC-1 --evidence <path>");
  const criterion = state.acceptanceCriteria.find((c) => c.id === id);
  if (!criterion) {
    die(`no criterion ${id} — add it with add-criterion ${id} <type> <statement>`);
  }
  if (evidence.length === 0) die("prove needs --evidence <path>");
  for (const file of evidence) {
    if (!fs.existsSync(file)) die(`evidence not found: ${file}`);
    if (!state.evidence.includes(file)) state.evidence.push(file);
  }
  criterion.proven = { at: stamp(), files: evidence };
  writeState(state);
  console.log(`${id} proven with ${evidence.length} file(s)`);
  process.exit(0);
}

// ── advance ──────────────────────────────────────────────────────────────────
if (command === "advance") {
  const state = readState();
  const { evidence, note, positional } = flags(rest);
  const target = positional[0];

  if (!target || !STAGES.includes(target)) {
    die(`advance needs a stage: ${STAGES.join(" | ")}`);
  }
  const from = state.stage;
  if (target === from) die(`already in ${target}`);
  const expected = STAGES[STAGES.indexOf(from) + 1];
  if (target !== expected) {
    die(`illegal move ${from} → ${target}. The only legal next stage is ${expected}.`);
  }

  for (const file of evidence) {
    if (!fs.existsSync(file)) {
      die(`evidence not found: ${file} — a path that does not exist is not evidence`);
    }
    if (!state.evidence.includes(file)) state.evidence.push(file);
  }

  // The gate: validation (and the release that follows it) requires EVERY
  // criterion to carry evidence that exists on disk. A criterion with no
  // evidence is a failure by definition — absence of proof is not a pass.
  if (target === "validation" || target === "main") {
    const unproven = state.acceptanceCriteria.filter(
      (c) => !c.proven || c.proven.files.some((f) => !fs.existsSync(f)),
    );
    if (unproven.length > 0) {
      die(
        `cannot enter ${target}: ${unproven.map((c) => c.id).join(", ")} has no evidence. ` +
          "Attach it with prove <id> --evidence <path> — a criterion with no evidence is a failure.",
      );
    }
  }

  state.transitions.push({
    at: stamp(),
    from,
    to: target,
    note: note || undefined,
  });
  state.stage = target;
  writeState(state);

  const count = state.acceptanceCriteria.length;
  const proven = state.acceptanceCriteria.filter((c) => c.proven).length;
  console.log(`${from} → ${target} — criteria ${proven}/${count} proven`);
  if (target === "validation") {
    console.log("the human reads the evidence package now; advance main only after the user confirms");
  }
  if (target === "main") {
    console.log(
      "recorded. The release workflow still requires the user's explicit confirm=yes — this ledger does not fake that.",
    );
  }
  process.exit(0);
}

// ── show ─────────────────────────────────────────────────────────────────────
if (command === "show" || command === "status") {
  const state = readState();
  const count = state.acceptanceCriteria.length;
  const proven = state.acceptanceCriteria.filter((c) => c.proven).length;
  const last = state.transitions[state.transitions.length - 1];
  const expected = STAGES[STAGES.indexOf(state.stage) + 1];
  const files = state.evidence.map((f) => path.basename(f)).join(", ") || "none";
  console.log(`run: ${state.task} · stage: ${state.stage}`);
  console.log(
    `criteria: ${count} (${proven} proven)${state.frontiers.length ? ` · frontiers: ${state.frontiers.join(", ")}` : ""}`,
  );
  console.log(`evidence: ${files}`);
  console.log(`transitions: ${state.transitions.length} (last: ${last.from} → ${last.to}, ${last.at})`);
  console.log(expected ? `next legal stage: ${expected}` : "run complete");
  process.exit(0);
}

usage();
process.exit(1);