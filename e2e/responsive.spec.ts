import { test, expect } from "./test";

const pages = ["/", "/faq", "/sponsor", "/code-of-conduct", "/thank-you", "/events", "/2026", "/2024", "/2018", "/2017", "/2016", "/2015"];

test.describe("Responsive Layout", () => {
  test.describe("phone viewport", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("no page has a menu button; the nav is always on the page", async ({ page }) => {
      for (const path of ["/", "/faq", "/2026"]) {
        await page.goto(path);
        await expect(page.locator("#mobile-menu-btn")).toHaveCount(0);
        await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Tickets", exact: true })).toBeVisible();
      }
    });

    for (const path of pages) {
      test(`${path} has no sideways scroll`, async ({ page }) => {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  });

  test.describe("desktop viewport", () => {
    test.use({ viewport: { width: 1280, height: 720 } });

    test("desktop nav links are visible", async ({ page }) => {
      await page.goto("/");
      const nav = page.getByRole("navigation", { name: "Primary" });
      await expect(nav.getByRole("link", { name: "Speakers" })).toBeVisible();
      await expect(nav.getByRole("link", { name: "Venue" })).toBeVisible();
    });

    test("off the homepage, section links go to the homepage and FAQ goes to /faq", async ({ page }) => {
      await page.goto("/2026");
      const nav = page.getByRole("navigation", { name: "Primary" });
      await expect(nav.getByRole("link", { name: "Speakers", exact: true })).toHaveAttribute("href", "/#speakers");
      await expect(nav.getByRole("link", { name: "Venue", exact: true })).toHaveAttribute("href", "/#venue");
      await expect(nav.getByRole("link", { name: "FAQ", exact: true })).toHaveAttribute("href", "/faq");
    });
  });
});
