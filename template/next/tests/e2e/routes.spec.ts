import { expect, test } from "@playwright/test";

test.describe("Public landing", () => {
  test("renders hero, stat cards and stack chips", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // Asserted by the card's *label*, not its value. A value like "R$ 24M" was here
    // once, and it made this test a second source of truth for the sample content:
    // editing the page copy broke a test that was supposed to be about layout. The
    // layout is what E2E is good at.
    await expect(page.getByText("Usuários ativos")).toBeVisible();
    await expect(page.getByText("99,98%")).toBeVisible();
    await expect(page.getByText("Next.js 16")).toBeVisible();
    await expect(page.getByText("Tecnologia em produção")).toBeVisible();
  });

  test("answers 200 at the root", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
  });
});

test.describe("App area", () => {
  test("renders the app shell", async ({ page }) => {
    await page.goto("/app");

    await expect(page.getByRole("heading", { name: "App" })).toBeVisible();
    await expect(page.getByRole("link", { name: "App" })).toBeVisible();
  });
});

test.describe("Theme", () => {
  // The design system ships two palettes in one token file, switched by a
  // data-theme attribute the boot script restores before the first paint. The
  // contract that matters: cycling works, the choice survives a reload, and
  // an unknown stored value falls back instead of leaving the page bare.
  test("cycles both themes and keeps the choice across a reload", async ({ page }) => {
    await page.goto("/");

    // No storage yet: the page renders the default palette with no attribute.
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);

    const switcher = page.getByRole("button", { name: /switch theme/i });
    await switcher.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "phosphor");

    // The boot script restored it BEFORE the first paint — no flash of the
    // other palette. The boot is a served file, not inline HTML, so the
    // assertion is on the file itself: it must be served, and it must read
    // the same storage key the switcher writes.
    const boot = await page.request.get("/theme-init.js");
    expect(boot.status()).toBe(200);
    expect(await boot.text()).toContain("sdd:theme:v1");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "phosphor");

    await page.getByRole("button", { name: /switch theme/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "carbon");
  });

  test("an unknown stored theme falls back to the default", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.localStorage.setItem("sdd:theme:v1", "nonsense"));
    await page.reload();
    // "nonsense" is rejected by the boot script, so the page renders the
    // default palette — the attribute stays absent rather than becoming garbage.
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
  });
});

test.describe("App identity", () => {
  // The generated app used to ship with no public/ directory at all: no
  // favicon, no apple-touch-icon, no manifest — the browser showed a default
  // globe on a tab the developer would keep open all day, and the app was not
  // installable. A first glance is the whole first impression of a product.
  test("links the icons and the manifest, and every asset answers 200", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator('link[rel="icon"]').first()).toHaveAttribute(
      "href",
      /favicon-32\.png|icon\.svg/,
    );
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
    await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);

    for (const asset of [
      "/favicon-32.png",
      "/apple-touch-icon.png",
      "/icon-192.png",
      "/icon-512.png",
      "/icon.svg",
      "/manifest.webmanifest",
    ]) {
      const response = await page.request.get(asset);
      expect(response.status(), `${asset} must be served — the layout links it`).toBe(
        200,
      );
    }
  });
});

test.describe("Errors", () => {
  test("404 returns the not-found page", async ({ page }) => {
    const response = await page.goto("/route-that-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByText("Resource not found")).toBeVisible();
  });
});
