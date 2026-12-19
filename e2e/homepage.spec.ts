import { test, expect, HUMANITIX_URL, HUMANITIX_POPUP_SCRIPT_URL } from "./test";

const INCLUDES = "full-day admission, lunch, concession tickets, and the post-event reception presented by Stigian Consulting";

test.describe("Homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("has correct title", async ({ page }) => {
    await expect(page).toHaveTitle(/Hampton Roads DevFest/);
  });

  test("hero section is visible with event details", async ({ page }) => {
    const hero = page.locator(".hero-section");
    await expect(hero).toBeVisible();
    await expect(
      hero.getByRole("heading", { level: 1, name: "Hampton Roads DevFest 2027" })
    ).toBeVisible();
    await expect(hero.getByText(/Apr 23, 2027/)).toBeVisible();
    await expect(hero.getByText(/Zeiders American Dream Theater, Virginia Beach/)).toBeVisible();
  });

  test("shows the confirmed 2027 venue", async ({ page }) => {
    const venue = page.locator("#venue");
    await expect(venue.getByText("Zeiders American Dream Theater")).toBeVisible();
    await expect(
      venue.getByText("Our confirmed venue for Hampton Roads DevFest 2027.")
    ).toBeVisible();
  });

  test("hero primary CTA is Get Tickets and points to the Humanitix popup URL", async ({ page }) => {
    // Exclude the nav and mobile menu, which also have a red Tickets button
    const cta = page.locator(".hero-section a.btn-primary:not(.mobile-menu-link):not(nav a)").first();
    await expect(cta).toBeVisible();
    await expect(cta).toHaveText("Get Tickets");
    await expect(cta).toHaveAttribute("href", HUMANITIX_URL);
    await expect(cta).not.toHaveAttribute("target", "_blank");
  });

  test("hero keeps Nominate a speaker as secondary and a quiet link to the updates form", async ({ page }) => {
    const hero = page.locator(".hero-section");
    await expect(hero.getByRole("link", { name: "Nominate a speaker" })).toHaveClass(/btn-secondary/);
    await expect(hero.getByRole("link", { name: "Get event updates" })).toHaveAttribute("href", "#signup");
  });

  test("Humanitix popup script is in the document head", async ({ page }) => {
    const script = page.locator(`script[src="${HUMANITIX_POPUP_SCRIPT_URL}"]`);
    await expect(script).toHaveCount(1);
    await expect(script).toHaveAttribute("type", "module");
  });

  test("every Get Tickets link points to Humanitix", async ({ page }) => {
    const links = page.getByRole("link", { name: "Get Tickets" });
    expect(await links.count()).toBeGreaterThanOrEqual(2);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute("href", HUMANITIX_URL);
      await expect(link).not.toHaveAttribute("target", "_blank");
    }
  });

  test("tickets section shows three tiers with prices and what is included", async ({ page }) => {
    const section = page.locator("#tickets");
    await expect(section.getByRole("heading", { level: 2, name: "Tickets" })).toBeVisible();
    await expect(section).toContainText(INCLUDES);

    const early = section.getByTestId("ticket-early-bird");
    await expect(early).toContainText("$35");
    await expect(early).toContainText("December 31");
    await expect(early).toContainText("two concession tickets");
    await expect(early.getByRole("link", { name: "Get Early Bird" })).toHaveAttribute("href", HUMANITIX_URL);

    const general = section.getByTestId("ticket-general-admission");
    await expect(general).toContainText("$50");
    await expect(general).toContainText("January 1");
    await expect(general).toContainText("two concession tickets");
    await expect(general.getByRole("link")).toHaveCount(0);

    const vip = section.getByTestId("ticket-vip");
    await expect(vip).toContainText("$100");
    await expect(vip).toContainText("reserved seating");
    await expect(vip).toContainText("VIP badge");
    await expect(vip).toContainText("five concession tickets");
    await expect(vip).toContainText("a thank-you gift");
    await expect(vip.getByRole("link", { name: "Get VIP" })).toHaveAttribute("href", HUMANITIX_URL);

    await expect(section.getByTestId("ticket-tiers").getByRole("listitem")).toHaveCount(3);
  });

  test("tickets section shows concession counts and leaves out caps, Last Minute and dashes", async ({ page }) => {
    const section = page.locator("#tickets");
    await expect(section.getByTestId("ticket-early-bird")).toContainText("two concession tickets");
    await expect(section.getByTestId("ticket-general-admission")).toContainText("two concession tickets");
    await expect(section.getByTestId("ticket-vip")).toContainText("five concession tickets");
    await expect(section).not.toContainText(/last minute/i);
    await expect(section).not.toContainText(/remaining|sold out|limited|only \d+/i);
    await expect(section).not.toContainText("—");
  });

  test("tickets section states the refund deadline and that booking fees are nonrefundable", async ({ page }) => {
    const section = page.locator("#tickets");
    await expect(section).toContainText(
      "Ticket refunds are available through March 24, 2027. Humanitix booking fees are nonrefundable."
    );
    await expect(page.locator("body")).not.toContainText(/full refunds/i);
  });

  test("tickets section shows the group discount", async ({ page }) => {
    const section = page.locator("#tickets");
    await expect(section).toContainText("Groups of 5 or more get 25% off General Admission ($37.50 a ticket)");
    await expect(section).toContainText("January 1");
    await expect(section).not.toContainText(/discount code|automatically|promo code/i);
  });

  test("nav and footer link to tickets", async ({ page, isMobile }) => {
    if (isMobile) {
      await page.locator("#mobile-menu-btn").click();
      const item = page.locator("#mobile-menu").getByRole("link", { name: "Tickets", exact: true });
      await expect(item).toHaveAttribute("href", HUMANITIX_URL);
      await expect(item).not.toHaveAttribute("target", "_blank");
    } else {
      const item = page.locator("nav").getByRole("link", { name: "Tickets", exact: true });
      await expect(item).toHaveAttribute("href", HUMANITIX_URL);
      await expect(item).not.toHaveAttribute("target", "_blank");
      await expect(page.locator("nav").getByRole("link", { name: "Sign Up" })).toHaveCount(0);
    }
    await expect(page.locator("footer").getByRole("link", { name: "Tickets", exact: true })).toHaveAttribute(
      "href",
      HUMANITIX_URL
    );
  });

  test("homepage FAQ says the ticket includes the reception and lists the ticket types", async ({ page }) => {
    const faq = page.locator("#faq");
    await expect(faq).toContainText(
      "Your ticket includes full-day conference admission, lunch, concession tickets, and the post-event reception presented by Stigian Consulting."
    );
    await expect(faq).toContainText("VIP is $100");
    await expect(faq).toContainText("two concession tickets");
    await expect(faq).toContainText("five concession tickets");
    await expect(faq).toContainText("Is there a group discount?");
    await expect(faq).toContainText("Groups of 5 or more get 25% off General Admission, $37.50 a ticket, starting January 1.");
  });

  test("updates signup is demoted but keeps its Bento endpoint and fields", async ({ page }) => {
    const signup = page.locator("#signup");
    await expect(signup.getByRole("heading", { name: "Get speaker and event updates" })).toBeVisible();
    await expect(signup).not.toContainText(/tickets go on sale/i);
    await expect(signup).not.toContainText("Be first to know");
    const form = signup.locator("form");
    await expect(form).toHaveAttribute(
      "action",
      "https://track.bentonow.com/forms/57d9b8196b2b704a30da5ac245bf2cfe/$subscribeHRDevFest?hardened=true"
    );
    await expect(form.locator('input[name="email"]')).toHaveCount(1);
    await expect(form.locator('input[name="fields_first_name"]')).toHaveCount(1);
    await expect(form.locator('input[name="fields_last_name"]')).toHaveCount(1);
    // The tickets section comes before the signup form
    const tickets = (await page.locator("#tickets").boundingBox())!;
    const box = (await signup.boundingBox())!;
    expect(tickets.y).toBeLessThan(box.y);
  });

  test("closing CTA is Get Tickets and the About copy no longer asks for sign-ups", async ({ page }) => {
    await expect(page.locator("#event-date").getByRole("link", { name: "Get Tickets" })).toHaveAttribute("href", HUMANITIX_URL);
    await expect(page.locator("#about")).not.toContainText("Sign up");
    await expect(page.locator("#about")).toContainText("Tickets are on sale now.");
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(description).not.toMatch(/sign up/i);
  });

  test("2027 sponsors heading sits over the logos", async ({ page }) => {
    await expect(
      page.locator("#sponsors").getByRole("heading", { level: 2, name: "2027 Sponsors" })
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Sponsor DevFest 2027" })).toHaveCount(0);
  });

  test("Become a sponsor band has the primary prospectus button, a reach line and the 2026 link", async ({ page }) => {
    const band = page.getByTestId("become-a-sponsor");
    await expect(band.getByRole("heading", { name: "Become a sponsor" })).toBeVisible();
    const button = band.getByRole("link", { name: "View the prospectus" });
    await expect(button).toHaveAttribute("href", "/sponsor");
    await expect(button).toHaveClass(/btn-primary/);
    await expect(band).toContainText(
      "Put your company in front of the developers and tech professionals building in Hampton Roads."
    );
    await expect(band.getByRole("link", { name: /See our 2026 sponsors/ })).toHaveAttribute("href", "/2026#sponsors");
    await expect(band.getByRole("link")).toHaveCount(2);
    await expect(band).not.toContainText("—");
  });

  test("sponsors section has no pitch paragraph", async ({ page }) => {
    await expect(page.locator("#sponsors")).not.toContainText("Sponsors make DevFest possible");
  });

  test("sponsor tiles are capped cards, not full-width slabs", async ({ page }) => {
    await page.setViewportSize({ width: 700, height: 900 });
    const section = await page.locator("#sponsors > div").boundingBox();
    const cards = page.getByTestId("sponsor-card");
    await expect(cards.first()).toBeVisible();
    for (const card of await cards.all()) {
      const box = (await card.boundingBox())!;
      expect(box.width).toBeLessThanOrEqual(320);
    }
    // Two cards and the gap fit across the section, so a shared tier with more sponsors wraps into a row.
    // Presenting and Main Stage are single exclusive slots, so they never need a second card.
    const sharedCards = page.locator('#sponsors [data-tier]:not([data-tier="presenting"]):not([data-tier="main-stage"])').getByTestId("sponsor-card");
    for (const card of await sharedCards.all()) {
      const box = (await card.boundingBox())!;
      expect(box.width * 2 + 16).toBeLessThanOrEqual(section!.width);
    }
  });

  test("lists the 2027 sponsors by tier", async ({ page }) => {
    const sponsors = page.locator("#sponsors");
    const mainStage = sponsors.locator('[data-tier="main-stage"]');
    await expect(mainStage.getByRole("heading", { level: 3, name: "Main Stage Sponsor" })).toBeVisible();
    const issuetrak = mainStage.getByRole("link", { name: "Issuetrak", exact: true });
    await expect(issuetrak).toHaveAttribute("href", "https://www.issuetrak.com/");
    await expect(issuetrak.locator("img")).toBeVisible();

    const reception = sponsors.locator('[data-tier="reception-partner"]');
    const receptionLabel = reception.getByRole("heading", { level: 3, name: "Post-Event Reception Partner" });
    await expect(receptionLabel).toBeVisible();
    await expect(receptionLabel).toHaveClass(/bp-tier-label/);
    await expect(reception.getByRole("link", { name: "Stigian Consulting", exact: true })).toHaveAttribute(
      "href",
      "https://stigian.com/"
    );
    await expect(reception.getByText("DevFest Reception presented by Stigian Consulting")).toBeVisible();

    const featured = sponsors.locator('[data-tier="featured"]');
    await expect(featured.getByRole("heading", { level: 3, name: "Featured Sponsor" })).toBeVisible();
    const landstats = featured.getByRole("link", { name: "Landstats", exact: true });
    await expect(landstats).toHaveAttribute("href", "https://www.landstats.com/");
    await expect(landstats.locator("img")).toBeVisible();
    const marathon = featured.getByRole("link", { name: "Marathon Consulting", exact: true });
    await expect(marathon).toHaveAttribute("href", "https://marathonus.com/");
    await expect(marathon.locator("img")).toBeVisible();

    const scholarship = sponsors.locator('[data-tier="scholarship-partner"]');
    await expect(scholarship.getByRole("heading", { level: 3, name: "Scholarship Partner" })).toBeVisible();
    await expect(scholarship.getByRole("link", { name: "TECHEAD", exact: true })).toHaveAttribute(
      "href",
      "https://www.techead.com"
    );
    await expect(scholarship.locator("img")).toBeVisible();

    const community = sponsors.locator('[data-tier="community"]');
    await expect(community.getByRole("heading", { level: 3, name: "Community Sponsor" })).toBeVisible();
    await expect(community.getByRole("link", { name: "Swift Kick", exact: true })).toHaveAttribute(
      "href",
      "https://consultwithgriff.com"
    );
    await expect(community.locator("img")).toBeVisible();

    const media = sponsors.locator('[data-tier="media-sponsor"]');
    await expect(media.getByRole("heading", { level: 3, name: "Media Sponsor" })).toBeVisible();
    await expect(media.getByRole("link", { name: "Hampton Roads VEIN Magazine", exact: true })).toHaveAttribute(
      "href",
      "https://veinmag.wixsite.com/hrvein"
    );
    await expect(media.locator("img")).toBeVisible();

    await expect(sponsors.locator("[data-tier]")).toHaveCount(6);
  });

  test("tier labels are larger and in full ink, not the small muted label", async ({ page }) => {
    const label = page.locator("#sponsors .bp-tier-label").first();
    const style = await label.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { size: parseFloat(cs.fontSize), weight: Number(cs.fontWeight), color: cs.color };
    });
    expect(style.size).toBeGreaterThan(12);
    expect(style.weight).toBeGreaterThanOrEqual(700);
    expect(style.color).toBe("rgb(244, 248, 252)");
  });

  test("Reception and Featured sit side by side on desktop and stack on phones", async ({ page, isMobile }) => {
    const reception = await page.locator('#sponsors [data-tier="reception-partner"]').boundingBox();
    const featured = await page.locator('#sponsors [data-tier="featured"]').boundingBox();
    if (isMobile) {
      expect(featured!.y).toBeGreaterThan(reception!.y + reception!.height - 1);
    } else {
      expect(Math.abs(featured!.y - reception!.y)).toBeLessThan(2);
      expect(featured!.x).toBeGreaterThan(reception!.x + reception!.width - 1);
    }
  });

  test("signup section has no 2026 sponsor logo row", async ({ page }) => {
    const signup = page.locator("#signup");
    await expect(signup.getByText("DevFest 2026 sponsors")).toHaveCount(0);
    await expect(signup.locator("img")).toHaveCount(0);
  });

  test("footer is visible with social links", async ({ page }) => {
    const footer = page.locator("footer");
    await expect(footer).toBeVisible();
    await expect(footer.getByText(/RevolutionVA/)).toBeVisible();
    await expect(footer.locator("a[href*='x.com/hrdevfest']")).toBeVisible();
  });

  test("testimonials show Paul, Kristina, Michael, then Travis, each with a photo", async ({ page }) => {
    await page.goto("/");
    const names = await page.locator("#testimonials .bp-label").allTextContents();
    expect(names).toEqual(["Paul Chin Jr.", "Kristina Krasnolobova", "Michael Buckbee", "Travis Webb"]);
    await expect(page.locator("#testimonials img")).toHaveCount(4);
    await expect(page.locator('#testimonials img[alt="Kristina Krasnolobova"]')).toBeVisible();
  });

  test("announces Kevin Curry with a short intro and the full bio behind Read more", async ({ page }) => {
    const speakers = page.locator("#speakers");
    await expect(speakers.getByRole("heading", { name: "Speakers" })).toBeVisible();
    await expect(speakers.getByText("Our first announced speaker for 2027.")).toBeVisible();
    await expect(speakers.getByRole("heading", { name: "Kevin Curry" })).toBeVisible();
    await expect(speakers.getByText("Staff Technical Program Manager, Intangible")).toBeVisible();
    await expect(speakers.locator('img[alt="Kevin Curry"]')).toBeVisible();
    await expect(speakers.getByText(/more than 25 years in 3D and the real-time web/)).toBeVisible();

    // The full bio is collapsed until Read more is opened
    const fullBio = speakers.getByText(/Born at Portsmouth Naval Hospital/);
    await expect(fullBio).toBeHidden();
    await speakers.getByText("Read more", { exact: true }).click();
    await expect(fullBio).toBeVisible();
    await expect(speakers).toContainText("Intangible.ai");
    await expect(speakers).toContainText("Kevin currently resides with his family in Port Royal, SC.");
    await speakers.getByText("Show less", { exact: true }).click();
    await expect(fullBio).toBeHidden();

    await expect(page.locator('a[href="/2027"]')).toHaveCount(0);
  });

  test("one line replaces the Coming soon cards and links to the updates signup", async ({ page }) => {
    const speakers = page.locator("#speakers");
    await expect(speakers.getByRole("heading", { name: "Coming soon" })).toHaveCount(0);
    const more = speakers.getByTestId("more-speakers");
    await expect(more).toHaveText(/^More speakers coming soon\./);
    await expect(more.getByRole("link", { name: "Get speaker updates" })).toHaveAttribute("href", "#signup");
    await expect(page.locator("#signup form")).toHaveCount(1);
  });

  test("speakers section fits on about one phone screen with the bio collapsed", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone layout only");
    const box = await page.locator("#speakers").boundingBox();
    const viewport = page.viewportSize();
    expect(box!.height).toBeLessThanOrEqual(viewport!.height);
  });

  test("nav and footer link to the speakers section", async ({ page, isMobile }) => {
    if (isMobile) {
      await page.locator("#mobile-menu-btn").click();
      await expect(page.locator("#mobile-menu").getByRole("link", { name: "Speakers", exact: true })).toHaveAttribute("href", "#speakers");
    } else {
      await expect(page.locator("nav").getByRole("link", { name: "Speakers", exact: true })).toHaveAttribute("href", "#speakers");
    }
    await expect(page.locator("footer").getByRole("link", { name: "Speakers", exact: true })).toHaveAttribute("href", "#speakers");
  });
});
