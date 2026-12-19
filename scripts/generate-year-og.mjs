/**
 * Share images (1200x630) for past DevFests that have no event photos.
 * Years with photos use their cover photo instead (see src/pages/[year]/index.astro).
 * Draws the year in outlined numerals on the blueprint paper, like the /events cards.
 *
 * Usage: yarn generate:year-og
 * Writes public/og/<year>.png. Needs the Playwright Chromium the e2e tests use.
 */
import { chromium } from "@playwright/test";
import { readdirSync, readFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const eventsDir = resolve(root, "src/content/events");
const outDir = resolve(root, "public/og");
mkdirSync(outDir, { recursive: true });

const events = readdirSync(eventsDir)
  .map((dir) => JSON.parse(readFileSync(resolve(eventsDir, dir, "event.json"), "utf8")))
  .filter((e) => e.isArchive && !(e.photos?.length));

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const date = (iso) =>
  new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

const page = (e) => `<!doctype html><html><head><style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; padding: 24px; background: #0b3d6e; color: #f4f8fc;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    background-image: linear-gradient(rgb(255 255 255 / .045) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / .045) 1px, transparent 1px),
      linear-gradient(rgb(255 255 255 / .025) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / .025) 1px, transparent 1px);
    background-size: 100px 100px, 100px 100px, 20px 20px, 20px 20px; }
  .frame { height: 100%; border: 1px solid #dbe6f1; outline: 1px solid #dbe6f1; outline-offset: 6px;
    display: flex; flex-direction: column; justify-content: space-between; padding: 56px 64px; }
  .mono { font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; text-transform: uppercase; letter-spacing: .24em; font-size: 22px; color: #c6d6e8; }
  .year { font-size: 260px; font-weight: 800; line-height: .9; letter-spacing: -.02em; color: transparent; -webkit-text-stroke: 4px #f4f8fc; }
  .title { font-size: 44px; font-weight: 800; line-height: 1.1; }
  .meta { margin-top: 12px; font-size: 26px; color: #c6d6e8; }
  .meta b { color: #f4f8fc; }
</style></head><body><div class="frame">
  <p class="mono">Hampton Roads DevFest</p>
  <p class="year">${e.year}</p>
  <div><p class="title">Talks and speakers from DevFest ${e.year}</p>
  <p class="meta"><b>${date(e.date)}</b> &nbsp; ${esc(e.venue.name)}, ${esc(e.venue.city)}</p></div>
</div></body></html>`;

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const e of events) {
  await tab.setContent(page(e));
  await tab.screenshot({ path: resolve(outDir, `${e.year}.png`) });
  console.log(`public/og/${e.year}.png`);
}
await browser.close();
