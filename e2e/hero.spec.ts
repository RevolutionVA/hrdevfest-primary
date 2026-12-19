import type { Page } from "@playwright/test";
import { test, expect, HUMANITIX_URL } from "./test";
import { testimonials } from "../src/data/testimonials";

// The homepage hero: nav, headline, offer box by sale phase, landmark art and proof band

const offerCases = [
  {
    at: "2026-12-19T12:00:00-05:00",
    phase: "early-bird",
    name: "Early Bird",
    tag: "12 days left",
    price: "$35",
    terms: "through Dec 31, 2026, plus booking fee",
    cta: "Get Early Bird tickets",
    note: "General Admission is $50 from Jan 1.",
  },
  { at: "2026-12-30T12:00:00-05:00", phase: "early-bird", tag: "1 day left" },
  { at: "2026-12-31T23:30:00-05:00", phase: "early-bird", tag: "Last day" },
  {
    at: "2027-01-01T00:00:00-05:00",
    phase: "general-admission",
    name: "General Admission",
    tag: "On sale now",
    price: "$50",
    terms: "plus booking fee",
    cta: "Get tickets",
    note: "Groups of 5 or more save 25%.",
  },
  {
    at: "2027-04-17T00:00:00-04:00",
    phase: "last-minute",
    name: "Last Minute",
    tag: "Final week",
    price: "$100",
    terms: "plus booking fee",
    cta: "Get tickets",
    note: "",
  },
];

test.describe("Homepage hero offer", () => {
  for (const c of offerCases) {
    test(`on ${c.at} the offer box shows ${c.phase} (${c.tag})`, async ({ page }) => {
      await page.clock.setFixedTime(new Date(c.at));
      await page.goto("/");
      const box = page.getByTestId("offer-box");
      await expect(box).toHaveAttribute("data-phase", c.phase);
      await expect(box.locator('[data-offer="tag"]')).toHaveText(c.tag);
      for (const key of ["name", "price", "terms", "cta", "note"] as const) {
        if (c[key] !== undefined) await expect(box.locator(`[data-offer="${key}"]`)).toHaveText(c[key]);
      }
      const cta = box.locator('[data-offer="cta"]');
      await expect(cta).toHaveAttribute("href", HUMANITIX_URL);
      await expect(cta).not.toHaveAttribute("target", "_blank");
      await expect(box).toContainText("Includes admission, lunch, two concession tickets and the post-event reception.");
    });
  }
});

test.describe("Homepage hero layout", () => {
  const visibleNavLinks = (page: Page) =>
    page.getByTestId("hero-nav-links").locator("a:visible, summary:visible").allTextContents().then((t) => t.map((s) => s.trim()));

  test("on a phone the nav is the emblem and Tickets, then Speakers, Venue, FAQ and Sponsor", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/");
    const nav = page.locator("nav[aria-label=Primary]");
    const brand = (await nav.getByRole("link", { name: /Hampton Roads/ }).boundingBox())!;
    const tickets = (await nav.getByRole("link", { name: "Tickets", exact: true }).boundingBox())!;
    const links = (await page.getByTestId("hero-nav-links").boundingBox())!;
    expect(Math.abs(brand.y + brand.height / 2 - (tickets.y + tickets.height / 2))).toBeLessThan(4);
    expect(links.y).toBeGreaterThanOrEqual(tickets.y + tickets.height - 1);
    expect(await visibleNavLinks(page)).toEqual(["Speakers", "Venue", "FAQ", "Sponsor"]);
  });

  for (const { width, links } of [
    { width: 900, links: ["Speakers", "Venue", "Past years", "FAQ", "Sponsor"] },
    { width: 1100, links: ["About", "Speakers", "Venue", "Past years", "FAQ", "Sponsor"] },
    { width: 1280, links: ["About", "Speakers", "Venue", "Testimonials", "Past years", "FAQ", "Sponsor"] },
  ]) {
    test(`at ${width}px the nav is one row`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const nav = page.locator("nav[aria-label=Primary]");
      const centers = await Promise.all(
        [nav.getByRole("link", { name: /Hampton Roads/ }), page.getByTestId("hero-nav-links"), nav.getByRole("link", { name: "Tickets", exact: true })].map(
          async (l) => {
            const b = (await l.boundingBox())!;
            return b.y + b.height / 2;
          }
        )
      );
      expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(4);
      expect(await visibleNavLinks(page)).toEqual(links);
    });
  }

  test("at 390px the first screen shows the headline, date, venue, price and ticket button", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/");
    const hero = page.locator(".hero-section");
    for (const locator of [
      hero.getByRole("heading", { level: 1 }),
      hero.locator("time"),
      hero.getByText("Zeiders American Dream Theater, Virginia Beach"),
      hero.locator('[data-offer="price"]'),
      hero.locator('[data-offer="cta"]'),
    ]) {
      await expect(locator).toBeInViewport({ ratio: 1 });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test("under 560px the ticket and updates buttons are full width", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto("/");
    const box = (await page.getByTestId("offer-box").boundingBox())!;
    const cta = (await page.locator('[data-offer="cta"]').boundingBox())!;
    expect(cta.width).toBeGreaterThan(box.width * 0.85);
    const updates = (await page.locator(".hero-section").getByRole("link", { name: "Get event updates" }).boundingBox())!;
    expect(Math.round(updates.width)).toBe(Math.round(box.width));
  });

  test("the art sits beside the text from 1010px and below it under 1010px", async ({ page }) => {
    const place = async (width: number) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const box = (await page.getByTestId("offer-box").boundingBox())!;
      const art = (await page.getByTestId("hero-art").boundingBox())!;
      return { beside: art.x >= box.x + box.width - 1 && art.y < box.y, below: art.y >= box.y + box.height };
    };
    expect(await place(1009)).toEqual({ beside: false, below: true });
    expect(await place(1010)).toEqual({ beside: true, below: false });
  });

  for (const width of [390, 1280]) {
    test(`at ${width}px every hero link and button is at least 44px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const targets = page.locator(".hero-section").locator("a:visible, button:visible, summary:visible");
      expect(await targets.count()).toBeGreaterThan(5);
      for (const target of await targets.all()) {
        const b = (await target.boundingBox())!;
        expect.soft(b.height, await target.innerText()).toBeGreaterThanOrEqual(44);
        expect.soft(b.width, await target.innerText()).toBeGreaterThanOrEqual(44);
      }
    });
  }
});

test.describe("Homepage landmark art", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  const T0 = new Date("2026-12-19T12:00:00-05:00").getTime();

  // Pause the clock before the page loads so the dissolve only moves when the test moves time
  const open = async (page: Page) => {
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto("/");
    await page.waitForFunction(() =>
      [...document.querySelectorAll<HTMLImageElement>("[data-art-slide] img")].every((img) => img.complete && img.naturalWidth > 0)
    );
    return page.getByTestId("hero-art");
  };

  const expectShowing = async (art: ReturnType<Page["getByTestId"]>, id: string) => {
    await expect(art).toHaveAttribute("data-art-active", id);
    await expect(art.locator(`[data-art-slide="${id}"]`)).toHaveClass(/is-active/);
    await expect(art.locator(".is-active[data-art-slide]")).toHaveCount(1);
    await expect(art.locator(`[data-art-fig="${id}"]`)).not.toHaveAttribute("aria-hidden", "true");
    await expect(art.locator('[data-art-fig][aria-hidden="true"]')).toHaveCount(2);
  };

  test("dissolves from Neptune to the Bridge-Tunnel to the USS Wisconsin and back", async ({ page }) => {
    const art = await open(page);
    await expect(art.locator("img")).toHaveCount(3);
    for (const img of await art.locator("img").all()) await expect(img).toHaveAttribute("alt", "");
    await expect(art.locator('[data-art-fig="neptune"]')).toHaveText(/Fig\. 01\s*King Neptune\s*Virginia Beach Oceanfront/);

    await expectShowing(art, "neptune");
    await page.clock.runFor(5900);
    await expectShowing(art, "neptune");
    await page.clock.runFor(100);
    await expectShowing(art, "bridge-tunnel");
    await page.clock.runFor(6000);
    await expectShowing(art, "uss-wisconsin");
    await page.clock.runFor(6000);
    await expectShowing(art, "neptune");
  });

  test("Pause holds the current drawing and Play resumes", async ({ page }) => {
    const art = await open(page);
    const toggle = art.getByRole("button", { name: "Pause landmark art" });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveText("Pause");

    await page.clock.runFor(6000);
    await expectShowing(art, "bridge-tunnel");
    await toggle.click();
    const play = art.getByRole("button", { name: "Play landmark art" });
    await expect(play).toHaveText("Play");
    await page.clock.runFor(30000);
    await expectShowing(art, "bridge-tunnel");

    await play.click();
    await expect(art.getByRole("button", { name: "Pause landmark art" })).toBeVisible();
    await page.clock.runFor(6000);
    await expectShowing(art, "uss-wisconsin");
  });

  test("Play picks up the countdown where Pause stopped it", async ({ page }) => {
    const art = await open(page);
    await page.clock.runFor(6000);
    await expectShowing(art, "bridge-tunnel");
    await page.clock.runFor(4000);
    await art.getByRole("button", { name: "Pause landmark art" }).click();
    await page.clock.runFor(30000);
    await art.getByRole("button", { name: "Play landmark art" }).click();
    await page.clock.runFor(1900);
    await expectShowing(art, "bridge-tunnel");
    await page.clock.runFor(100);
    await expectShowing(art, "uss-wisconsin");
  });

  test("the ship sails right, bow first, and Pause stops it", async ({ page }) => {
    const art = await open(page);
    const ship = art.locator("[data-art-sail]");
    const sail = () =>
      ship.evaluate((el) => {
        const [animation] = el.getAnimations();
        if (!animation) return null;
        const frames = (animation.effect as KeyframeEffect).getKeyframes().map((k) => k.transform);
        return { state: animation.playState, frames };
      });
    expect(await sail()).toBeNull();

    await page.clock.runFor(12000);
    await expectShowing(art, "uss-wisconsin");
    expect(await sail()).toEqual({ state: "running", frames: ["translateX(-3%)", "translateX(6%)"] });

    await art.getByRole("button", { name: "Pause landmark art" }).click();
    expect((await sail())!.state).toBe("paused");
    await art.getByRole("button", { name: "Play landmark art" }).click();
    expect((await sail())!.state).toBe("running");
  });

  test("with reduced motion it stays on Neptune and hides the Pause button", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const art = await open(page);
    await expect(art.getByRole("button")).toBeHidden();
    await page.clock.runFor(30000);
    await expectShowing(art, "neptune");
    expect(await art.locator("[data-art-sail]").evaluate((el) => el.getAnimations().length)).toBe(0);
  });

  test("turning on reduced motion mid-cycle goes back to Neptune and stops", async ({ page }) => {
    const art = await open(page);
    await page.clock.runFor(6000);
    await expectShowing(art, "bridge-tunnel");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expectShowing(art, "neptune");
    await expect(art.getByRole("button")).toBeHidden();
    await page.clock.runFor(30000);
    await expectShowing(art, "neptune");
  });
});

test.describe("Homepage proof band", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  const T0 = new Date("2026-12-19T12:00:00-05:00").getTime();

  // Pause the clock before the page loads so the band only moves when the test moves time
  const open = async (page: Page) => {
    await page.clock.install({ time: T0 });
    await page.clock.pauseAt(T0 + 1000);
    await page.goto("/");
    const band = page.getByTestId("proof-band");
    await band.scrollIntoViewIfNeeded();
    return band;
  };

  // Later photos load a step ahead. Wait for the next one so the band can move on.
  const nextPhotoLoaded = (page: Page) =>
    page.waitForFunction(() =>
      [...document.querySelectorAll<HTMLElement>("[data-proof-photo]:not([hidden])")].every((fig) => {
        const img = fig.querySelector("img")!;
        return img.complete && img.naturalWidth > 0;
      })
    );

  const expectStep = async (band: ReturnType<Page["getByTestId"]>, photo: number, quote: number) => {
    await expect(band.locator("[data-proof-photo]").nth(photo)).toHaveClass(/is-active/);
    await expect(band.locator(".is-active[data-proof-photo]")).toHaveCount(1);
    await expect(band.locator("[data-proof-quote]").nth(quote)).toHaveClass(/is-active/);
    await expect(band.locator(".is-active[data-proof-quote]")).toHaveCount(1);
    await expect(band.locator("[data-proof-photo]:not([aria-hidden])")).toHaveCount(1);
    await expect(band.locator("[data-proof-quote]:not([aria-hidden])")).toHaveCount(1);
  };

  test("starts on a full-house photo and Travis Webb's quote", async ({ page }) => {
    await page.goto("/");
    const band = page.getByTestId("proof-band");
    const photo = band.locator(".is-active[data-proof-photo] img");
    await expect(photo).toBeVisible();
    await expect(photo).toHaveAttribute("alt", /auditorium/);
    expect(await photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    const quote = band.locator(".is-active[data-proof-quote]");
    await expect(band.locator(".is-active[data-proof-photo]")).toContainText("DevFest 2026 · Photo: Linda Nichols");
    await expect(quote).toContainText("“Hampton Roads DevFest is the center of the tech universe for this area.”");
    await expect(quote).toContainText("Travis Webb");
    await expect(quote).toContainText("Director of Applied AI at Vista");
    await expect(band).not.toContainText(/placeholder|\[year\]|\[credit\]/i);
  });

  test("every photo has alt text and a credit, and every quote is word for word from its testimonial", async ({ page }) => {
    await page.goto("/");
    const band = page.getByTestId("proof-band");
    const photos = band.locator("[data-proof-photo]");
    await expect(photos).toHaveCount(8);
    for (const figure of await photos.all()) {
      await expect(figure.locator("img")).toHaveAttribute("alt", /\w{4,}/);
      await expect(figure.locator("figcaption")).toHaveText(/^DevFest 2026 · Photo: \S/);
    }

    const quotes = band.locator("[data-proof-quote]");
    const pulled = testimonials.filter((t) => t.pullQuote);
    await expect(quotes).toHaveCount(pulled.length);
    const names = await quotes.locator("figcaption span:first-child").allTextContents();
    expect(names[0]).toBe("Travis Webb");
    expect([...names].sort()).toEqual(pulled.map((t) => t.name).sort());
    for (const [i, name] of names.entries()) {
      const t = testimonials.find((t) => t.name === name)!;
      expect(t.quote).toContain(t.pullQuote!);
      await expect(quotes.nth(i).locator("blockquote")).toHaveText(`“${t.pullQuote}”`);
    }
  });

  test("changes the photo and the quote together every 8 seconds", async ({ page }) => {
    const band = await open(page);
    await expectStep(band, 0, 0);
    await nextPhotoLoaded(page);
    await page.clock.runFor(7900);
    await expectStep(band, 0, 0);
    await page.clock.runFor(100);
    await expectStep(band, 1, 1);
    for (let step = 2; step <= 8; step++) {
      await nextPhotoLoaded(page);
      await page.clock.runFor(8000);
      await expectStep(band, step % 8, step % 4);
    }
  });

  test("Pause holds the photo and the quote, and Play resumes", async ({ page }) => {
    const band = await open(page);
    const pause = band.getByRole("button", { name: "Pause photos and quotes" });
    await expect(pause).toBeVisible();
    await expect(pause).toHaveText("Pause");
    await nextPhotoLoaded(page);
    await page.clock.runFor(4000);
    await pause.click();
    await expect(band.getByRole("button", { name: "Play photos and quotes" })).toHaveText("Play");
    await page.clock.runFor(30000);
    await expectStep(band, 0, 0);
    await band.getByRole("button", { name: "Play photos and quotes" }).click();
    await page.clock.runFor(3900);
    await expectStep(band, 0, 0);
    await page.clock.runFor(100);
    await expectStep(band, 1, 1);
  });

  test("with reduced motion it stays on the first photo and quote and loads no others", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const band = await open(page);
    await expect(band.getByRole("button")).toBeHidden();
    await page.clock.runFor(30000);
    await expectStep(band, 0, 0);
    await expect(band.locator("[data-proof-photo][hidden]")).toHaveCount(7);
  });

  for (const width of [390, 1280]) {
    test(`keeps its height as it changes at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      const band = await open(page);
      const toggle = band.getByRole("button", { name: "Pause photos and quotes" });
      const box = (await toggle.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);

      const height = (await band.boundingBox())!.height;
      for (let step = 1; step < 8; step++) {
        await nextPhotoLoaded(page);
        await page.clock.runFor(8000);
        await expectStep(band, step, step % 4);
        expect((await band.boundingBox())!.height, `step ${step}`).toBe(height);
      }
    });
  }
});
