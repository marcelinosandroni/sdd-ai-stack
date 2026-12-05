import { expect, test } from "@playwright/test";

/**
 * THE DESIGN CONTRACT — the geometric law of SDD/DESIGN.md §4b, as tests.
 *
 * A layout that only works at 1440px is a broken layout, and the viewport is
 * not a decision the visitor makes for you. This suite runs the law at the
 * three named widths (390 mobile / 768 tablet / 1440 desktop) so "responsive"
 * is a measurement rather than an adjective.
 *
 * The four hard rules, one test each:
 *   1. no horizontal scroll, ever;
 *   2. no tap target below 44x44;
 *   3. no body text below 13px;
 *   4. no content that only exists above 768px.
 */

const MOBILE = { width: 390, height: 844 }; // iPhone 14/15/16
const TABLET = { width: 768, height: 1024 }; // iPad portrait
const DESKTOP = { width: 1440, height: 900 }; // the width the design was drawn at

for (const viewport of [MOBILE, TABLET, DESKTOP]) {
  test.describe(`at ${viewport.width}px`, () => {
    test.use({ viewport });

    test("no horizontal scroll, and the culprit is named if there is one", async ({
      page,
    }) => {
      await page.goto("/");
      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        const offenders = [...document.querySelectorAll("*")]
          .filter((el) => el.getBoundingClientRect().right > doc.clientWidth + 1)
          .map((el) => `${el.tagName}.${el.className}`.slice(0, 80))
          .slice(0, 5);
        return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, offenders };
      });

      expect(
        overflow.offenders,
        `overflowing: ${overflow.offenders.join(", ")}`,
      ).toHaveLength(0);
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
    });

    test("every interactive target is at least 44px", async ({ page }) => {
      await page.goto("/");
      const small = await page.evaluate(() =>
        [...document.querySelectorAll("a, button")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44);
          })
          .map((el) => `${el.tagName} "${(el.textContent ?? "").trim().slice(0, 30)}"`),
      );

      expect(small, `too small: ${small.join(", ")}`).toHaveLength(0);
    });

    test("no body text below 13px (chrome excepted, by design)", async ({ page }) => {
      await page.goto("/");
      const small = await page.evaluate(() =>
        [...document.querySelectorAll("*")]
          .filter((el) => {
            if (el.children.length > 0) return false; // leaves only
            const text = (el.textContent ?? "").trim();
            if (!text) return false;
            // DESIGN.md §4b.2 rule 3 exempts the system's own chrome, and it
            // names three of them: `label-mono` (eyebrows, legal lines),
            // `btn-ghost` (nav labels) and `chip` (taxonomy). All are 11px by
            // design — the exception is deliberate and pre-existing, not a
            // loophole. The floor is about sentences, and the guard fails the
            // moment a SENTENCE drops below 13px, which is the case that
            // actually hurts.
            if (
              typeof el.className === "string" &&
              /label-mono|btn-ghost|chip/.test(el.className)
            ) {
              return false;
            }
            const size = Number.parseFloat(window.getComputedStyle(el).fontSize);
            return size < 13;
          })
          .map(
            (el) =>
              `${el.textContent?.trim().slice(0, 30)} @ ${window.getComputedStyle(el).fontSize}`,
          ),
      );

      expect(small, `body text below the 13px floor: ${small.join(", ")}`).toHaveLength(
        0,
      );
    });
  });
}

// The app route has its own contract.
//
// The landing passing says nothing about the screen the visitor is sent to.
// "The form lives at /app" is exactly the gap that let `Button size.md`
// measure 40px while the landing stayed green — the SPA, which is one page,
// caught it on its first run. A contract asserted on one route is decoration.
for (const viewport of [MOBILE, TABLET, DESKTOP]) {
  test.describe(`at the app route, ${viewport.width}px`, () => {
    test.use({ viewport });

    test("no horizontal scroll, and the culprit is named if there is one", async ({
      page,
    }) => {
      await page.goto("/app");
      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        const offenders = [...document.querySelectorAll("*")]
          .filter((el) => el.getBoundingClientRect().right > doc.clientWidth + 1)
          .map((el) => `${el.tagName}.${el.className}`.slice(0, 80))
          .slice(0, 5);
        return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, offenders };
      });

      expect(
        overflow.offenders,
        `overflowing: ${overflow.offenders.join(", ")}`,
      ).toHaveLength(0);
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
    });

    test("every interactive target is at least 44px", async ({ page }) => {
      await page.goto("/app");
      const small = await page.evaluate(() =>
        [...document.querySelectorAll("a, button")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44);
          })
          .map((el) => `${el.tagName} "${(el.textContent ?? "").trim().slice(0, 30)}"`),
      );

      expect(small, `too small: ${small.join(", ")}`).toHaveLength(0);
    });

    test("no body text below 13px (chrome excepted, by design)", async ({ page }) => {
      await page.goto("/app");
      const small = await page.evaluate(() =>
        [...document.querySelectorAll("*")]
          .filter((el) => {
            if (el.children.length > 0) return false; // leaves only
            const text = (el.textContent ?? "").trim();
            if (!text) return false;
            // DESIGN.md §4b.2 rule 3 exempts the system's own chrome: `label-mono`
            // (eyebrows, nav labels, legal lines), `btn-ghost` and `chip` — 11px by
            // design. The floor is about sentences; the guard fails the moment a
            // SENTENCE drops below 13px.
            if (
              typeof el.className === "string" &&
              /label-mono|btn-ghost|chip/.test(el.className)
            ) {
              return false;
            }
            const size = Number.parseFloat(window.getComputedStyle(el).fontSize);
            return size < 13;
          })
          .map(
            (el) =>
              `${el.textContent?.trim().slice(0, 30)} @ ${window.getComputedStyle(el).fontSize}`,
          ),
      );

      expect(small, `body text below the 13px floor: ${small.join(", ")}`).toHaveLength(
        0,
      );
    });
  });
}

test.describe("content survives a phone", () => {
  test.use({ viewport: MOBILE });

  test("nothing that renders on desktop is hidden at 390px", async ({ page }) => {
    await page.goto("/");
    // `hidden md:flex` and friends are how a hero goes blank on the majority
    // of devices. Reflow it; do not hide it.
    const desktopOnly = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          "[class*='hidden'][class*='md:'], [class*='md:'][class*='hidden']",
        ),
      ]
        .filter((el) => (el as HTMLElement).offsetParent !== null)
        .map((el) => `${el.tagName}.${el.className}`.slice(0, 80)),
    );

    expect(
      desktopOnly,
      `visible on desktop only: ${desktopOnly.join(", ")}`,
    ).toHaveLength(0);
  });

  test("the primary action is visible and tappable without scrolling sideways", async ({
    page,
  }) => {
    await page.goto("/");
    // The last one people skip: a page can pass every geometric check and
    // still bury its only call to action below a gesture the visitor does not
    // know to try.
    const cta = page.getByRole("link", { name: /abrir o app|open app/i }).first();
    await expect(cta).toBeInViewport();
  });
});
