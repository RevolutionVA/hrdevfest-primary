import { test, expect } from "./test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

test.describe("Sponsor Page", () => {
  test("one page, one action: Reserve your sponsorship", async ({ page }) => {
    await page.goto("/sponsor");
    await expect(page).toHaveTitle(/Sponsor.*Hampton Roads DevFest 2027/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sponsor Hampton Roads DevFest 2027");
    const header = page.locator("header").first();
    await expect(header.locator("time")).toHaveText("Fri, April 23, 2027");
    await expect(header).toContainText("Zeiders American Dream Theater, Virginia Beach");
    await expect(header).toContainText("Nothing is charged when you reserve.");
    const body = page.locator("body");
    for (const gone of ["Become a Sponsor", "Inquire about", "Commit now", "Pay in 2027", "Sponsorship prospectus", "On this page", "Why sponsor DevFest", "Who was at DevFest 2026", "How to sponsor", "Small team?"]) {
      await expect(body, gone).not.toContainText(gone, { ignoreCase: true });
    }
    await header.getByRole("link", { name: "Reserve your sponsorship" }).click();
    await expect(page).toHaveURL(/#reserve$/);
    const form = page.locator("#reserve form");
    await expect(form).toHaveAttribute("action", /track\.bentonow\.com\/forms\/.+\/\$sponsorHoldHRDevFest/);
    const origin = new URL(page.url()).origin;
    await expect(form.locator('input[name="redirect"]')).toHaveValue(`${origin}/sponsor/thank-you`);
    await expect(form.getByRole("button", { name: "Reserve your sponsorship" })).toBeVisible();
  });

  test("sections run in the agreed order with plain h2s", async ({ page }) => {
    await page.goto("/sponsor");
    await expect(page.locator("main h2, body > * h2").filter({ visible: true })).toContainText([
      "Packages at a glance",
      "Who you'll reach",
      "Sponsorship packages",
      "Event and community partnerships",
      "Your time with attendees",
      "Reserve your sponsorship",
      "Sponsor FAQ",
    ]);
  });

  test("the overview tables list every offering, sold ones dimmed and marked Sold", async ({ page }) => {
    await page.goto("/sponsor");
    const [packages, partnerships] = [0, 1].map((i) => page.getByTestId("glance-table").nth(i));
    await expect(packages.locator("thead th")).toHaveText(["Package", "Price", "Tickets", "Status"]);
    const rows = (table: typeof packages) => table.locator("tbody tr").evaluateAll((trs) => trs.map((tr) => [...tr.children].map((c) => c.textContent!.trim())));
    expect(await rows(packages)).toEqual([
      ["Presenting", "$10,000", "12", "1 open"],
      ["Main Stage", "—", "—", "Sold"],
      ["Featured", "$2,500", "4", "3 open"],
      ["Reception", "—", "—", "Sold"],
      ["Scholarship", "—", "—", "Sold"],
      ["Community", "$500", "1", "Open"],
    ]);
    expect(await rows(partnerships)).toEqual([
      ["Lunch", "$2,000", "2", "1 open"],
      ["Pop-up Series", "$1,500", "1", "1 open"],
      ["Coffee", "$1,000", "1", "1 open"],
      ["Lanyard", "$1,000", "1", "1 open"],
    ]);
    await expect(packages.locator("tbody tr[data-sold] a")).toHaveCount(0);
    await expect(page.locator("#at-a-glance")).not.toContainText("Issuetrak");
    for (const [name, target] of [["Presenting", "#presenting"], ["Featured", "#featured"], ["Community", "#community"], ["Lunch", "#lunch-partner"]]) {
      const href = await page.locator("#at-a-glance").getByRole("link", { name, exact: true }).getAttribute("href");
      expect(href).toBe(target);
      await expect(page.locator(target)).toHaveCount(1);
    }
    await expect(page.locator("#at-a-glance")).toContainText("We hold your sponsorship for 30 days, or longer if you need time for approvals.");
  });

  test("who you'll reach: counts, employers, photos, reasons", async ({ page }) => {
    await page.goto("/sponsor");
    const counts = page.getByTestId("reach-counts");
    await expect(counts.locator("dd")).toHaveText(["250+", "23+"]);
    await expect(counts.locator("dt")).toHaveText(["attendees at DevFest 2026", "employers represented in 2026"]);
    const collapsed = page.viewportSize()!.width < 560 ? 6 : 12;
    await expect(page.getByTestId("employers").locator("li:not([data-employers-toggle-item]):visible")).toHaveCount(collapsed);
    await expect(page.getByTestId("employers").locator("li").first()).toHaveText("HII (Newport News Shipbuilding)");
    const more = page.getByRole("button", { name: "and more" });
    await expect(more).toHaveAttribute("aria-expanded", "false");
    await more.click();
    await expect(page.getByTestId("employers").locator("li:not([data-employers-toggle-item]):visible")).toHaveCount(23);
    await expect(page.getByTestId("employers").locator("[data-employers-toggle]")).toHaveAttribute("aria-expanded", "true");
    const figures = page.locator("#who figure:has(img)");
    await expect(figures.locator("figcaption > span:first-child")).toHaveText([
      "A full main stage, 2026",
      "The lobby between sessions, 2026",
      "Hallway traffic past sponsor tables, 2026",
    ]);
    await expect(figures.first()).toContainText("Photo: Linda Nichols");
    await expect(page.getByTestId("reasons").getByRole("heading", { level: 3 })).toHaveText(["Real time with attendees", "One room, one track", "It funds the community"]);
    await expect(page.locator("#who blockquote")).toHaveCount(0);
  });

  test("package cards: open packages, their tickets and one action each", async ({ page }) => {
    await page.goto("/sponsor");
    const cards = page.getByTestId("package-card");
    await expect(cards.getByRole("heading", { level: 3 })).toHaveText(["Presenting Sponsor", "Featured Sponsor", "Community Sponsor"]);
    await expect(cards.nth(0)).toContainText("1 open");
    await expect(cards.nth(0)).toContainText("12 team tickets");
    await expect(cards.nth(1)).toContainText("3 open");
    await expect(cards.nth(2)).toContainText("1 team ticket");
    await expect(cards.nth(2).locator("li")).toHaveText(["Everything in “Every package includes”", "Pay online by credit card or ACH"]);
    await expect(cards.nth(0).locator("li").filter({ hasText: /^Newsletter feature$/ })).toHaveCount(1);
    await expect(cards.nth(2).getByRole("link", { name: "Sponsor for $500" })).toHaveAttribute("href", "https://buy.stripe.com/cNi3cv4eG6CpcnP1b44AU06");
    await expect(page.getByTestId("already-sponsoring")).toHaveText(
      "Already sponsoring 2027: Issuetrak (Main Stage), Stigian Consulting (Reception), TECHEAD (Scholarship), Landstats and Marathon Consulting (Featured), Swift Kick (Community), VEIN Mag (Media)."
    );
  });

  test("Reserve Featured jumps to the form with Featured picked", async ({ page }) => {
    await page.goto("/sponsor");
    await page.getByRole("link", { name: "Reserve Featured" }).click();
    await expect(page).toHaveURL(/#reserve$/);
    await expect(page.locator('#reserve select[name="fields_package"]')).toHaveValue("Featured Sponsor ($2,500)");
    await page.goto("/sponsor");
    await page.getByRole("link", { name: "Reserve Presenting" }).click();
    await expect(page.locator('#reserve select[name="fields_package"]')).toHaveValue("Presenting Sponsor ($10,000)");
  });

  test("partnership cards and Good to know", async ({ page }) => {
    await page.goto("/sponsor");
    const cards = page.getByTestId("partnership-card");
    await expect(cards.getByRole("heading", { level: 3 })).toHaveText(["Lunch Partner", "Pop-up Series Partner", "Coffee Partner", "Lanyard Partner"]);
    await expect(cards.nth(0)).toContainText("$2,000");
    await expect(cards.nth(0)).toContainText("2 tickets · 1 exclusive");
    await expect(cards.nth(1)).toContainText("1 ticket · 1 exclusive");
    await expect(cards.nth(0)).toContainText("Lunch area branding and a thank-you before lunch.");
    const notes = page.getByTestId("good-to-know");
    await expect(notes).not.toHaveAttribute("open");
    await notes.locator("summary").click();
    await expect(notes.locator("li")).toHaveText([
      "Partnership tickets come on top of any package tickets.",
      "Standalone partnerships don't include a table.",
      "Only the Pop-up Series Partner names the Pop-up Meetups.",
    ]);
  });

  test("your time with attendees lists only the sponsor moments", async ({ page }) => {
    await page.goto("/sponsor");
    await expect(page.locator("#the-day")).toContainText("Six talks run between them. Tentative and subject to change.");
    const rows = page.getByTestId("sponsor-moments").locator("li");
    await expect(rows.locator("span:first-child")).toHaveText(["7:30 AM", "8:00 AM", "9:00 AM", "11:00 AM", "12:15 PM", "1:30 PM", "2:30 PM", "4:30 PM", "After"]);
    await expect(rows.nth(2)).toContainText("Opening, with the Presenting sponsor's 15 minutes on stage");
    await expect(rows.nth(4)).toContainText("Lunch in the Studio (75 min)");
    await expect(rows.nth(7)).toContainText("Closing, then networking and teardown. Building closes at 6:00 PM.");
    await expect(rows.last()).toContainText("DevFest Reception presented by Stigian Consulting. Venue and time to be announced.");
    await expect(page.locator("#the-day")).not.toContainText("Talk");
  });

  test("the form offers every open package, Community included", async ({ page }) => {
    await page.goto("/sponsor");
    const options = await page.locator('#reserve select[name="fields_package"] option').allTextContents();
    expect(options).toEqual([
      "Choose one",
      "Presenting Sponsor ($10,000)",
      "Featured Sponsor ($2,500)",
      "Community Sponsor ($500)",
      "Lunch Partner ($2,000)",
      "Pop-up Series Partner ($1,500)",
      "Coffee Partner ($1,000)",
      "Lanyard Partner ($1,000)",
      "Not sure yet",
    ]);
    for (const label of ["First name", "Last name", "Work email", "Company", "Package or partnership"]) {
      await expect(page.locator("#reserve").getByLabel(label).first()).toBeVisible();
    }
    await expect(page.locator("#reserve [data-honeypot]").locator("xpath=ancestor::*[@aria-hidden='true']")).toHaveCount(1);
    await expect(page.getByTestId("next-steps").locator("li")).toHaveCount(3);
    await expect(page.locator("#reserve")).toContainText("Nothing is charged when you submit");
    await expect(page.locator("#reserve")).toContainText("Pay later by credit card, check or ACH.");
  });

  test("FAQ: attendee privacy first and open, the rest closed, payment carries the hold", async ({ page }) => {
    await page.goto("/sponsor");
    const items = page.getByTestId("sponsor-faq").locator("details");
    await expect(items.first().locator("summary")).toHaveText("Attendee privacy");
    await expect(items.first()).toHaveAttribute("open");
    await expect(page.getByTestId("sponsor-faq").locator("details[open]")).toHaveCount(1);
    const payment = items.filter({ hasText: "Payment" });
    await payment.locator("summary").click();
    await expect(payment).toContainText("We hold your sponsorship for 30 days unless we agree on a future payment date.");
    await expect(payment).toContainText("Paying by check or ACH has no fee.");
    await expect(page.locator("#sponsor-faq")).toContainText("More questions? Email team@revolutionva.org and we'll talk through which package fits your team.");
  });

  test("print sheet keeps its own copy", async ({ page }) => {
    await page.goto("/sponsor/print");
    const body = page.locator("body");
    await expect(body).toContainText("Commit now. Pay in 2027 if needed.");
    await expect(body).toContainText("Pay online by credit card or ACH.");
    await expect(page.locator("table.schedule tbody tr").last()).toContainText("DevFest Reception presented by Stigian Consulting. Venue and time to be announced.");
  });

  test("a real submit posts the form fields to Bento with a same-host redirect", async ({ page }) => {
    let posted: { url: string; method: string; body: string } | undefined;
    await page.route("**/track.bentonow.com/forms/**", (route) => {
      const request = route.request();
      posted = { url: request.url(), method: request.method(), body: request.postData() ?? "" };
      return route.abort();
    });
    await page.goto("/sponsor#reserve");
    const origin = new URL(page.url()).origin;
    const form = page.locator("#reserve form");
    await form.locator('[name="fields_first_name"]').fill("Test");
    await form.locator('[name="fields_last_name"]').fill("Person");
    await form.locator('[name="email"]').fill("test@example.com");
    await form.locator('[name="fields_company"]').fill("Example");
    await form.locator('[name="fields_package"]').selectOption({ index: 1 });
    await page.getByRole("button", { name: "Reserve your sponsorship" }).click();
    await expect.poll(() => posted).toBeDefined();
    expect(posted!.method).toBe("POST");
    expect(posted!.url).toContain("/forms/57d9b8196b2b704a30da5ac245bf2cfe/$sponsorHoldHRDevFest?hardened=true");
    for (const field of ["email", "fields_first_name", "fields_last_name", "fields_company", "fields_package", "redirect"]) {
      expect(posted!.body).toContain(`name="${field}"`);
    }
    expect(posted!.body).toContain(`${origin}/sponsor/thank-you`);
    expect(posted!.body).not.toContain('name="website"');
    expect(posted!.body.match(/name="fields_newsletter_opt_in"\r\n\r\n(\w+)/g)).toEqual([
      'name="fields_newsletter_opt_in"\r\n\r\nno',
    ]);
  });

  test("newsletter opt-in is unchecked by default and sends yes when checked", async ({ page }) => {
    let body = "";
    await page.route("**/track.bentonow.com/forms/**", (route) => {
      body = route.request().postData() ?? "";
      return route.abort();
    });
    await page.goto("/sponsor#reserve");
    const form = page.locator("#reserve form");
    const optIn = form.getByRole("checkbox", { name: "Add me to the 757tech newsletter" });
    await expect(optIn).not.toBeChecked();
    const link = form.getByRole("link", { name: "757tech" });
    await expect(link).toHaveAttribute("href", "https://757tech.org");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
    await form.locator('[name="fields_first_name"]').fill("Test");
    await form.locator('[name="fields_last_name"]').fill("Person");
    await form.locator('[name="email"]').fill("test@example.com");
    await form.locator('[name="fields_company"]').fill("Example");
    await form.locator('[name="fields_package"]').selectOption({ index: 1 });
    await optIn.check();
    await page.getByRole("button", { name: "Reserve your sponsorship" }).click();
    await expect.poll(() => body).not.toBe("");
    expect(body.match(/name="fields_newsletter_opt_in"\r\n\r\n(\w+)/g)).toEqual([
      'name="fields_newsletter_opt_in"\r\n\r\nyes',
    ]);
  });

  test("one Download PDF link, pointing at the printer-friendly sheet", async ({ page, request }) => {
    await page.goto("/sponsor");
    const pdfLinks = page.locator('a[href$=".pdf"]');
    await expect(pdfLinks).toHaveCount(1);
    await expect(pdfLinks).toHaveText("Download PDF");
    await expect(page.getByText(/Printer-friendly version|Download the Prospectus/)).toHaveCount(0);
    const href = await pdfLinks.getAttribute("href");
    expect(href).toMatch(/^\/sponsor\/hrdevfest-2027-sponsor-sheet-\d{4}-\d{2}-\d{2}\.pdf$/);
    const res = await request.get(href!);
    expect(res.ok()).toBe(true);
    expect(res.headers()["content-type"]).toContain("pdf");
  });

  test("old sponsor PDF URLs redirect to the current sheet", async ({ page, request }) => {
    await page.goto("/sponsor");
    const href = await page.locator('a[href$=".pdf"]').getAttribute("href");
    const config = await (await request.get("/staticwebapp.config.json")).json();
    for (const old of [
      "/sponsor/hrdevfest-2027-sponsor-sheet-2026-10-28.pdf",
      "/sponsor/hrdevfest-2027-sponsor-sheet-print-2026-10-28.pdf",
      "/sponsor/hrdevfest-2027-sponsor-sheet-2026-10-30.pdf",
      "/sponsor/hrdevfest-2027-sponsor-sheet-2026-11-10.pdf",
    ]) {
      const route = config.routes.find((r: { route: string }) => r.route === old);
      expect(route).toMatchObject({ redirect: href, statusCode: 302 });
    }
  });

  test("the sponsor PDF is up to date with the printable sheet page", async ({ page }) => {
    await page.goto("/sponsor/print");
    const text = await page.evaluate(() => document.querySelector("table.layout")!.textContent!.replace(/\s+/g, " ").trim());
    const expected = readFileSync("e2e/sponsor-sheet.hash", "utf8").trim();
    expect(
      createHash("sha256").update(text).digest("hex"),
      "Sponsor copy changed: run `yarn generate:sponsor-pdf` and commit the new PDF"
    ).toBe(expected);
  });

  test("printable sheet page matches the site copy and stays out of search", async ({ page }) => {
    await page.goto("/sponsor/print");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    const body = page.locator("body");
    await expect(body).toContainText("Hampton Roads DevFest started with a simple idea.");
    await expect(body).toContainText("The day (tentative schedule)");
    await expect(body).toContainText("Every package includes:");
    await expect(body).toContainText("See website for FAQ and more: hrdevfest.org/sponsor");
    await expect(body).not.toContainText("Exhibitor");
    await expect(body).not.toContainText("Stripe");
    await expect(body).not.toContainText("Who the Reception Partner hosts");
  });

  test("the FAQ explains the Who's hiring board in one paragraph", async ({ page }) => {
    await page.goto("/sponsor");
    const entry = page.locator("#sponsor-faq details").filter({ hasText: "What is the Who's hiring board?" });
    await expect(entry.locator("p")).toHaveCount(1);
    await expect(entry).toContainText("Featured, Main Stage and Presenting include a listing. Partnerships, including the Reception Partner, don't.");
    await expect(entry).toContainText("every role must include an expected salary range");
  });

  test("print sheet writes the URL under each QR code", async ({ page }) => {
    await page.goto("/sponsor/print");
    const urls = await page.locator(".qr-url").allTextContents();
    expect(urls).toEqual(["buy.stripe.com/cNi3cv4eG6CpcnP1b44AU06", "hrdevfest.org/sponsor"]);
  });

  test("reservation form has no budget-year or PO fields", async ({ page }) => {
    await page.goto("/sponsor");
    const form = page.locator("#reserve form");
    await expect(form.locator('[name="fields_pay_year"], [name="fields_po_required"]')).toHaveCount(0);
    await expect(form.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "https://revolutionva.org/privacy/");
  });

  test("a filled honeypot skips Bento and goes to the thank-you page", async ({ page }) => {
    let bentoPosted = false;
    await page.route("**/track.bentonow.com/forms/**", (route) => {
      bentoPosted = true;
      return route.abort();
    });
    await page.goto("/sponsor#reserve");
    const form = page.locator("#reserve form");
    await form.locator('[name="fields_first_name"]').fill("Test");
    await form.locator('[name="fields_last_name"]').fill("Bot");
    await form.locator('[name="email"]').fill("bot@example.com");
    await form.locator('[name="fields_company"]').fill("Example");
    await form.locator('[name="fields_package"]').selectOption({ index: 1 });
    await form.locator("[data-honeypot]").fill("spam", { force: true });
    await page.getByRole("button", { name: "Reserve your sponsorship" }).click();
    await expect(page).toHaveURL(/\/sponsor\/thank-you\/?$/);
    expect(bentoPosted).toBe(false);
  });

  test("sponsor thank-you page loads", async ({ page }) => {
    await page.goto("/sponsor/thank-you");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

test.describe("Sponsor page on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("tables stay tables without sideways scrolling", async ({ page }) => {
    await page.goto("/sponsor");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    for (const table of await page.getByTestId("glance-table").all()) {
      await expect(table).toHaveCSS("display", "table");
      const [box, parent] = await table.evaluate((t) => [t.scrollWidth, t.parentElement!.clientWidth]);
      expect(box).toBeLessThanOrEqual(parent);
    }
  });

  test("six employers before and more, swipe rows, one-column FAQ, full-width buttons", async ({ page }) => {
    await page.goto("/sponsor");
    await expect(page.getByTestId("employers").locator("li:not([data-employers-toggle-item]):visible")).toHaveCount(6);
    for (const region of ["Package cards", "Partnership cards", "DevFest 2026 photos"]) {
      const row = page.getByRole("region", { name: region });
      expect(await row.evaluate((el) => el.scrollWidth - el.clientWidth), region).toBeGreaterThan(0);
    }
    const faq = page.getByTestId("sponsor-faq").locator("details");
    const [a, b] = await Promise.all([0, 1].map(async (i) => (await faq.nth(i).boundingBox())!));
    expect(b.y).toBeGreaterThan(a.y + a.height - 1);
    const reasons = page.getByTestId("reasons").locator("> div");
    const [r1, r2] = await Promise.all([0, 1].map(async (i) => (await reasons.nth(i).boundingBox())!));
    expect(r2.y).toBeGreaterThan(r1.y + r1.height - 1);
    const width = page.viewportSize()!.width;
    for (const button of [page.locator("header").first().getByRole("link", { name: "Reserve your sponsorship" }), page.locator("header").first().getByRole("link", { name: "Download PDF" }), page.locator("#reserve").getByRole("button", { name: "Reserve your sponsorship" })]) {
      expect((await button.boundingBox())!.width).toBeGreaterThan(width - 2 * 56);
    }
  });
});
