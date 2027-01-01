import { test, expect, HUMANITIX_URL, HUMANITIX_POPUP_SCRIPT_URL } from "./test";

const VOLUNTEER_SIGNUP_URL = "https://docs.google.com/forms/d/e/1FAIpQLSd_2vuaURnVNWqcAyj3Fvm3nINWTnKu6EmE3k9tOIbZ30n2ZA/viewform";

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
    await expect(page.getByText(/Groups of 5 or more get 25% off General Admission, \$37.50 a ticket\./)).toBeVisible();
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
    await expect(scholarship).toContainText("TECHEAD is our 2027 Scholarship Partner. The scholarship form is coming soon.");
    await expect(scholarship).not.toContainText("Send a friend");
    const sendAFriend = page.locator("dt", { hasText: "What are Send a friend seats?" }).locator("xpath=following-sibling::dd[1]");
    await expect(sendAFriend).toContainText("separate from scholarships");
    await expect(page.locator("body")).not.toContainText(/seeking a Scholarship Partner/i);
  });

  test("FAQ page refund answer matches the homepage wording", async ({ page }) => {
    await page.goto("/faq");
    const refunds = page.locator("dt", { hasText: "Are tickets refundable or transferable?" }).locator("xpath=following-sibling::dd[1]");
    await expect(refunds).toContainText("Ticket refunds are available through March 24, 2027. Humanitix adds a booking fee at checkout, and that fee is nonrefundable.");
    await expect(page.locator("body")).not.toContainText(/full refunds|can't be refunded/i);
  });

  test("FAQ page signup block is about speaker and event updates", async ({ page }) => {
    await page.goto("/faq");
    await expect(page.getByRole("heading", { name: "Get speaker and event updates" })).toBeVisible();
    await expect(page.getByText("Be first to know")).toHaveCount(0);
  });

  for (const path of ["/faq", "/code-of-conduct", "/thank-you", "/sponsor", "/volunteer", "/2026", "/events"]) {
    test(`${path} has Tickets in the nav and footer, pointing to Humanitix`, async ({ page }) => {
      await page.goto(path);
      const humanitix = HUMANITIX_URL;
      const navLinks = page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Tickets", exact: true });
      await expect(navLinks).toHaveCount(1);
      await expect(navLinks).toHaveAttribute("href", humanitix);
      await expect(navLinks).not.toHaveAttribute("target", "_blank");
      await expect(navLinks).toHaveClass(/btn-primary/);
      const script = page.locator(`script[src="${HUMANITIX_POPUP_SCRIPT_URL}"]`);
      await expect(script).toHaveCount(1);
      await expect(script).toHaveAttribute("type", "module");
      await expect(page.locator("footer").getByRole("link", { name: "Tickets", exact: true })).toHaveAttribute("href", humanitix);
    });
  }

  test("volunteer page loads with the not-a-guaranteed-spot wording", async ({ page }) => {
    await page.goto("/volunteer");
    await expect(page).toHaveTitle("Volunteer | Hampton Roads DevFest 2027");
    await expect(page.getByRole("heading", { level: 1, name: "Volunteer" })).toBeVisible();
    await expect(page.getByText("Friday, April 23, 2027 at Zeiders American Dream Theater in Virginia Beach")).toBeVisible();
    await expect(page.getByText("Signing up doesn't guarantee a volunteer spot.")).toBeVisible();
    await expect(page.getByText(/We won't pick volunteers until after March 1, 2027\./)).toBeVisible();
    await expect(page.getByRole("link", { name: "team@revolutionva.org" })).toHaveAttribute("href", "mailto:team@revolutionva.org");
  });

  test("volunteer signup button opens the form in a new tab", async ({ page }) => {
    await page.goto("/volunteer");
    const signup = page.getByRole("link", { name: "Sign up to volunteer" });
    await expect(signup).toBeVisible();
    await expect(signup).toHaveAttribute("href", VOLUNTEER_SIGNUP_URL);
    await expect(signup).toHaveAttribute("target", "_blank");
    await expect(signup).toHaveAttribute("rel", "noopener noreferrer");
    await expect(signup).toHaveClass(/btn-primary/);
  });

  for (const path of ["/", "/faq", "/code-of-conduct", "/thank-you", "/sponsor", "/volunteer", "/2026", "/2024", "/2018"]) {
    test(`${path} has Volunteer in the nav and footer`, async ({ page }) => {
      await page.goto(path);
      // Text locator on purpose: the desktop nav or the mobile menu is hidden depending on viewport
      const navLinks = page.locator("nav a").filter({ hasText: /^Volunteer$/ });
      await expect(navLinks).toHaveCount(1);
      await expect(navLinks).toHaveAttribute("href", "/volunteer");
      // Volunteer sits right before the Tickets CTA, which stays last (/sponsor has a second nav for its sections)
      const mainNav = page.locator("nav").filter({ has: page.locator('a[href="/volunteer"]') });
      const navTexts = (await mainNav.locator("a").allTextContents()).map((t) => t.trim());
      expect(navTexts.at(-1)).toBe("Tickets");
      expect(navTexts.at(-2)).toBe("Volunteer");
      if (await page.locator("#mobile-menu").count()) {
        await expect(page.locator("#mobile-menu a").filter({ hasText: /^Volunteer$/ })).toHaveAttribute("href", "/volunteer");
      }
      await expect(page.locator("footer").getByRole("link", { name: "Volunteer", exact: true })).toHaveAttribute("href", "/volunteer");
    });
  }

  test("volunteer nav link is marked as the current page on /volunteer", async ({ page }) => {
    await page.goto("/volunteer");
    await expect(page.locator("nav a").filter({ hasText: /^Volunteer$/ })).toHaveAttribute("aria-current", "page");
  });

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
    await expect(page).toHaveTitle(/Past events/);
    await expect(page.getByRole("heading", { level: 1, name: "Past events" })).toBeVisible();
    await expect(page.locator('a[href="/2027"]')).toHaveCount(0);
  });
});
