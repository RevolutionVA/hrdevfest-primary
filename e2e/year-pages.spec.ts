import { test, expect } from "./test";

// Expected counts, worked out by hand from src/content/events/<year>/event.json.
// A talk is a schedule row with a speaker; speakers include people who appear only in the schedule.
const years = [
  { year: "2026", n: "6th", talks: 8, speakers: 9, tracks: 1, date: "Fri, Feb 27, 2026", venue: "Zeiders American Dream Theater, Virginia Beach" },
  { year: "2024", n: "5th", talks: 8, speakers: 9, tracks: 1, date: "Fri, May 31, 2024", venue: "Zeiders American Dream Theater, Virginia Beach" },
  { year: "2018", n: "4th", talks: 9, speakers: 9, tracks: 1, date: "Fri, Nov 16, 2018", venue: "Slover Library, Norfolk" },
  { year: "2017", n: "3rd", talks: 12, speakers: 12, tracks: 2, date: "Fri, Nov 10, 2017", venue: "Chesapeake Conference Center, Chesapeake" },
  { year: "2016", n: "2nd", talks: 13, speakers: 16, tracks: 2, date: "Fri, Nov 4, 2016", venue: "Issuetrak, Norfolk" },
  { year: "2015", n: "1st", talks: 14, speakers: 14, tracks: 2, date: "Sat, Nov 14, 2015", venue: "Issuetrak, Norfolk" },
];

test.describe("Year pages", () => {
  for (const y of years) {
    test(`/${y.year}: one h1, date and venue, intro, computed counts, share tags`, async ({ page }) => {
      await page.goto(`/${y.year}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Hampton Roads DevFest ${y.year}`);
      const header = page.locator("header").first();
      await expect(header).toContainText(y.date);
      await expect(header).toContainText(y.venue);
      await expect(header).toContainText(`Our ${y.n} DevFest brought`);
      await expect(page.locator("body")).not.toContainText(/annual/i);

      const counts = page.getByTestId("year-counts");
      await expect(counts.locator("dt")).toHaveText(["talks", "speakers"]);
      await expect(counts.locator("dd")).toHaveText([String(y.talks), String(y.speakers)]);
      await expect(page.getByTestId("speaker-card")).toHaveCount(y.speakers);
      await expect(page.getByTestId("schedule-talk")).toHaveCount(y.talks);

      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", new RegExp(`^Our ${y.n} DevFest brought`));
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:\/\/hrdevfest\.org\/.+\.(jpg|png)$/);

      const lead = page.locator("#schedule p").first();
      await expect(lead).toHaveText(y.tracks === 1 ? /^One track\./ : /^Two tracks, grouped by time slot\./);
    });

    test(`/${y.year}: the switcher marks the year and links back to 2027`, async ({ page }) => {
      await page.goto(`/${y.year}`);
      const switcher = page.getByRole("navigation", { name: "Past events" });
      await expect(switcher.getByRole("link", { name: "Past events" })).toHaveAttribute("href", "/events");
      await expect(switcher.getByRole("link", { name: y.year, exact: true })).toHaveAttribute("aria-current", "page");
      await expect(switcher.locator("[aria-current]")).toHaveCount(1);
      await expect(switcher.getByRole("link", { name: "DevFest 2027 is on sale" })).toHaveAttribute("href", "/");
      for (const link of await switcher.getByRole("link").all()) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    });
  }

  test("/2026 schedule shows start and end times and plain break rows", async ({ page }) => {
    await page.goto("/2026");
    const times = page.getByTestId("slot-time");
    await expect(times.first()).toHaveText("8:00 – 8:45 AM");
    await expect(times.filter({ hasText: "11:15 AM – 12:00 PM" })).toHaveCount(1);
    await expect(page.getByTestId("schedule-break").filter({ hasText: /^Lunch$/ })).toHaveCount(1);
    await expect(page.locator("#schedule")).not.toContainText("included with your ticket");
    await expect(page.locator("#schedule")).toContainText("Peter Wallace and Bojan Duric, City of Virginia Beach");
    await expect(page.locator("#schedule")).toContainText("Kevin Griffin, RevolutionVA");
  });

  test("/2026 abstracts are closed until a talk is opened", async ({ page }) => {
    await page.goto("/2026");
    const talk = page.locator("#schedule details").first();
    await expect(talk).not.toHaveAttribute("open");
    await talk.locator("summary").click();
    await expect(talk).toHaveAttribute("open");
    await expect(talk.locator("summary")).toContainText("Lionel Sapp");
  });

  test("/2026 has cards for the schedule-only speakers", async ({ page }) => {
    await page.goto("/2026");
    for (const [name, role] of [
      ["Peter Wallace", "CIO, City of Virginia Beach"],
      ["Bojan Duric", "Chief Data Officer, City of Virginia Beach"],
      ["Kevin Griffin", "President, RevolutionVA"],
    ]) {
      const card = page.getByTestId("speaker-card").filter({ has: page.getByRole("heading", { name, exact: true }) });
      await expect(card).toContainText(role);
    }
  });

  test("a speaker bio opens from its Bio toggle", async ({ page }) => {
    await page.goto("/2026");
    const card = page.getByTestId("speaker-card").filter({ has: page.getByRole("heading", { name: "Ian Taylor" }) });
    const bio = card.locator("details");
    await expect(bio).not.toHaveAttribute("open");
    await bio.getByText("Bio", { exact: true }).click();
    await expect(card).toContainText("Economics Department Chair");
  });

  test("two-track years label each talk with its room", async ({ page }) => {
    await page.goto("/2017");
    const slot = page.getByTestId("schedule-slot").filter({ hasText: "11:00 AM – 12:00 PM" });
    await expect(slot.getByTestId("schedule-talk")).toHaveCount(2);
    await expect(slot).toContainText("Room 1 · Michael Rollins");
    await expect(slot).toContainText("Room 2 · Chida Sadayappan");
  });

  test("past schedules drop the attendee instructions", async ({ page }) => {
    await page.goto("/2017");
    await expect(page.locator("#schedule")).not.toContainText("TBD");
    await page.goto("/2016");
    await expect(page.locator("#schedule")).not.toContainText("bring your ticket");
  });

  test("/2026 photos show six, then all twelve", async ({ page }) => {
    await page.goto("/2026");
    const figures = page.locator("#photos figure");
    await expect(figures).toHaveCount(12);
    await expect(page.locator("#photos figure:visible")).toHaveCount(6);
    await expect(figures.first().locator("figcaption")).toContainText("Photo: ");
    const toggle = page.locator("[data-photos-toggle]");
    await expect(toggle).toHaveAccessibleName("See all 12 photos");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#photos figure:visible")).toHaveCount(12);
    await expect(toggle).toHaveAccessibleName("Show fewer photos");
  });

  test("years without photos have no photo section", async ({ page }) => {
    await page.goto("/2017");
    await expect(page.locator("#photos")).toHaveCount(0);
  });

  test("/2026 sponsors are grouped by tier", async ({ page }) => {
    await page.goto("/2026");
    const sponsors = page.locator("#sponsors");
    await expect(sponsors.getByRole("heading", { level: 3 })).toHaveText(["Platinum sponsors", "Gold sponsors", "Silver sponsors", "Community partners"]);
    await expect(sponsors.getByTestId("sponsor-tile")).toHaveCount(12);
    await expect(sponsors.getByRole("img", { name: "TECHEAD" })).toBeVisible();
  });

  test("sponsor names use one spelling", async ({ page }) => {
    await page.goto("/2017");
    await expect(page.locator("#sponsors").getByRole("img", { name: "RevolutionVA" })).toBeVisible();
    await page.goto("/2018");
    await expect(page.locator("#sponsors").getByRole("img", { name: "Issuetrak" })).toBeVisible();
    await expect(page.locator("body")).not.toContainText("IssueTrak");
  });

  test("/2024 has no sponsor section", async ({ page }) => {
    await page.goto("/2024");
    await expect(page.locator("#sponsors")).toHaveCount(0);
  });

  test("the 2027 band offers the same ticket as the homepage", async ({ page }) => {
    for (const when of ["2026-12-20T12:00:00-05:00", "2027-02-01T12:00:00-05:00", "2027-04-20T12:00:00-04:00"]) {
      await page.clock.setFixedTime(new Date(when));
      await page.goto("/");
      const home = page.getByTestId("offer-box");
      const price = await home.locator('[data-offer="price"]').textContent();
      const cta = await home.locator('[data-offer="cta"]').textContent();
      await page.goto("/2018");
      const band = page.getByTestId("band-2027");
      await expect(band.getByRole("heading", { level: 2 })).toHaveText("DevFest returns April 23, 2027");
      await expect(band.locator('[data-offer="price"]')).toHaveText(price!);
      await expect(band.locator('[data-offer="cta"]')).toHaveText(cta!);
      await expect(band.getByRole("link", { name: "Get event updates" })).toHaveAttribute("href", "/#signup");
    }
  });
});

test.describe("Past events index", () => {
  test("cards run newest first with computed chips", async ({ page }) => {
    await page.goto("/events");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Past events");
    await expect(page.locator("header p")).toHaveText(/^Six DevFests since 2015\./);
    const cards = page.getByTestId("event-card");
    await expect(cards.getByRole("heading", { level: 2 })).toHaveText(years.map((y) => `DevFest ${y.year}`));
    for (const [i, y] of years.entries()) {
      const card = cards.nth(i);
      await expect(card.getByRole("listitem")).toHaveText([`${y.talks} talks`, `${y.speakers} speakers`]);
      await expect(card.getByRole("link", { name: `See DevFest ${y.year} talks and speakers` })).toHaveAttribute("href", `/${y.year}`);
    }
    await expect(page.getByTestId("band-2027")).toBeVisible();
  });
});

test.describe("Year pages on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("schedule times sit above the talk title", async ({ page }) => {
    await page.goto("/2026");
    const slot = page.getByTestId("schedule-slot").nth(2);
    const time = (await slot.getByTestId("slot-time").boundingBox())!;
    const talk = (await slot.getByTestId("schedule-talk").boundingBox())!;
    expect(talk.y).toBeGreaterThanOrEqual(time.y + time.height - 1);
  });

  test("sponsor tiles sit two per row", async ({ page }) => {
    await page.goto("/2017");
    const tiles = page.locator("#sponsors").getByTestId("sponsor-tile");
    const [a, b, c] = await Promise.all([0, 1, 2].map(async (i) => (await tiles.nth(i).boundingBox())!));
    expect(Math.abs(a.y - b.y)).toBeLessThan(2);
    expect(c.y).toBeGreaterThan(a.y + a.height - 1);
  });

  test("speaker and event cards stack in one column", async ({ page }) => {
    await page.goto("/2015");
    const cards = page.getByTestId("speaker-card");
    const [a, b] = await Promise.all([0, 1].map(async (i) => (await cards.nth(i).boundingBox())!));
    expect(b.y).toBeGreaterThan(a.y + a.height - 1);
    await page.goto("/events");
    const events = page.getByTestId("event-card");
    const [e1, e2] = await Promise.all([0, 1].map(async (i) => (await events.nth(i).boundingBox())!));
    expect(e2.y).toBeGreaterThan(e1.y + e1.height - 1);
  });

  test("photos become a swipe row", async ({ page }) => {
    await page.goto("/2024");
    const row = page.getByRole("region", { name: "Event photos" });
    const scroll = await row.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(scroll).toBeGreaterThan(0);
  });
});
