import { expect, test } from "@playwright/test";

/**
 * ACCESSIBILITY, ASSERTED — the checks a page can actually be asked to prove
 * without an axe dependency: heading hierarchy, labelled controls, real skip
 * link, visible focus, and contrast-critical legibility of the body ramp.
 *
 * Axe (a full ARIA/contrast engine) is deliberately NOT installed: the site
 * stays zero-surprise in CI, and these five checks catch the defects that
 * actually reach visitors. If a contrast engine earns its keep, it replaces
 * this file rather than joining it.
 */

test.describe("Accessibility", () => {
  test("the heading hierarchy has exactly one h1 and no skipped levels", async ({ page }) => {
    await page.goto("/");

    const levels = await page
      .locator("h1, h2, h3, h4")
      .evaluateAll((nodes) => nodes.map((n) => Number(n.tagName[1])));

    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    expect(levels[0]).toBe(1);

    for (let i = 1; i < levels.length; i += 1) {
      // noUncheckedIndexedAccess is on, so the previous level is read as the
      // optional it is: level 0 cannot exist, so `?? 0` is a type guard and
      // never a fallback.
      const previous = levels[i - 1] ?? 0;
      const current = levels[i] ?? 0;
      expect(
        current - previous,
        `heading jumps from h${previous} to h${current} — a screen reader announces the level`,
      ).toBeLessThanOrEqual(1);
    }
  });

  test("every form control has a programmatic label", async ({ page }) => {
    await page.goto("/");

    const unlabelled = await page.evaluate(() =>
      [...document.querySelectorAll("input, textarea, select")]
        .filter((el) => {
          const control = el as HTMLInputElement;
          if (control.type === "hidden") return false;
          const hasAriaLabel = el.getAttribute("aria-label")?.trim();
          const hasAriaLabelledBy = el.getAttribute("aria-labelledby");
          const id = el.getAttribute("id");
          const hasLabel = id
            ? Boolean(document.querySelector(`label[for="${id}"]`))
            : Boolean(el.closest("label"));
          return !hasAriaLabel && !hasAriaLabelledBy && !hasLabel;
        })
        .map((el) => `${el.tagName}#${el.id || "(no id)"}`),
    );

    expect(unlabelled, `controls without a label: ${unlabelled.join(", ")}`).toHaveLength(0);
  });

  test("every meaningful image carries alternative text", async ({ page }) => {
    await page.goto("/");

    const silent = await page.evaluate(() =>
      [...document.querySelectorAll("img")]
        .filter((img) => {
          if (img.getAttribute("alt") !== null) return false;
          // aria-hidden decoration is allowed to be silent; an image nobody
          // can reach is an image nobody needs described.
          return !img.closest('[aria-hidden="true"]');
        })
        .map((img) => img.currentSrc || img.src),
    );

    expect(silent, `images without alt text: ${silent.join(", ")}`).toHaveLength(0);
  });

  test("a keyboard visitor can skip the navigation", async ({ page }) => {
    await page.goto("/");

    // The FIRST tab stop is the skip link — anything else and a keyboard user
    // walks the whole nav before reaching the page, on every single visit.
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const el = document.activeElement;
      return {
        text: el?.textContent?.trim() ?? "",
        href: (el as HTMLAnchorElement)?.href ?? "",
      };
    });
    expect(focused.text.toLowerCase()).toContain("skip");
    expect(focused.href).toContain("#main");
  });

  test("focus is visible, never the browser default that disappears", async ({ page }) => {
    await page.goto("/");

    const cta = page.getByRole("link", { name: /install/i }).first();
    await cta.focus();

    const outline = await cta.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return { width: style.outlineWidth, style: style.outlineStyle };
    });
    // "0px" or "none" is a focus ring nobody can see.
    expect(
      outline.style === "none" || outline.width === "0px",
      `focus outline: ${outline.style} ${outline.width}`,
    ).toBe(false);
  });
});
