// 2027 ticket sale phases. One record per phase, chosen by today's date in Eastern time, drives the hero
// offer box, the ticket cards and the closing ticket box. The page renders the build-day phase, then the
// browser re-picks it on load, because the site only rebuilds when code changes.
// Dates match the Humanitix setup (checked Dec 19, 2026): Early Bird ends Dec 31 11:59pm ET,
// General Admission runs Jan 1 to Apr 16, Last Minute starts Apr 17 12:00am ET.

export type TicketPhaseId = "early-bird" | "general-admission" | "last-minute";

export interface TicketPhase {
  id: TicketPhaseId;
  /** First day on sale, YYYY-MM-DD in Eastern time. */
  startsOn: string;
  /** Last day on sale, YYYY-MM-DD in Eastern time. Only Early Bird counts down. */
  endsOn?: string;
  name: string;
  price: string;
  terms: string;
  cta: string;
  /** Short status tag. Early Bird's is the countdown, built by offerTag(). */
  tag?: string;
  /** What changes next. Empty when there is nothing to add. */
  note: string;
}

export const ticketPhases: TicketPhase[] = [
  {
    id: "early-bird",
    startsOn: "2026-10-29",
    endsOn: "2026-12-31",
    name: "Early Bird",
    price: "$35",
    terms: "through Dec 31, 2026, plus booking fee",
    cta: "Get Early Bird tickets",
    note: "General Admission is $50 from Jan 1.",
  },
  {
    id: "general-admission",
    startsOn: "2027-01-01",
    name: "General Admission",
    price: "$50",
    terms: "plus booking fee",
    cta: "Get tickets",
    tag: "On sale now",
    note: "Groups of 5 or more save 25%.",
  },
  {
    id: "last-minute",
    startsOn: "2027-04-17",
    name: "Last Minute",
    price: "$100",
    terms: "plus booking fee",
    cta: "Get tickets",
    tag: "Final week",
    note: "",
  },
];

export const OFFER_INCLUDES = "Includes admission, lunch, two concession tickets and the post-event reception.";

const easternDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today's calendar date in Eastern time, as YYYY-MM-DD. */
export function easternDay(now: Date): string {
  return easternDate.format(now);
}

function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86_400_000);
}

/** The phase on sale on a given day: the latest one that has started. Before any start, the first. */
export function phaseOn(now: Date): TicketPhase {
  const today = easternDay(now);
  return ticketPhases.filter((phase) => phase.startsOn <= today).at(-1) ?? ticketPhases[0];
}

/** The red tag: "12 days left", "1 day left" and "Last day" for a countdown, else the phase's own tag. */
export function offerTag(phase: TicketPhase, now: Date): string {
  if (!phase.endsOn) return phase.tag ?? "";
  const left = daysBetween(easternDay(now), phase.endsOn);
  if (left > 1) return `${left} days left`;
  if (left === 1) return "1 day left";
  return "Last day";
}

export interface Offer {
  phase: TicketPhaseId;
  name: string;
  tag: string;
  price: string;
  terms: string;
  cta: string;
  note: string;
  /** The closing ticket box's line under the price, as in "Early Bird, through Dec 31, 2026, plus booking fee" */
  line: string;
}

/** Everything the offer box shows on a given day. */
export function offerOn(now: Date): Offer {
  const phase = phaseOn(now);
  return {
    phase: phase.id,
    name: phase.name,
    tag: offerTag(phase, now),
    price: phase.price,
    terms: phase.terms,
    cta: phase.cta,
    note: phase.note,
    line: `${phase.name}, ${phase.terms}`,
  };
}

// Ticket cards. Each phase shows the tiers that matter then; only tiers on sale get a button.
export type TicketTierId = TicketPhaseId | "vip";

export interface TicketCard {
  tier: TicketTierId;
  name: string;
  price: string;
  blurb: string;
  tag: string;
  /** Button label. Empty when the tier is not on sale yet. */
  cta: string;
}

const tiers: Record<TicketTierId, Pick<TicketCard, "tier" | "name" | "price" | "blurb">> = {
  "early-bird": { tier: "early-bird", name: "Early Bird", price: "$35", blurb: "Our lowest price. Includes two concession tickets." },
  "general-admission": { tier: "general-admission", name: "General Admission", price: "$50", blurb: "The standard ticket. Includes two concession tickets." },
  vip: { tier: "vip", name: "VIP", price: "$100", blurb: "Adds reserved seating, a VIP badge, five concession tickets and a thank-you gift." },
  "last-minute": { tier: "last-minute", name: "Last Minute", price: "$100", blurb: "Final-week pricing. Includes two concession tickets." },
};

const onSale = (tier: TicketTierId, tag: string, cta: string): TicketCard => ({ ...tiers[tier], tag, cta });
const notYet = (tier: TicketTierId, tag: string): TicketCard => ({ ...tiers[tier], tag, cta: "" });

export const ticketCardsByPhase: Record<TicketPhaseId, TicketCard[]> = {
  "early-bird": [onSale("early-bird", "On sale through Dec 31", "Get Early Bird"), notYet("general-admission", "On sale Jan 1"), onSale("vip", "On sale now", "Get VIP")],
  "general-admission": [onSale("general-admission", "On sale now", "Get tickets"), onSale("vip", "On sale now", "Get VIP"), notYet("last-minute", "From Apr 17")],
  "last-minute": [onSale("last-minute", "On sale now", "Get tickets"), onSale("vip", "On sale now", "Get VIP")],
};

export const GROUP_DISCOUNT = "Bringing your team? Groups of 5 or more get 25% off General Admission ($37.50 a ticket), starting January 1.";

// The one refund sentence, used everywhere refunds come up
export const REFUND_POLICY = "Ticket refunds are available through March 24, 2027. Humanitix adds a booking fee at checkout, and that fee is nonrefundable.";
