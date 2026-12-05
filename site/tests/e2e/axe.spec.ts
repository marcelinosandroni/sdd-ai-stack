import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// An independent judge. Our own specs assert what we decided to assert;
// axe-core runs rules nobody in this repository wrote, against the real
// built page. A landing that fails axe is not a delivery — the gate that
// only checks its own homework tells nobody anything.
test("axe finds no violation on the landing", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).analyze();

  const summary = results.violations.map(
    (violation) =>
      `${violation.id} (${violation.impact ?? "unknown"}): ${violation.nodes.length} node(s) — ` +
      `first: ${violation.nodes[0]?.html?.slice(0, 120) ?? "n/a"}`,
  );

  expect(
    summary,
    `axe-core violations on the landing:\n${summary.join("\n") || "none"}`,
  ).toHaveLength(0);
});
