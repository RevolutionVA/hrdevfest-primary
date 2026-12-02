import { test as base, expect } from "@playwright/test";

// Stub the Humanitix popup script so CI does not depend on events.humanitix.com loading.
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route("https://events.humanitix.com/scripts/widgets/popup.js", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: "/* stubbed Humanitix popup widget in Playwright */\n",
      }),
    );
    await use(page);
  },
});

export { expect };

export const HUMANITIX_URL = "https://events.humanitix.com/hampton-roads-devfest-2027/tickets?widget=popup";
export const HUMANITIX_POPUP_SCRIPT_URL = "https://events.humanitix.com/scripts/widgets/popup.js";
