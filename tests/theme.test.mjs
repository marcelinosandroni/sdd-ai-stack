import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_THEME,
  TEMPLATES,
  TEMPLATE_SIGNATURE_DESTINATION,
  TEMPLATE_THEME_ASSET_DESTINATION,
  TEMPLATE_THEME_DESTINATIONS,
  THEME_ASSETS,
  THEME_DIR,
  THEME_SIGNATURE_ASSETS,
} from "../lib/constants.mjs";
import { scaffold } from "../lib/scaffold.mjs";

const REPO_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const CANONICAL = path.join(REPO_ROOT, THEME_DIR, DEFAULT_THEME, "tokens.css");

/**
 * The theme had to become a file rather than stay a block inside
 * `template/next/src/app/globals.css`, because "the design system can be reused by
 * another stack" was a claim with no artifact behind it. Now it is an artifact — and
 * an artifact that exists in two places is a rot risk, so this file asserts the two
 * are byte-identical.
 *
 * The copy inside each template is not a stylistic preference. Turbopack refuses an
 * `@import` that leaves the project root:
 *
 *   FileSystemPath("").join("../../themes/carbon/tokens.css") leaves the filesystem root
 *
 * So the tokens must physically live inside the app, and the only way to keep one
 * source of truth is to copy them and watch the copies.
 */

function readCanonical() {
  return fs.readFileSync(CANONICAL, "utf8");
}

test("the canonical theme exists and is not empty", () => {
  assert.ok(
    fs.existsSync(CANONICAL),
    `${CANONICAL} does not exist. The theme is the one thing in this package that ` +
      `belongs to its author rather than to a stack; if it lives only inside a ` +
      `template, a second template cannot use it and DESIGN.md is prose.`,
  );

  const css = readCanonical();
  assert.match(css, /@theme\s*\{/, "the token file must declare an @theme block");
  assert.match(
    css,
    /--color-[a-z-]+:\s*#[0-9a-fA-F]{6}/,
    "the token file declares no colour, so `check-rules` RULE 7 has nothing to compare",
  );
});

test("every template carries a byte-identical copy of the canonical theme", () => {
  const canonical = readCanonical();

  for (const template of TEMPLATES) {
    for (const rel of TEMPLATE_THEME_DESTINATIONS) {
      const copy = path.join(REPO_ROOT, "template", template, rel);
      assert.ok(fs.existsSync(copy), `template/${template} has no ${rel}`);

      assert.equal(
        fs.readFileSync(copy, "utf8"),
        canonical,
        `template/${template}/${rel} has drifted from ${THEME_DIR}/${DEFAULT_THEME}/tokens.css. ` +
          `Copy the canonical file over it — do not edit the copy.`,
      );
    }
  }
});

test("every template imports its theme copy, so the tokens are actually applied", () => {
  for (const template of TEMPLATES) {
    const css = path.join(REPO_ROOT, "template", template, "src", "app", "globals.css");
    assert.ok(fs.existsSync(css), `template/${template} has no src/app/globals.css`);

    const text = fs.readFileSync(css, "utf8");
    for (const rel of TEMPLATE_THEME_DESTINATIONS) {
      const specifier = `./${rel.replace(/^src\/app\//, "")}`;
      assert.match(
        text,
        new RegExp(`@import\\s+"${specifier.replace(/\./g, "\\.")}"`),
        `template/${template}/src/app/globals.css does not @import "${specifier}". ` +
          `A theme file that nothing imports is a file the design system does not have.`,
      );
    }

    // The tokens must not also live inline, which would make the imported copy a
    // decoration and give two answers to "what is the primary colour".
    assert.doesNotMatch(
      text,
      /@theme\s*\{/,
      `template/${template}/src/app/globals.css still declares @theme inline. ` +
        `The tokens belong in the theme file; leaving them here makes the copy decorative.`,
    );
  }
});

test("a generated app receives the canonical theme, not the template's copy", () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), "sdd-theme-"));
  try {
    scaffold({ target, template: "next", install: false, git: false, log: () => {} });

    for (const rel of TEMPLATE_THEME_DESTINATIONS) {
      assert.equal(
        fs.readFileSync(path.join(target, rel), "utf8"),
        readCanonical(),
        `the generated app's ${rel} is not the canonical theme`,
      );
    }
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test("the theme ships in the package, or it cannot be reused", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8"));
  const files = pkg.files ?? [];

  assert.ok(
    files.some((glob) => glob === THEME_DIR || glob.startsWith(`${THEME_DIR}/`)),
    `package.json "files" does not include ${THEME_DIR}/. The theme would exist in the ` +
      `repository and not in the published package, which is the same claim as before, ` +
      `just with better formatting.`,
  );
});

/**
 * The theme's component copies, guarded the same way its tokens are.
 *
 * `tokens.css` needed a byte-identical guard because the bundler refuses an `@import`
 * that leaves the project root. The Matrix opener needs the same thing for the same
 * reason — templates are standalone apps and cannot import from the package — and it
 * needs it more urgently, because a drifted *component* does not fail a build. A copy
 * two versions behind still compiles, still lints, still passes every test, and every
 * app quietly gets a different opener than the design system documents.
 */
// The DEFAULT_THEME constant, not a literal: a theme rename must move this
// test with it, and a literal here is how a rename leaves a red suite behind.
const ASSET_SOURCE = path.join(REPO_ROOT, THEME_DIR, DEFAULT_THEME, "terminal");

test("every template carries a byte-identical copy of the Matrix opener", () => {
  for (const template of TEMPLATES) {
    for (const file of THEME_ASSETS) {
      const canonical = path.join(ASSET_SOURCE, file);
      const copy = path.join(REPO_ROOT, "template", template, TEMPLATE_THEME_ASSET_DESTINATION, file);

      assert.ok(fs.existsSync(canonical), `${THEME_DIR}/matrix/terminal/${file} does not exist`);
      assert.ok(
        fs.existsSync(copy),
        `template/${template} has no ${TEMPLATE_THEME_ASSET_DESTINATION}/${file}. ` +
          `Copy the canonical file over it — do not edit the copy.`,
      );

      assert.equal(
        fs.readFileSync(copy, "utf8"),
        fs.readFileSync(canonical, "utf8"),
        `template/${template}/${TEMPLATE_THEME_ASSET_DESTINATION}/${file} has drifted from ` +
          `the canonical file. A component copy that drifts does not fail the build — it ` +
          `just means every app gets a different design system.`,
      );
    }
  }
});

test("the Matrix opener ships in the package", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8"));
  assert.ok(
    (pkg.files ?? []).some((glob) => glob === THEME_DIR),
    `package.json "files" must include ${THEME_DIR}/ for the opener to reach a consumer.`,
  );

  // Every declared asset must exist, or the constant is a promise about nothing.
  const missing = THEME_ASSETS.filter((file) => !fs.existsSync(path.join(ASSET_SOURCE, file)));
  assert.deepEqual(missing, [], `THEME_ASSETS names files that do not exist: ${missing.join(", ")}`);
});

test("a generated app receives the canonical opener, not the template's copy", () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), "sdd-opener-"));
  try {
    scaffold({ target, template: "spa", install: false, git: false, log: () => {} });

    for (const file of THEME_ASSETS) {
      assert.equal(
        fs.readFileSync(path.join(target, TEMPLATE_THEME_ASSET_DESTINATION, file), "utf8"),
        fs.readFileSync(path.join(ASSET_SOURCE, file), "utf8"),
        `the generated app's ${file} is not the canonical opener`,
      );
    }
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});
/* ── the theme blocks: completeness, not appearance ───────────────────────
 *
 * Two palettes ship in one file, switched by overriding the custom
 * properties under [data-theme]. A theme that omits a token does NOT fail to
 * load: it inherits the value from the previous theme and the page renders
 * ~95% correct, which is much harder to notice than an obviously broken
 * page. So the invariant is asserted against the CSS source itself — every
 * block restates EVERY colour token, and no block resolves a token it was
 * supposed to define. The same contract the portfolio's theme test guards.
 */
test("every [data-theme] block restates every colour token of @theme", () => {
  const css = fs.readFileSync(CANONICAL, "utf8");
  const themeBlock = /@theme\s*\{([\s\S]*?)\n\}/.exec(css);
  assert.ok(themeBlock, "the canonical theme declares no @theme block");
  const base = [...new Set([...themeBlock[1].matchAll(/(--color-[a-z0-9-]+):/g)].map((m) => m[1]))];
  assert.ok(base.length > 25, `only ${base.length} base colour tokens found — the assertion would be vacuous`);

  const blocks = new Map();
  for (const match of css.matchAll(/\[data-theme="([a-z0-9-]+)"\]\s*\{([^}]*)\}/g)) {
    blocks.set(match[1], match[2]);
  }
  assert.ok(blocks.size >= 2, `expected at least two themes to switch between, found ${blocks.size}`);

  // The default (DEFAULT_THEME) is restated as a block, so a reviewer compares
  // themes against themes instead of a block against @theme.
  assert.ok(blocks.has(DEFAULT_THEME), `the default theme "${DEFAULT_THEME}" has no [data-theme] block`);

  for (const [id, body] of blocks) {
    const defined = new Set([...body.matchAll(/(--color-[a-z0-9-]+):/g)].map((m) => m[1]));
    const missing = base.filter((token) => !defined.has(token));
    assert.deepEqual(
      missing,
      [],
      `theme "${id}" would silently inherit ${missing.length} token(s): ${missing.join(", ")}`,
    );

    for (const value of [...body.matchAll(/--color-[a-z0-9-]+:\s*([^;]+);/g)].map((m) => m[1].trim())) {
      assert.doesNotMatch(value, /^var\(/, `theme "${id}" resolves a token instead of defining it`);
      assert.doesNotMatch(value.toLowerCase(), /^(todo|tbd|xxx+|changeme|placeholder|lorem ipsum|fixme|\?+)$/);
    }
  }
});

/* ── the signature effects, guarded the same way ─────────────────────────── */

const SIGNATURE_SOURCE = path.join(REPO_ROOT, THEME_DIR, DEFAULT_THEME, "signature");

test("the signature ships in the package, byte-identical, in both templates", () => {
  for (const template of TEMPLATES) {
    for (const file of THEME_SIGNATURE_ASSETS) {
      const canonical = path.join(SIGNATURE_SOURCE, file);
      const copy = path.join(
        REPO_ROOT,
        "template",
        template,
        TEMPLATE_SIGNATURE_DESTINATION,
        file,
      );
      assert.ok(fs.existsSync(canonical), `${THEME_DIR}/${DEFAULT_THEME}/signature/${file} does not exist`);
      assert.ok(
        fs.existsSync(copy),
        `template/${template} has no ${TEMPLATE_SIGNATURE_DESTINATION}/${file}`,
      );
      assert.equal(
        fs.readFileSync(copy, "utf8"),
        fs.readFileSync(canonical, "utf8"),
        `template/${template}/${TEMPLATE_SIGNATURE_DESTINATION}/${file} drifted from the canonical file`,
      );
    }
  }
});

test("the signature is opt-in: no template imports the boot rain", () => {
  // A design system that turns its own special effects on by default is a
  // costume, not a system. The files are shipped so the effect is one import
  // away; mounting it must be a decision a developer makes on purpose.
  for (const template of TEMPLATES) {
    const src = path.join(REPO_ROOT, "template", template, "src");
    if (!fs.existsSync(src)) continue;
    for (const entry of fs.readdirSync(src, { withFileTypes: true, recursive: true })) {
      if (!entry.isFile()) continue;
      if (!/\.(tsx?|css)$/.test(entry.name)) continue;
      // The signature's own folder is excluded, or the check trips over the
      // files it exists to guard.
      if (path.join(entry.parentPath, entry.name).includes(path.sep + "signature" + path.sep)) continue;
      const text = fs.readFileSync(path.join(entry.parentPath, entry.name), "utf8");
      assert.doesNotMatch(
        text,
        /matrix-rain/,
        `${template}: src/${path.basename(entry.parentPath)}/${entry.name} references the boot rain — the signature is opt-in`,
      );
    }
  }
});
