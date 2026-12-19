import { test, expect } from "./test";

test.describe("Responsive Layout", () => {
  test.describe("mobile viewport", () => {
    test.use({ viewport: { width: 375, height: 667 } });

    test("mobile menu button is visible", async ({ page }) => {
      await page.goto("/");
      const menuBtn = page.locator("#mobile-menu-btn");
      await expect(menuBtn).toBeVisible();
    });

    test("desktop nav links are hidden on mobile", async ({ page }) => {
      await page.goto("/");
      // The desktop nav container should be hidden
      const desktopNav = page.locator("nav .hidden.md\\:flex");
      await expect(desktopNav).toBeHidden();
    });

    test("mobile menu opens and closes", async ({ page }) => {
      await page.goto("/");
      const menuBtn = page.locator("#mobile-menu-btn");
      const mobileMenu = page.locator("#mobile-menu");

      // Menu should start hidden
      await expect(mobileMenu).toBeHidden();

      // Open menu
      await menuBtn.click();
      await expect(mobileMenu).toBeVisible();

      // Close menu
      await menuBtn.click();
      await expect(mobileMenu).toBeHidden();
    });

    for (const path of ["/", "/faq", "/sponsor", "/code-of-conduct", "/2026"]) {
      test(`${path}: once scrolled, a bar sits behind the menu button so text can't run into it`, async ({ page }) => {
        await page.goto(path);
        const bar = page.locator("#menu-bar-backdrop");
        await expect(bar).toBeHidden();

        await page.evaluate(() => window.scrollTo(0, 600));
        await expect(bar).toBeVisible();
        await expect(bar).toHaveCSS("opacity", "1");

        // Just left of the button, the bar covers whatever text is scrolling underneath
        const btn = (await page.locator("#mobile-menu-btn").boundingBox())!;
        const hit = await page.evaluate(
          ([x, y]) => document.elementFromPoint(x, y)?.id,
          [btn.x - 8, btn.y + btn.height / 2]
        );
        expect(hit).toBe("menu-bar-backdrop");
        const barBox = (await bar.boundingBox())!;
        expect(barBox.y + barBox.height).toBeGreaterThan(btn.y + btn.height);

        // The open menu still covers the bar
        await page.locator("#mobile-menu-btn").click();
        const linkHit = await page.evaluate(() => document.elementFromPoint(40, 40)?.closest("#mobile-menu") !== null);
        expect(linkHit).toBe(true);
      });
    }

    test("in-page links land below the bar", async ({ page }) => {
      await page.goto("/");
      await page.locator("#mobile-menu-btn").click();
      await page.locator("#mobile-menu").getByRole("link", { name: "Speakers", exact: true }).click();
      const bar = page.locator("#menu-bar-backdrop");
      await expect(bar).toBeVisible();
      const heading = page.locator("#speakers h2");
      await expect
        .poll(async () => (await heading.boundingBox())!.y)
        .toBeGreaterThanOrEqual((await bar.boundingBox())!.height);
    });
  });

  test.describe("desktop viewport", () => {
    test.use({ viewport: { width: 1280, height: 720 } });

    test("desktop nav links are visible", async ({ page }) => {
      await page.goto("/");
      const nav = page.locator("nav");
      await expect(nav.getByRole("link", { name: "About" })).toBeVisible();
      await expect(nav.getByRole("link", { name: "Venue" })).toBeVisible();
    });

    test("mobile menu button is hidden on desktop", async ({ page }) => {
      await page.goto("/");
      const menuBtn = page.locator("#mobile-menu-btn");
      await expect(menuBtn).toBeHidden();
    });

    test("the phone menu bar never shows on desktop", async ({ page }) => {
      await page.goto("/");
      await page.evaluate(() => window.scrollTo(0, 600));
      await expect(page.locator("#menu-bar-backdrop")).toBeHidden();
    });
  });
});
