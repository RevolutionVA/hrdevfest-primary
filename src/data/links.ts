export const SPEAKER_NOMINATION_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScLNC9NaqqNgkkqZMoTUKExBa00DAC5370ggyUx8e62SZue2g/viewform";

// Plain Humanitix event page, without the popup query string.
export const TICKETS_PAGE_URL =
  "https://events.humanitix.com/hampton-roads-devfest-2027";

// Ticket links use this widget URL. popup.js hooks any a[href*="widget=popup"] and
// opens a checkout overlay. Without JavaScript, the same URL is still the Humanitix tickets page.
export const TICKETS_URL =
  "https://events.humanitix.com/hampton-roads-devfest-2027/tickets?widget=popup";

export const HUMANITIX_POPUP_SCRIPT_URL =
  "https://events.humanitix.com/scripts/widgets/popup.js";
