import { test, expect, HUMANITIX_URL, HUMANITIX_POPUP_SCRIPT_URL } from "./test";

const INCLUDES = "full-day admission, lunch, concession tickets and the post-event reception presented by Stigian Consulting";
const REFUND = "Ticket refunds are available through March 24, 2027. Humanitix adds a booking fee at checkout, and that fee is nonrefundable.";

// Freeze the visitor's date so the sale-phase script shows a known phase
const at = (iso: string) => new Date(iso).getTime();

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
    await expect(hero.getByRole("heading", { level: 1, name: "Built in the 757" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(hero.locator('time[datetime="2027-04-23"]')).toHaveText("Fri, April 23, 2027");
    await expect(hero.getByText("Zeiders American Dream Theater, Virginia Beach")).toBeVisible();
  });

  test("Plan your day has venue, parking, food and tentative times beside the map", async ({ page }) => {
    const venue = page.locator("#venue");
    await expect(venue.getByRole("heading", { level: 2, name: "Plan your day" })).toBeVisible();
    const grid = venue.getByTestId("plan-your-day");
    await expect(grid.getByRole("heading", { level: 3 })).toHaveText(["Venue", "Parking", "Food and reception", "Times"]);
    await expect(grid).toContainText("Zeiders American Dream Theater");
    await expect(grid).toContainText("4509 Commerce Street");
    await expect(grid.getByRole("link", { name: "parking guide" })).toHaveAttribute("href", "/parking");
    await expect(grid).toContainText("Tentative until the schedule is published.");
    await expect(venue.locator('iframe[title="Map of Zeiders American Dream Theater"]')).toHaveCount(1);
    await expect(venue.getByRole("link", { name: "More in the full FAQ" })).toHaveAttribute("href", "/faq");
  });

  test("hero ticket button points to the Humanitix popup URL", async ({ page }) => {
    const cta = page.getByTestId("offer-box").locator('[data-offer="cta"]');
    await expect(cta).toBeVisible();
    await expect(cta).toHaveClass(/btn-primary/);
    await expect(cta).toHaveAttribute("href", HUMANITIX_URL);
    await expect(cta).not.toHaveAttribute("target", "_blank");
  });

  test("hero has an outlined Get event updates button and a Nominate a speaker text link", async ({ page }) => {
    const hero = page.locator(".hero-section");
    const updates = hero.getByRole("link", { name: "Get event updates" });
    await expect(updates).toHaveAttribute("href", "#signup");
    await expect(updates).toHaveClass(/btn-secondary/);
    const nominate = hero.getByRole("link", { name: "Nominate a speaker" });
    await expect(nominate).toHaveClass(/bp-link/);
    await expect(nominate).toHaveAttribute("target", "_blank");
  });

  test("Humanitix popup script is in the document head", async ({ page }) => {
    const script = page.locator(`script[src="${HUMANITIX_POPUP_SCRIPT_URL}"]`);
    await expect(script).toHaveCount(1);
    await expect(script).toHaveAttribute("type", "module");
  });

  test("every Get Tickets link points to Humanitix", async ({ page }) => {
    const links = page.getByRole("link", { name: /^Get (Early Bird )?tickets$/i });
    expect(await links.count()).toBeGreaterThanOrEqual(2);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute("href", HUMANITIX_URL);
      await expect(link).not.toHaveAttribute("target", "_blank");
    }
  });

  for (const { phase, now, cards } of [
    {
      phase: "Early Bird",
      now: "2026-12-19T12:00:00-05:00",
      cards: [
        { id: "early-bird", tag: "On sale through Dec 31", price: "$35", cta: "Get Early Bird" },
        { id: "general-admission", tag: "On sale Jan 1", price: "$50", cta: "" },
        { id: "vip", tag: "On sale now", price: "$100", cta: "Get VIP" },
      ],
    },
    {
      phase: "General Admission",
      now: "2027-02-01T12:00:00-05:00",
      cards: [
        { id: "general-admission", tag: "On sale now", price: "$50", cta: "Get General Admission" },
        { id: "vip", tag: "On sale now", price: "$100", cta: "Get VIP" },
        { id: "last-minute", tag: "From Apr 17", price: "$100", cta: "" },
      ],
    },
    {
      phase: "Last Minute",
      now: "2027-04-18T12:00:00-04:00",
      cards: [
        { id: "last-minute", tag: "On sale now", price: "$100", cta: "Get tickets" },
        { id: "vip", tag: "On sale now", price: "$100", cta: "Get VIP" },
      ],
    },
  ]) {
    test(`in the ${phase} phase the ticket cards show the tiers that matter, with buttons only on sale`, async ({ page }) => {
      await page.clock.setFixedTime(at(now));
      await page.goto("/");
      const section = page.locator("#tickets");
      await expect(section.getByRole("heading", { level: 2, name: "Tickets" })).toBeVisible();
      await expect(section).toContainText(INCLUDES);
      const list = section.locator("[data-ticket-phase]:visible");
      await expect(list).toHaveCount(1);
      await expect(list.getByRole("listitem")).toHaveCount(cards.length);
      for (const [i, card] of cards.entries()) {
        const item = list.getByRole("listitem").nth(i);
        await expect(item).toHaveAttribute("data-testid", `ticket-${card.id}`);
        await expect(item).toContainText(card.tag);
        await expect(item).toContainText(card.price);
        if (card.cta) {
          await expect(item.getByRole("link", { name: card.cta, exact: true })).toHaveAttribute("href", HUMANITIX_URL);
          await expect(item).toHaveAttribute("data-on-sale", "");
        } else {
          await expect(item.getByRole("link")).toHaveCount(0);
          await expect(item).not.toHaveAttribute("data-on-sale");
        }
      }
    });
  }

  test("from January 1 General Admission has a buy link to Humanitix and Early Bird has none", async ({ page }) => {
    await page.clock.setFixedTime(at("2027-01-01T00:05:00-05:00"));
    await page.goto("/");
    const list = page.locator("#tickets [data-ticket-phase]:visible");
    await expect(list).toHaveCount(1);
    const ga = list.getByTestId("ticket-general-admission");
    await expect(ga).toContainText("On sale now");
    await expect(ga).toContainText("$50");
    const buy = ga.getByRole("link", { name: "Get General Admission", exact: true });
    await expect(buy).toBeVisible();
    await expect(buy).toHaveAttribute("href", HUMANITIX_URL);
    await expect(buy).toHaveClass(/btn-primary/);
    await expect(list.getByTestId("ticket-early-bird")).toHaveCount(0);
    await expect(list.getByRole("link", { name: /early bird/i })).toHaveCount(0);
    await expect(list).not.toContainText(/early bird/i);

    const hero = page.getByTestId("offer-box");
    await expect(hero.locator('[data-offer="name"]')).toHaveText("General Admission");
    await expect(hero.locator('[data-offer="price"]')).toHaveText("$50");
    await expect(hero).not.toContainText(/early bird|days left|last day|from Jan 1/i);
    await expect(hero.locator('[data-offer="cta"]')).toHaveAttribute("href", HUMANITIX_URL);
  });

  test("Early Bird ticket cards show concession counts and leave out caps, Last Minute and dashes", async ({ page }) => {
    await page.clock.setFixedTime(at("2026-12-19T12:00:00-05:00"));
    await page.goto("/");
    const list = page.locator("#tickets [data-ticket-phase]:visible");
    await expect(list.getByTestId("ticket-early-bird")).toContainText("two concession tickets");
    await expect(list.getByTestId("ticket-general-admission")).toContainText("two concession tickets");
    await expect(list.getByTestId("ticket-vip")).toContainText("five concession tickets");
    await expect(list).not.toContainText(/last minute/i);
    await expect(list).not.toContainText(/remaining|sold out|limited|only \d+/i);
    await expect(page.locator("#tickets")).not.toContainText("—");
  });

  test("the refund sentence is the same everywhere it appears", async ({ page }) => {
    await expect(page.locator("#tickets")).toContainText(REFUND);
    await expect(page.locator("#faq")).toContainText(REFUND);
    await expect(page.locator("body")).not.toContainText(/full refunds|booking fees are nonrefundable/i);
  });

  test("tickets section shows the group discount", async ({ page }) => {
    const section = page.locator("#tickets");
    await expect(section).toContainText("Groups of 5 or more get 25% off General Admission ($37.50 a ticket)");
    await expect(section).not.toContainText("January 1");
    await expect(section).not.toContainText(/discount code|automatically|promo code/i);
  });

  test("nav and footer link to tickets", async ({ page }) => {
    // The homepage nav keeps its Tickets button at every width
    const item = page.locator("nav").getByRole("link", { name: "Tickets", exact: true });
    await expect(item).toBeVisible();
    await expect(item).toHaveAttribute("href", HUMANITIX_URL);
    await expect(item).not.toHaveAttribute("target", "_blank");
    await expect(page.locator("nav").getByRole("link", { name: "Sign Up" })).toHaveCount(0);
    await expect(page.locator("footer").getByRole("link", { name: "Tickets", exact: true })).toHaveAttribute(
      "href",
      HUMANITIX_URL
    );
  });

  test("homepage FAQ is an accordion of scholarship, ticket, group and refund answers", async ({ page }) => {
    const faq = page.locator("#faq");
    const items = faq.locator("details");
    await expect(items.locator("summary")).toHaveText([
      "Are scholarships available?",
      "What does my ticket include?",
      "Is there a group discount?",
      "Can I get a refund?",
    ]);
    await expect(items.first()).toHaveAttribute("open", "");
    await expect(items.first()).toContainText("TECHEAD is our 2027 Scholarship Partner.");
    await expect(items.first()).toContainText("The scholarship form is coming soon.");
    await items.nth(1).locator("summary").click();
    await expect(items.nth(1)).toContainText("post-event reception presented by Stigian Consulting");
    await expect(faq.getByRole("link", { name: "More FAQ" })).toHaveAttribute("href", "/faq");
  });

  test("closing band signup keeps its Bento endpoint, with labels above the inputs", async ({ page }) => {
    const signup = page.locator("#signup");
    await expect(signup.getByRole("heading", { name: "Not ready yet? Get event updates" })).toBeVisible();
    const form = signup.locator("form");
    await expect(form).toHaveAttribute(
      "action",
      "https://track.bentonow.com/forms/57d9b8196b2b704a30da5ac245bf2cfe/$subscribeHRDevFest?hardened=true"
    );
    for (const [label, name] of [["First name (optional)", "fields_first_name"], ["Last name (optional)", "fields_last_name"], ["Email", "email"]]) {
      const input = signup.getByLabel(label, { exact: true });
      await expect(input).toHaveAttribute("name", name);
      const labelBox = (await signup.getByText(label, { exact: true }).boundingBox())!;
      expect(labelBox.y).toBeLessThan((await input.boundingBox())!.y);
    }
    await expect(form.getByRole("button", { name: "Join the list" })).toBeVisible();
    // The tickets section comes before the signup form
    const tickets = (await page.locator("#tickets").boundingBox())!;
    expect(tickets.y).toBeLessThan((await signup.boundingBox())!.y);
  });

  test("Ready now box shows the current price and ticket button, with one Add to calendar line on the page", async ({ page }) => {
    await page.clock.setFixedTime(at("2027-02-01T12:00:00-05:00"));
    await page.goto("/");
    const ready = page.getByTestId("ready-now");
    await expect(ready.getByRole("heading", { name: "Ready now?" })).toBeVisible();
    await expect(ready).toContainText("Fri, April 23, 2027 at Zeiders American Dream Theater, Virginia Beach.");
    await expect(ready.locator('[data-offer="price"]')).toHaveText("$50");
    await expect(ready.locator('[data-offer="line"]')).toHaveText("General Admission, plus booking fee");
    await expect(ready.getByRole("link", { name: "Get tickets" })).toHaveAttribute("href", HUMANITIX_URL);
    await expect(page.getByText("Add to calendar:")).toHaveCount(1);
    await expect(page.locator("#about")).toHaveCount(0);
    await expect(page.locator("#event-date")).toHaveCount(0);
  });

  test("2027 sponsors heading sits over the logos", async ({ page }) => {
    await expect(
      page.locator("#sponsors").getByRole("heading", { level: 2, name: "2027 Sponsors" })
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Sponsor DevFest 2027" })).toHaveCount(0);
  });

  test("Reserve your sponsorship box has an outlined prospectus button, a reach line and the 2026 link", async ({ page }) => {
    const band = page.getByTestId("become-a-sponsor");
    await expect(band.getByRole("heading", { name: "Reserve your sponsorship" })).toBeVisible();
    const button = band.getByRole("link", { name: "View the prospectus" });
    await expect(button).toHaveAttribute("href", "/sponsor");
    await expect(button).toHaveClass(/btn-secondary/);
    await expect(band).toContainText(
      "Put your company in front of the developers and tech professionals building in Hampton Roads."
    );
    await expect(band.getByRole("link", { name: "See our 2026 sponsors" })).toHaveAttribute("href", "/2026#sponsors");
    await expect(band.getByRole("link")).toHaveCount(2);
    await expect(band).not.toContainText("—");
  });

  test("sponsors section has no pitch paragraph", async ({ page }) => {
    await expect(page.locator("#sponsors")).not.toContainText("Sponsors make DevFest possible");
  });

  test("sponsors are two large tiles, then one row of five", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop layout only");
    await page.setViewportSize({ width: 1440, height: 900 });
    const tops = async (selector: string) =>
      Promise.all((await page.locator(selector).all()).map(async (l) => Math.round((await l.boundingBox())!.y)));
    const lead = await tops('#sponsors [data-tier="main-stage"], #sponsors [data-tier="reception-partner"]');
    expect(lead).toHaveLength(2);
    expect(new Set(lead).size).toBe(1);
    const rest = await tops('#sponsors [data-tier]:not([data-tier="main-stage"]):not([data-tier="reception-partner"])');
    expect(rest).toHaveLength(5);
    expect(new Set(rest).size).toBe(1);
    expect(rest[0]).toBeGreaterThan(lead[0]);
  });

  test("lists the 2027 sponsors by tier", async ({ page }) => {
    const sponsors = page.locator("#sponsors");
    for (const [tier, label, name, href] of [
      ["main-stage", "Main Stage Sponsor", "Issuetrak", "https://www.issuetrak.com/"],
      ["reception-partner", "Post-Event Reception Partner", "Stigian Consulting", "https://stigian.com/"],
      ["scholarship-partner", "Scholarship Partner", "TECHEAD", "https://www.techead.com"],
      ["community", "Community Sponsor", "Swift Kick", "https://consultwithgriff.com"],
      ["media-sponsor", "Media Sponsor", "Hampton Roads VEIN Magazine", "https://veinmag.wixsite.com/hrvein"],
    ]) {
      const card = sponsors.locator(`[data-tier="${tier}"]`);
      await expect(card).toContainText(label);
      await expect(card.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
      await expect(card.locator("img")).toBeVisible();
    }
    await expect(sponsors.locator('[data-tier="reception-partner"]')).toContainText("DevFest Reception presented by Stigian Consulting");
    const featured = sponsors.locator('[data-tier="featured"]');
    await expect(featured).toHaveCount(2);
    await expect(featured.getByRole("link", { name: "Landstats", exact: true })).toHaveAttribute("href", "https://www.landstats.com/");
    await expect(featured.getByRole("link", { name: "Marathon Consulting", exact: true })).toHaveAttribute("href", "https://marathonus.com/");
    await expect(sponsors.getByTestId("sponsor-card")).toHaveCount(7);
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

  test("What attendees say shows Paul, Kristina and Michael; Travis is only in the proof band", async ({ page }) => {
    const section = page.locator("#testimonials");
    await expect(section.getByRole("heading", { level: 2, name: "What attendees say" })).toBeVisible();
    const cards = section.locator("figure");
    await expect(cards).toHaveCount(3);
    await expect(cards.locator("figcaption span span:first-child")).toHaveText(["Paul Chin Jr.", "Kristina Krasnolobova", "Michael Buckbee"]);
    await expect(section).not.toContainText("Travis Webb");
    await expect(page.getByTestId("proof-band")).toContainText("Travis Webb");
  });

  test("testimonial cards are equal height on desktop and a swipe row on phones", async ({ page, isMobile }) => {
    const cards = page.locator("#testimonials figure");
    const boxes = await Promise.all((await cards.all()).map(async (c) => (await c.boundingBox())!));
    if (isMobile) {
      // Side by side in a row that scrolls, not stacked
      expect(Math.round(boxes[1].y)).toBe(Math.round(boxes[0].y));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
    } else {
      expect(new Set(boxes.map((b) => Math.round(b.height))).size).toBe(1);
    }
  });

  test("announces Kevin Curry with a short intro and the full bio in a modal", async ({ page }) => {
    const speakers = page.locator("#speakers");
    await expect(speakers.getByRole("heading", { name: "Speakers", exact: true })).toBeVisible();
    await expect(speakers.getByText("Our first announced speakers for 2027.")).toBeVisible();
    await expect(speakers.getByTestId("speaker-card").getByRole("heading", { level: 3 })).toHaveText(["Kevin Curry", "Kathryn Grayson Nanz", "Marina Gilliland"]);
    const card = speakers.getByTestId("speaker-card").filter({ hasText: "Kevin Curry" });
    await expect(card.getByRole("heading", { name: "Kevin Curry" })).toBeVisible();
    await expect(card.getByText("Staff Technical Program Manager, Intangible").first()).toBeVisible();
    await expect(card.locator('img[alt="Kevin Curry"]')).toBeVisible();
    await expect(card).toContainText("He now works on generative and agentic tools at Intangible.ai");
    await expect(card).toContainText("Session details coming soon.");

    // The full bio opens in a modal dialog and closes with Escape
    const dialog = page.getByRole("dialog", { name: "Kevin Curry" });
    await expect(dialog).toBeHidden();
    await card.getByRole("button", { name: "Read Kevin's full bio" }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Born at Portsmouth Naval Hospital");
    await expect(dialog).toContainText("Kevin currently resides with his family in Port Royal, SC.");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await card.getByRole("button", { name: "Read Kevin's full bio" }).click();
    await dialog.getByRole("button", { name: "Close Kevin's bio" }).click();
    await expect(dialog).toBeHidden();

    await expect(page.locator('a[href="/2027"]')).toHaveCount(0);
  });

  test("announces Kathryn Grayson Nanz with her photo and full bio", async ({ page }) => {
    const card = page.locator("#speakers").getByTestId("speaker-card").filter({ hasText: "Kathryn Grayson Nanz" });
    await expect(card.getByText("Developer educator and front-end engineer").first()).toBeVisible();
    await expect(card.locator('img[alt="Kathryn Grayson Nanz"]')).toBeVisible();
    await expect(card).toContainText("Session details coming soon.");
    await card.getByRole("button", { name: "Read Kathryn's full bio" }).click();
    const dialog = page.getByRole("dialog", { name: "Kathryn Grayson Nanz" });
    await expect(dialog).toContainText("Master's in Software Systems Design and Engineering");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("announces Marina Gilliland with her photo and full bio", async ({ page }) => {
    const card = page.locator("#speakers").getByTestId("speaker-card").filter({ hasText: "Marina Gilliland" });
    await expect(card.getByText("Senior Customer Success Manager, Confluent").first()).toBeVisible();
    await expect(card.locator('img[alt="Marina Gilliland"]')).toBeVisible();
    await expect(card).toContainText("Session details coming soon.");
    await card.getByRole("button", { name: "Read Marina's full bio" }).click();
    const dialog = page.getByRole("dialog", { name: "Marina Gilliland" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("West Point");
    await expect(dialog).toContainText("Lumina Studios");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("one panel replaces the Coming soon cards", async ({ page }) => {
    const speakers = page.locator("#speakers");
    await expect(speakers.getByRole("heading", { name: "Coming soon" })).toHaveCount(0);
    const more = speakers.getByTestId("more-speakers");
    await expect(more.getByRole("heading", { name: "More speakers on the way" })).toBeVisible();
    await expect(more).toContainText("We're building the 2027 lineup now.");
    await expect(more.getByRole("link", { name: "Get speaker updates" })).toHaveAttribute("href", "#signup");
    await expect(more.getByRole("link", { name: "Nominate a speaker" })).toHaveAttribute("target", "_blank");
  });

  test("each speaker card fits on one phone screen with the bio in its modal", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone layout only");
    const viewport = page.viewportSize();
    for (const card of await page.getByTestId("speaker-card").all()) {
      expect((await card.boundingBox())!.height).toBeLessThanOrEqual(viewport!.height);
    }
  });

  test("nav and footer link to the speakers section", async ({ page }) => {
    const item = page.locator("nav").getByRole("link", { name: "Speakers", exact: true });
    await expect(item).toBeVisible();
    await expect(item).toHaveAttribute("href", "#speakers");
    await expect(page.locator("footer").getByRole("link", { name: "Speakers", exact: true })).toHaveAttribute("href", "#speakers");
  });
});
