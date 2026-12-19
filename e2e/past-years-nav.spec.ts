import { test, expect } from "./test";

const pastYears = ["2026", "2024", "2018", "2017", "2016", "2015"];

// Every page uses the one site nav (src/components/SiteNav.astro)
const pages = ["/", "/faq", "/code-of-conduct", "/sponsor", "/thank-you", "/events", "/2026", "/2015"];

test.describe("Past years nav menu", () => {
  test.describe("desktop viewport", () => {
    test.use({ viewport: { width: 1280, height: 720 } });

    for (const path of pages) {
      test(`${path} shows a Past years dropdown with every past edition`, async ({ page }) => {
        await page.goto(path);
        const nav = page.getByRole("navigation", { name: "Primary" });
        const toggle = nav.locator("summary", { hasText: "Past years" });

        await expect(toggle).toBeVisible();
        for (const year of pastYears) {
          await expect(nav.getByRole("link", { name: year, exact: true })).toBeHidden();
        }

        await toggle.click();
        for (const year of pastYears) {
          const link = nav.getByRole("link", { name: year, exact: true });
          await expect(link).toBeVisible();
          await expect(link).toHaveAttribute("href", `/${year}`);
          expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        }
      });
    }

    test("dropdown closes on Escape and on outside click", async ({ page }) => {
      await page.goto("/faq");
      const nav = page.getByRole("navigation", { name: "Primary" });
      const toggle = nav.locator("summary", { hasText: "Past years" });
      const link2024 = nav.getByRole("link", { name: "2024", exact: true });

      await toggle.click();
      await expect(link2024).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(link2024).toBeHidden();
      await expect(toggle).toBeFocused();

      await toggle.click();
      await expect(link2024).toBeVisible();
      await page.locator("footer").click({ position: { x: 5, y: 5 } });
      await expect(link2024).toBeHidden();
    });

    test("dropdown link navigates to the archive page", async ({ page }) => {
      await page.goto("/");
      const nav = page.getByRole("navigation", { name: "Primary" });
      await nav.locator("summary", { hasText: "Past years" }).click();
      await nav.getByRole("link", { name: "2024", exact: true }).click();
      await expect(page).toHaveURL(/\/2024\/?$/);
    });
  });

  test.describe("phone viewport", () => {
    test.use({ viewport: { width: 375, height: 667 } });

    for (const path of pages) {
      test(`${path} shows the emblem and Tickets, then Speakers, Venue, FAQ and Sponsor`, async ({ page }) => {
        await page.goto(path);
        const nav = page.getByRole("navigation", { name: "Primary" });
        for (const name of ["Speakers", "Venue", "FAQ", "Sponsor", "Tickets"]) {
          await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
        }
        await expect(nav.locator("summary", { hasText: "Past years" })).toBeHidden();
        const tickets = (await nav.getByRole("link", { name: "Tickets", exact: true }).boundingBox())!;
        const speakers = (await nav.getByRole("link", { name: "Speakers", exact: true }).boundingBox())!;
        expect(speakers.y).toBeGreaterThan(tickets.y);
      });
    }
  });
});
