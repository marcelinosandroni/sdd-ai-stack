#!/usr/bin/env node
/**
 * check-rules — makes the written rules executable.
 *
 * The rules in stacks/*.md are prose. Prose is not a control: an agent reads
 * `language.md`, writes Portuguese, and the CI is green anyway. This script
 * turns the load-bearing rules into checks.
 *
 * It runs against:
 *   • the generated app (does the template obey the template's own rules?)
 *   • this repository (does the source obey them too?)
 *
 * Every finding names the rule it comes from, so a failure is actionable
 * without opening the docs.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// This skill is repo-only (`RULE_SKILL_COPY_SKIP`), so it can read the package's own
// constants. That is what lets RULE 7 follow a theme rename instead of hardcoding a
// path that silently stops existing — which is the exact failure it was written to
// catch, one directory level up.
import { DEFAULT_THEME } from "../../lib/constants.mjs";

const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const findings = [];
function report(rule, file, message) {
  findings.push({ rule, file, message });
}

const SKIP_DIRS = new Set([
  "node_modules", ".next", "out", ".git", "coverage", "test-results",
  "playwright-report", ".sandbox", "SDD", "dist", ".vercel",
]);

function walk(root, { extensions = null, onFile } = {}) {
  if (!fs.existsSync(root)) return;
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) {
      walk(full, { extensions, onFile });
    } else if (entry.isFile()) {
      if (extensions && !extensions.some((ext) => entry.name.endsWith(ext))) continue;
      onFile(full);
    }
  }
}

const rel = (p) => path.relative(PKG_ROOT, p).split(path.sep).join("/");

/* ════════════════════════════════════════════════════════════
   RULE 1 — language.md §1: English in the repository
   Code, CSS, comments, error strings. Not identifiers, and not
   UI copy meant to be shown to a Brazilian user in Brazil.
   ════════════════════════════════════════════════════════════ */

// High-signal Portuguese that never appears in English code.
//
// The first version of this list was built from ONE remembered error string plus
// three obvious nouns, and it was green for months over a design system
// documented entirely in Portuguese — while CI cited it as proof the repository
// obeyed its own language law. A guard that only catches what it was written
// against is worse than no guard, because it gets quoted as evidence.
//
// So the list is deliberately broad and deliberately boring: words with a
// diacritic that no English word has, plus a handful of unaccented ones that are
// ordinary Portuguese and never English. The bias is conservative on purpose — a
// rule that cries wolf gets deleted, and deleting it loses the guarantee entirely.
//
// Every pattern is case-insensitive, because the real offenders are section
// headers, which are capitalized — and a case-sensitive list missed every one of
// them. That is how a rule with fifteen Portuguese patterns still passed over a
// Portuguese token file: the words it should have caught were capitalized, and the
// two it did catch were lowercase sentences further down the same file.
//
// Case-insensitivity costs nothing here. The accented forms cannot collide with
// English at all, and the unaccented ones are Portuguese spellings that English
// does not have — a language never abbreviates its own words into another
// language's vocabulary, so the two lists stay disjoint.
//
// Note that none of these words is ever spelled out in this file. A checker that
// quotes what it forbids fails on itself, which is its own kind of lesson.
const PT_IN_CODE = [
  // Accented words. English has no ã, õ, ç in code identifiers or prose.
  /\bn[ãa]o\b/i,
  /\bvoc[êe]\b/i,
  /\bc[óo]digo\b/i,
  /\bconfigura[çc][ãa]o\b/i,
  /\bvalida[çc][ãa]o\b/i,
  /\bimplementa[çc][ãa]o\b/i,
  /\bvers[ãa]o\b/i,
  /\breposit[óo]rio\b/i,
  /\bsuperf[íi]cie/i,
  /\btipografia\b/i,
  /\bespa[çc]amento\b/i,
  /\bsubt[íi]tulo\b/i,
  /\bc[óo]pias\b/i,
  /\bpalavras\b/i,
  /\bdefini[çc][õo]es\b/i,
  /\bt[íi]tulo\b/i,
  // Unaccented, but ordinary Portuguese and never English.
  /\bnunca\b/i,
  /\bedite\b/i,
  /\bignorado\b/i,
  /\bcomandos\b/i,
  /\bconcluir\b/i,
  /\brecurso\b/i,
  /\bTente novamente\b/i,
  /\bseu usu[áa]rio\b/i,
  /\balterar\b/i,
  /\barquivo\b/i,
  /\barquivos\b/i,
  // Words this repository's own tooling used to print, and therefore could regress to.
  /\bdocumentos\b/i,
  /\bn[úu]meros?\b/i,
  /\bafirma[çc][ãa]o/i,
  /\bquebrado\b/i,
  /\bfora de data\b/i,
  // The single most common word in the language, and the tail of check-docs' own
  // old success line. Both are things this repository actually printed.
  /\bque\b/i,
  /\brelativos\b/i,
  /\bresolvem\b/i,
];

const CODE_EXTENSIONS = [".ts", ".tsx", ".mjs", ".js", ".css"];

/**
 * Files whose Portuguese is the product, not a slip.
 *
 * The marketing page is sample copy for a Brazilian product: real BRL figures, a
 * São Paulo region label, and `<html lang="pt-BR">` in the root layout. Translating
 * it would change the theme's own showcase and desynchronise the lang attribute —
 * and RULE 1 has never governed UI copy shown to a Brazilian user, only the code,
 * the comments and the error strings around it.
 *
 * It is listed rather than assumed, because a general that silently exempts "the
 * pages that happen to be Portuguese" is not a rule.
 */
/**
 * The design system's own translations, plus the pt-BR sample page.
 *
 * RULE 1 governs the code, the comments and the error strings around the UI — not the
 * UI copy a Brazilian visitor reads. Those files are listed, never assumed: a general
 * that silently exempts "the pages that happen to be Portuguese" is not a rule.
 *
 * Two different reasons live in this list, which is why both are spelled out:
 *
 *   `src/app/(marketing)/page.tsx` — sample copy on a page whose `<html lang>` is
 *   `pt-BR`. Translating it would desync the lang attribute from the words on screen.
 *
 *   `matrix-terminal.strings.ts` and its E2E spec — the design system ships English
 *   *and* Portuguese strings, so the Portuguese has to live somewhere. A file the rule
 *   cannot see would mean two sources of truth for one sentence.
 *
 * Kept as a bare literal array with the reasoning above it: `tests/rules-contract`
 * parses this text to prove every entry exists, and a comment inside the brackets
 * fails that parse. The guard caught that the moment it was written, which is the
 * argument for having it.
 */
/*
 * Three different reasons live in this list, which is why they are spelled out here rather
 * than inside the brackets. The contract test in tests/rules-contract.test.mjs parses the
 * literal array bare of comment — a comment inside the brackets fails that parse. The guard
 * caught that the moment it was written, which is the argument for having it.
 *
 *  1. A design system ships pt-BR on purpose. The repository's visual identity is Matrix
 *     (matrix-terminal.strings.ts, the terminal teaser and the SPA landing sample copy) —
 *     the marketing artefacts are FOR a Brazilian audience, and translating them would
 *     desync the artefact from its reader.
 *  2. The COUNTER-EXAMPLES their own rule forbids: stacks/git.md and stacks/language.md
 *     show a Portuguese commit as the thing the rule forbids; translating the example
 *     would delete the lesson, because an English "wrong commit" teaches nothing to the
 *     Brazilian developer who will actually make it.
 *  3. The RECEIPTS: documents that quote the original Portuguese as evidence of the
 *     defect being described — the skill that learned to catch Portuguese commit messages
 *     remembers the sentence it first missed, and the history files record the Portuguese
 *     document the language law failed to see. Removing the quote would remove the proof.
 *
 * The two test files plant the very words the pattern list forbids, to prove the checker
 * catches them — a checker quoting what it forbids fails on itself. Listed, never assumed.
 */
const DELIBERATELY_NOT_ENGLISH = [
  "src/app/(marketing)/page.tsx",
  "src/App.tsx",
  "matrix-terminal.strings.ts",
  "matrix-terminal.spec.ts",
  "stacks/git.md",
  "site/scripts/render-carousel.mjs",
  "stacks/language.md",
  "SKILLS/check-rules/SKILL.md",
  "docs/CHANGELOG.md",
  "specs/history/phases/phase-11-the-audit.md",
  "tests/rules-contract.test.mjs",
  "tests/scaffold.test.mjs",
  "tests/docs.test.mjs",
];

/**
 * Matched on the tail of the path, not the whole of it, so one entry covers this
 * repository's `template/next/…`, a generated app's `…/src/…`, and a sandbox
 * copy of either. A prefix-sensitive list would silently stop applying the moment
 * the file was generated instead of authored — which is exactly where it matters.
 */
function isDeliberatelyNotEnglish(relativePath) {
  const normalized = relativePath.split(path.sep).join("/");
  return DELIBERATELY_NOT_ENGLISH.some((tail) => normalized.endsWith(tail));
}

function checkEnglish(root, { includeMarkdown = false } = {}) {
  const extensions = includeMarkdown ? [...CODE_EXTENSIONS, ".md"] : CODE_EXTENSIONS;
  walk(root, {
    extensions,
    onFile(file) {
      if (isDeliberatelyNotEnglish(rel(file))) return;
      const text = fs.readFileSync(file, "utf8");
      for (const pattern of PT_IN_CODE) {
        const match = pattern.exec(text);
        if (match) {
          const line = text.slice(0, match.index).split("\n").length;
          report("language.md §1", rel(file), `line ${line}: "${match[0]}" — English by default`);
        }
      }
    },
  });
}

/* ════════════════════════════════════════════════════════════
   RULE 2 — git.md §1: never hardcode somebody else's identity
   ════════════════════════════════════════════════════════════ */

const FOREIGN_IDENTITY = /user\.name=[^"'\s]+\s+[A-Z][a-z]+/;

function checkIdentity(root) {
  walk(root, {
    extensions: CODE_EXTENSIONS,
    onFile(file) {
      const text = fs.readFileSync(file, "utf8");
      // The library quoting its own doc comment is fine; committing with it is not.
      const lines = text.split("\n");
      lines.forEach((line, i) => {
        const isComment = /^\s*(\/\/|\*|\/\*)/.test(line);
        if (isComment) return;
        if (/user\.name=/.test(line) && FOREIGN_IDENTITY.test(line)) {
          report("git.md §1", rel(file), `line ${i + 1}: hardcoded identity in a run() argument`);
        }
      });
    },
  });
}

/* ════════════════════════════════════════════════════════════
   RULE 3 — no personal identity in the rules that ship to users
   ════════════════════════════════════════════════════════════ */

// The name is assembled from fragments so this script does not trip its own
// check when it runs against a generated app.
const AUTHOR = ["Marcelino", "Sandroni"].join(" ");

const PERSONAL = [
  new RegExp(`The (?:dev|developer) \\(${AUTHOR}\\)`, "i"),
  new RegExp(`Fixed identity.{0,20}${AUTHOR}`, "i"),
  new RegExp(`${AUTHOR.replace(".", "\\.")} <`, "i"),
];

function checkNoPersonalName(root) {
  const rulesRoot = path.join(root, "SDD");
  if (!fs.existsSync(rulesRoot)) return;
  walk(rulesRoot, {
    extensions: [".md", ".mjs", ".sh"],
    onFile(file) {
      const text = fs.readFileSync(file, "utf8");
      for (const pattern of PERSONAL) {
        if (pattern.test(text)) {
          report(
            "git.md §1 / language.md §1",
            rel(file),
            "the template's own name is hardcoded; the rules ship to every consumer",
          );
        }
      }
    },
  });
}

/* ════════════════════════════════════════════════════════════
   RULE 4 — AGENTS.md §4: never install at the root of a
   generated app. Detects the rule contradicting the layout.
   ════════════════════════════════════════════════════════════ */

function checkInstallRule(appRoot) {
  const agents = path.join(appRoot, "SDD", "AGENTS.md");
  if (!fs.existsSync(agents)) return;
  const text = fs.readFileSync(agents, "utf8");
  if (/NEVER[^.]*npm install[^.]*root/i.test(text)) {
    report(
      "AGENTS.md §4",
      rel(agents),
      "says never to install at the root, but in a generated app the root IS the project",
    );
  }
}

/* ════════════════════════════════════════════════════════════
   RULE 5 — testing.md: the pyramid must be representable
   ════════════════════════════════════════════════════════════ */

function checkTestLayout(appRoot) {
  const testing = path.join(appRoot, "SDD", "stacks", "testing.md");
  if (!fs.existsSync(testing)) return;
  const text = fs.readFileSync(testing, "utf8");
  const required = ["unit", "e2e"];
  for (const layer of required) {
    if (!fs.existsSync(path.join(appRoot, "tests", layer))) {
      report("testing.md", rel(path.join(appRoot, "tests", layer)), "the rules name this test layer");
    }
  }
  // The rule text itself must not tell the agent to run a watch-mode command
  // as if it were a gate.
  if (/npm run test:unit\b(?!.*--run|.*watch)/.test(text) && !/watch/i.test(text)) {
    report("testing.md", rel(testing), "documents a watch command without saying it is a watch");
  }
}

/* ════════════════════════════════════════════════════════════
   RULE 6 — every command the docs tell the agent to run must
   exist in package.json
   ════════════════════════════════════════════════════════════ */

function checkCommandsExist(appRoot) {
  const pkgPath = path.join(appRoot, "package.json");
  if (!fs.existsSync(pkgPath)) return;
  const appScripts = new Set(Object.keys(JSON.parse(fs.readFileSync(pkgPath, "utf8")).scripts ?? {}));

  // The rules legitimately mention the CLI repo's own scripts too (the guard
  // that checks the rules is one of them). A command is only wrong if it
  // exists in NEITHER package.
  const cliScripts = new Set(
    Object.keys(JSON.parse(fs.readFileSync(path.join(PKG_ROOT, "package.json"), "utf8")).scripts ?? {}),
  );

  const docs = ["AGENTS.md", "specs/PLAN.md", "specs/tasks/TASK_TEMPLATE.md"];
  for (const doc of docs) {
    const full = path.join(appRoot, "SDD", doc);
    if (!fs.existsSync(full)) continue;
    const text = fs.readFileSync(full, "utf8");
    for (const match of text.matchAll(/npm run ([\w:-]+)/g)) {
      const script = match[1];
      if (!appScripts.has(script) && !cliScripts.has(script)) {
        report(
          "AGENTS.md §4",
          rel(full),
          `runs "npm run ${script}" but no package.json in this project defines it`,
        );
      }
    }
  }
}

/* ════════════════════════════════════════════════════════════
   RULE 8 — PRODUCT.md §"What we deliberately do NOT deliver":
   the app ships the gates it claims to ship, and says so.

   This template deliberately does NOT deliver turnkey CI/CD. That is a
   decision, not an omission, and a decision that is invisible in the generated
   app is indistinguishable from forgetting.

   So the generated app must:
     • run every gate the rules tell an agent to run — a rule naming a command
       that does not exist is a rule the agent cannot obey
     • say in its own README that it has no CI, and where the rules for it are

   The second half is the one that matters. The gates are in package.json
   whether or not anyone runs them; the README is what makes the absence a
   choice instead of a gap.
   ════════════════════════════════════════════════════════════ */

const REQUIRED_APP_SCRIPTS = ["typecheck", "lint", "test", "build"];

function checkAppIsShippable(appRoot) {
  const pkgPath = path.join(appRoot, "package.json");
  if (!fs.existsSync(pkgPath)) return;

  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const scripts = Object.keys(pkg.scripts ?? {});

  for (const script of REQUIRED_APP_SCRIPTS) {
    if (!scripts.includes(script)) {
      report(
        "PRODUCT.md §what we do NOT deliver",
        rel(pkgPath),
        `has no "${script}" script. The rules tell an agent to run it before ` +
          `every commit, so without it the first instruction is already ` +
          `unobeyable.`,
      );
    }
  }

  // The absence of CI must be stated, or it reads as an oversight.
  const readme = path.join(appRoot, "README.md");
  if (!fs.existsSync(readme)) return;

  const text = fs.readFileSync(readme, "utf8");
  const mentionsCI = /GitHub Actions|\.github\/workflows|workflow/i.test(text);
  if (!mentionsCI) {
    report(
      "PRODUCT.md §what we do NOT deliver",
      rel(readme),
      "does not mention CI at all. This template ships no workflow on purpose; " +
        "the generated app should say so and point at SDD/stacks/ci.md, or the " +
        "absence reads like an oversight rather than a decision.",
    );
  }
}

/* ════════════════════════════════════════════════════════════
   RULE 7 — DESIGN.md and the tokens must agree
   ════════════════════════════════════════════════════════════ */

const HEX = /#[0-9a-fA-F]{6}/g;

/**
 * RULE 7 — DESIGN.md and the tokens must agree.
 *
 * The token file moved out of `template/next/src/app/globals.css` and into
 * `themes/carbon/tokens.css`, so every template imports one design instead of
 * each carrying its own copy.
 *
 * That move nearly made this rule vacuous, and that is the part worth recording:
 * the rule compares two files by looking for tokens in one of them, so pointing it
 * at a file with no tokens produces **zero findings and a green run**. It would
 * have kept passing while proving nothing — the exact failure phase 10 called out
 * about a fact check with no target.
 *
 * So it now refuses to pass without having read something. A guard that cannot
 * report "I checked nothing" is a guard that cannot lie by omission.
 */
function checkTokensAgree(repoRoot) {
  const designPath = path.join(repoRoot, "DESIGN.md");
  const cssPath = path.join(repoRoot, "themes", DEFAULT_THEME, "tokens.css");

  if (!fs.existsSync(designPath)) return;
  if (!fs.existsSync(cssPath)) {
    report(
      "DESIGN.md §2",
      rel(cssPath),
      "the token file does not exist. Every template imports it; without it the design " +
        "system is prose with nothing behind it.",
    );
    return;
  }

  const design = new Map();
  for (const line of fs.readFileSync(designPath, "utf8").split("\n")) {
    const match = /^\|\s*`([a-z-]+)`\s*\|\s*`(#[0-9A-F]{6})`/i.exec(line);
    if (match) design.set(match[1], match[2].toLowerCase());
  }

  const css = fs.readFileSync(cssPath, "utf8");

    // The @theme block ONLY. The token file also carries [data-theme="…"]
    // blocks that restate every colour in another palette, and matching the
    // whole file would compare DESIGN.md against whichever theme happens to
    // be last in the file — a red run that says nothing true. DESIGN.md §2
    // documents the default tokens; those live in @theme.
    const themeMatch = /@theme\s*\{([\s\S]*?)\n\}/.exec(css);
    const cssTokensSource = themeMatch ? themeMatch[1] : css;

    const fromCss = new Map();
    for (const match of cssTokensSource.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})/g)) {
      fromCss.set(match[1], match[2].toLowerCase());
    }

  // The degenerate state, refused: no tokens read means nothing was compared.
  if (fromCss.size === 0) {
    report(
      "DESIGN.md §2",
      rel(cssPath),
      `read zero colour tokens, so this rule compared nothing and would pass forever. ` +
        `The token file is expected to declare --color-* inside an @theme block.`,
    );
    return;
  }
  if (design.size === 0) {
    report(
      "DESIGN.md §2",
      rel(designPath),
      "read zero documented tokens, so this rule compared nothing and would pass forever.",
    );
    return;
  }

  // The token names are not identical between the two files by design, so only
  // compare the ones whose name matches exactly — a mismatch there is a typo.
  for (const [name, value] of fromCss) {
    if (!design.has(name)) continue;
    if (design.get(name) !== value) {
      report(
        "DESIGN.md §2",
        rel(cssPath),
        `--color-${name} is ${value} but DESIGN.md documents ${design.get(name)}`,
      );
    }
  }

  console.log(`  (RULE 7 compared ${fromCss.size} tokens against ${design.size} documented)`);
}


/* ════════════════════════════════════════════════════════════
   RUN
   ════════════════════════════════════════════════════════════ */

const target = process.argv[2] ? path.resolve(process.argv[2]) : PKG_ROOT;
const isGeneratedApp = fs.existsSync(path.join(target, "SDD", "AGENTS.md"));

// The library and its template source: English, no personal identity.
//
// `template/next/src` is walked HERE, unconditionally, and that line is the whole
// point. RULE 1 used to run only inside the `isGeneratedApp` branch, so the only
// code a consumer ever receives — the template — was the one place the English law
// was never applied. CI invokes this script with no argument, so the branch that
// skipped it was the branch that always ran.
checkEnglish(path.join(PKG_ROOT, "lib"));
checkEnglish(path.join(PKG_ROOT, "bin"));
checkEnglish(path.join(PKG_ROOT, "SKILLS"));
checkEnglish(path.join(PKG_ROOT, "template", "next", "src"));
checkEnglish(path.join(PKG_ROOT, "template", "next", "tests"), { includeMarkdown: false });

// The repository's own DOCUMENTS, markdown included.
//
// RULE 1 used to stop one directory layer above where the drift actually
// lived: `.md` was never scanned in repository mode, so `docs/CHANGELOG.md`
// was written entirely in Portuguese for months while every gate was green —
// and CI cited the language check as proof the repository obeyed its own law.
// A guard that only catches what it was written against is worse than no
// guard, because it gets quoted as evidence.
//
// The generated apps are NOT scanned for this: their copy is asserted in
// the `isGeneratedApp` branch below, against the same rules the template
// source already passed. Scanning both here and there is the duplication
// this file exists to remove.
checkEnglish(PKG_ROOT, { includeMarkdown: true });
checkIdentity(PKG_ROOT);
checkTokensAgree(PKG_ROOT);

if (isGeneratedApp) {
  // A generated app: the template must obey the rules it ships.
  checkEnglish(path.join(target, "src"));
  checkEnglish(path.join(target, "tests"), { includeMarkdown: false });
  checkNoPersonalName(target);
  checkInstallRule(target);
  checkTestLayout(target);
  checkCommandsExist(target);
  checkAppIsShippable(target);
} else {
  // This repository: the rules themselves must not carry the author's name.
  checkNoPersonalName(PKG_ROOT);
}

if (findings.length === 0) {
  console.log("✓ check-rules: no violation found.");
  process.exit(0);
}

const byRule = new Map();
for (const finding of findings) {
  if (!byRule.has(finding.rule)) byRule.set(finding.rule, []);
  byRule.get(finding.rule).push(finding);
}

console.error(`✖ check-rules: ${findings.length} violation(s).\n`);
for (const [rule, items] of byRule) {
  console.error(`  ${rule}`);
  for (const item of items) {
    console.error(`    ${item.file} — ${item.message}`);
  }
  console.error("");
}
process.exit(1);
