import { test, expect, HUMANITIX_URL, HUMANITIX_POPUP_SCRIPT_URL } from "./test";

test.describe("Site Navigation", () => {
  test("speakers route redirects to 2026 page", async ({ page }) => {
    await page.goto("/speakers");
    await expect(page).toHaveURL(/\/2026\/?$/);
    await expect(page).toHaveTitle(/Hampton Roads DevFest 2026/);
    await expect(
      page.getByRole("heading", { name: "Speakers" })
    ).toBeVisible();
  });

  test("schedule route redirects to 2026 page", async ({ page }) => {
    await page.goto("/schedule");
    await expect(page).toHaveURL(/\/2026\/?$/);
    await expect(page).toHaveTitle(/Hampton Roads DevFest 2026/);
    await expect(
      page.getByRole("heading", { name: "Schedule" })
    ).toBeVisible();
  });

  test("FAQ page loads with FAQ categories", async ({ page }) => {
    await page.goto("/faq");
    await expect(page).toHaveTitle(/FAQ.*Hampton Roads DevFest/);
    await expect(
      page.getByRole("heading", { name: "General" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Tickets" })
    ).toBeVisible();
  });

  test("FAQ page says the ticket includes the reception and lists ticket types", async ({ page }) => {
    await page.goto("/faq");
    await expect(
      page.getByText(
        "Your ticket includes full-day conference admission, lunch, concession tickets, and the post-event reception presented by Stigian Consulting."
      )
    ).toBeVisible();
    await expect(page.getByText("What ticket types are there?")).toBeVisible();
    await expect(page.getByText(/VIP is \$100 and adds reserved seating/)).toBeVisible();
    await expect(page.getByText(/two concession tickets/)).toBeVisible();
    await expect(page.getByText(/five concession tickets/)).toBeVisible();
    await expect(page.getByText("Is there a group discount?")).toBeVisible();
    await expect(page.getByText(/Groups of 5 or more get 25% off General Admission, \$37.50 a ticket, starting January 1/)).toBeVisible();
    await expect(page.getByText("Yes, for 10 or more tickets. Email team@revolutionva.org to set it up.")).toBeVisible();
  });

  test("FAQ page says recordings are a goal and links to sponsorship", async ({ page }) => {
    await page.goto("/faq");
    await expect(page.getByText("Will sessions be recorded?")).toBeVisible();
    await expect(page.getByText(/share the recordings with registered attendees/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Learn about sponsoring" })).toHaveAttribute("href", "/sponsor");
  });

  test("FAQ page lists Town Center hotels under Travel", async ({ page }) => {
    await page.goto("/faq");
    await expect(page.getByText("Where should I stay?")).toBeVisible();
    for (const [name, host] of [
      ["The Westin Virginia Beach Town Center", "www.marriott.com"],
      ["Hilton Garden Inn Virginia Beach Town Center", "www.hilton.com"],
      ["Hyatt Place Virginia Beach Town Center", "www.hyatt.com"],
    ]) {
      const link = page.getByRole("listitem").getByRole("link", { name });
      await expect(link).toHaveAttribute("href", new RegExp(`^https://${host.replace(/\./g, "\\.")}/`));
      await expect(link).toHaveAttribute("target", "_blank");
    }
  });

  test("FAQ page names TECHEAD for scholarships and keeps Send a friend separate", async ({ page }) => {
    await page.goto("/faq");
    const scholarship = page.locator("dt", { hasText: "Are scholarships available?" }).locator("xpath=following-sibling::dd[1]");
    await expect(scholarship).toContainText("TECHEAD, our 2027 Scholarship Partner, funds scholarships for students and veterans.");
    await expect(scholarship).toContainText("Student and veteran tickets are $30 with a code.");
    await expect(scholarship.getByRole("link", { name: "team@revolutionva.org" })).toHaveAttribute("href", "mailto:team@revolutionva.org");
    await expect(scholarship).not.toContainText("Send a friend");
    const sendAFriend = page.locator("dt", { hasText: "What are Send a friend seats?" }).locator("xpath=following-sibling::dd[1]");
    await expect(sendAFriend).toContainText("separate from scholarships");
    await expect(page.locator("body")).not.toContainText(/seeking a Scholarship Partner/i);
  });

  test("FAQ page refund answer matches the homepage wording", async ({ page }) => {
    await page.goto("/faq");
    const refunds = page.locator("dt", { hasText: "Are tickets refundable or transferable?" }).locator("xpath=following-sibling::dd[1]");
    await expect(refunds).toContainText("Ticket refunds are available through March 24, 2027. Humanitix booking fees are nonrefundable.");
    await expect(page.locator("body")).not.toContainText(/full refunds|can't be refunded/i);
  });

  test("FAQ page signup block is about speaker and event updates", async ({ page }) => {
    await page.goto("/faq");
    await expect(page.getByRole("heading", { name: "Get speaker and event updates" })).toBeVisible();
    await expect(page.getByText("Be first to know")).toHaveCount(0);
  });

  for (const path of ["/faq", "/code-of-conduct", "/thank-you", "/sponsor", "/2026", "/events"]) {
    test(`${path} has Tickets in the nav and footer, pointing to Humanitix`, async ({ page }) => {
      await page.goto(path);
      const humanitix = HUMANITIX_URL;
      // Text locator on purpose: the desktop nav or the mobile menu is hidden depending on viewport
      const navLinks = page.locator("nav a, #mobile-menu a").filter({ hasText: /^Tickets$/ });
      expect(await navLinks.count()).toBeGreaterThanOrEqual(1);
      for (const link of await navLinks.all()) {
        await expect(link).toHaveAttribute("href", humanitix);
        await expect(link).not.toHaveAttribute("target", "_blank");
      }
      // The desktop nav is hidden on mobile, so match by text rather than role
      await expect(page.locator("nav a").filter({ hasText: /^Tickets$/ })).toHaveClass(/btn-primary/);
      // /thank-you has no mobile menu
      if (await page.locator("#mobile-menu").count()) {
        await expect(page.locator("#mobile-menu a").filter({ hasText: /^Tickets$/ })).toHaveClass(/btn-primary/);
      }
      const script = page.locator(`script[src="${HUMANITIX_POPUP_SCRIPT_URL}"]`);
      await expect(script).toHaveCount(1);
      await expect(script).toHaveAttribute("type", "module");
      await expect(page.locator("footer").getByRole("link", { name: "Tickets", exact: true })).toHaveAttribute("href", humanitix);
    });
  }

  test("2024 archive page loads via redirect", async ({ page }) => {
    await page.goto("/years/2024");
    await expect(page).toHaveURL(/\/2024\/?$/);
    await expect(page).toHaveTitle(/Hampton Roads DevFest.*2024/);
  });

  test("2024 page loads directly", async ({ page }) => {
    await page.goto("/2024");
    await expect(page).toHaveTitle(/Hampton Roads DevFest.*2024/);
  });

  test("archive years are accessible", async ({ page }) => {
    await page.goto("/2015");
    await expect(page).toHaveTitle(/Hampton Roads DevFest 2015/);
    
    await page.goto("/2016");
    await expect(page).toHaveTitle(/Hampton Roads DevFest 2016/);
    
    await page.goto("/2017");
    await expect(page).toHaveTitle(/Hampton Roads DevFest 2017/);
    
    await page.goto("/2018");
    await expect(page).toHaveTitle(/Hampton Roads DevFest 2018/);
  });

  test("past events index page loads", async ({ page }) => {
    await page.goto("/events");
    await expect(page).toHaveTitle(/Past Events/);
    await expect(
      page.getByRole("heading", { name: "Past Events" })
    ).toBeVisible();
    await expect(page.locator('a[href="/2027"]')).toHaveCount(0);
  });
});
