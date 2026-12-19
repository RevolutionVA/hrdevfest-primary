// 2027 sponsors. One record drives the homepage credits and the prospectus availability,
// so adding a paid commitment here updates both. Tier names match the 2027 prospectus in sponsor.ts.
// media-sponsor is homepage credit only (cashless community media); it is not a paid package
// and is intentionally omitted from packageTiers / partnerships so it never marks inventory sold.
import { glance, overviewTables, partnerships, schedule, type ScheduleItem } from './sponsor';

export type Sponsor2027Tier =
  | 'presenting'
  | 'main-stage'
  | 'featured'
  | 'community'
  | 'reception-partner'
  | 'lunch-partner'
  | 'scholarship-partner'
  | 'popup-series-partner'
  | 'coffee-partner'
  | 'lanyard-partner'
  | 'media-sponsor';

export const sponsor2027TierLabels: Record<Sponsor2027Tier, string> = {
  presenting: 'Presenting Sponsor',
  'main-stage': 'Main Stage Sponsor',
  featured: 'Featured Sponsor',
  community: 'Community Sponsor',
  'reception-partner': 'Post-Event Reception Partner',
  'lunch-partner': 'Lunch Partner',
  'scholarship-partner': 'Scholarship Partner',
  'popup-series-partner': 'Pop-up Series Partner',
  'coffee-partner': 'Coffee Partner',
  'lanyard-partner': 'Lanyard Partner',
  'media-sponsor': 'Media Sponsor',
};

// Homepage render order, top down by level
export const sponsor2027TierOrder: Sponsor2027Tier[] = [
  'presenting',
  'main-stage',
  'reception-partner',
  'featured',
  'lunch-partner',
  'scholarship-partner',
  'popup-series-partner',
  'coffee-partner',
  'lanyard-partner',
  'community',
  'media-sponsor',
];

// Naming credits offered in the prospectus, shown with the sponsor's card
const sponsor2027TierCredits: Partial<Record<Sponsor2027Tier, (name: string) => string>> = {
  presenting: (name) => `DevFest presented by ${name}`,
  'main-stage': (name) => `${name} Main Stage`,
  'reception-partner': (name) => `DevFest Reception presented by ${name}`,
  'popup-series-partner': (name) => `Pop-up Meetup presented by ${name}`,
};

export interface Sponsor2027 {
  name: string;
  logo: string;
  url: string;
  tier: Sponsor2027Tier;
  /** Show the name as text next to the logo, for icon-only logos. */
  showName?: boolean;
  /** Name in running text on the sponsor page ("VEIN Mag"). */
  shortName?: string;
}

export const sponsors2027: Sponsor2027[] = [
  {
    name: 'Issuetrak',
    logo: 'issuetrak.png',
    url: 'https://www.issuetrak.com/',
    tier: 'main-stage',
  },
  {
    name: 'Stigian Consulting',
    logo: 'stigian-2027.png',
    url: 'https://stigian.com/',
    tier: 'reception-partner',
  },
  {
    name: 'Landstats',
    logo: 'landstats.png',
    url: 'https://www.landstats.com/',
    tier: 'featured',
  },
  {
    name: 'Marathon Consulting',
    logo: 'marathon.png',
    url: 'https://marathonus.com/',
    tier: 'featured',
  },
  {
    name: 'TECHEAD',
    logo: 'TECHEAD.png',
    url: 'https://www.techead.com',
    tier: 'scholarship-partner',
  },
  {
    name: 'Swift Kick',
    logo: 'swiftkick.png',
    url: 'https://consultwithgriff.com',
    tier: 'community',
  },
  {
    name: 'Hampton Roads VEIN Magazine',
    shortName: 'VEIN Mag',
    logo: 'vein.png',
    url: 'https://veinmag.wixsite.com/hrvein',
    tier: 'media-sponsor',
  },
];

export function sponsorCredit(sponsor: Sponsor2027): string | undefined {
  return sponsor2027TierCredits[sponsor.tier]?.(sponsor.name);
}

// Prospectus package names ("Featured Sponsor") and partnership ids map onto tier slugs
const packageTiers: Record<string, Sponsor2027Tier> = {
  'Presenting Sponsor': 'presenting',
  'Main Stage Sponsor': 'main-stage',
  'Featured Sponsor': 'featured',
  'Community Sponsor': 'community',
};

export function tierForPackage(packageName: string): Sponsor2027Tier | undefined {
  return packageTiers[packageName];
}

export function tierForPartnership(partnershipId: string): Sponsor2027Tier | undefined {
  // Only paid partnership ids from sponsor.ts map to inventory (not display-only tiers like media-sponsor).
  return partnerships.some((partner) => partner.id === partnershipId)
    ? (partnershipId as Sponsor2027Tier)
    : undefined;
}

/** How many slots an offering has, read from its prospectus "available" text ("1 exclusive", "5", "Unlimited"). */
function capacity(available: string): number {
  const count = parseInt(available, 10);
  return Number.isNaN(count) ? Infinity : count;
}

export function sponsorsInTier(tier: Sponsor2027Tier): Sponsor2027[] {
  return sponsors2027.filter((sponsor) => sponsor.tier === tier);
}

export function isOfferingClaimed(tier: Sponsor2027Tier | undefined, available: string): boolean {
  return tier !== undefined && sponsorsInTier(tier).length >= capacity(available);
}

export function claimedByName(tier: Sponsor2027Tier | undefined): string | undefined {
  if (!tier) return undefined;
  const names = sponsorsInTier(tier).map((sponsor) => sponsor.name);
  return names.length > 0 ? names.join(', ') : undefined;
}

/**
 * Availability text for open prospectus rows: "N remaining" when a counted
 * allotment is partly claimed, else the default from sponsor.ts ("1 exclusive", "5", "Unlimited").
 * Fully claimed offerings are omitted from the prospectus (see openGlance and openPartnerships).
 */
export function offeringAvailability(tier: Sponsor2027Tier | undefined, available: string): string {
  if (isOfferingClaimed(tier, available)) return `Claimed by ${claimedByName(tier)}`;
  const claimed = tier ? sponsorsInTier(tier).length : 0;
  const total = capacity(available);
  return claimed > 0 && Number.isFinite(total) ? `${total - claimed} remaining` : available;
}

/** Packages still open to buy. Fully claimed exclusive items are left off the prospectus. */
export function openGlance() {
  return glance.filter((row) => !isOfferingClaimed(tierForPackage(row.package), row.available));
}

/** Partnerships still open to buy. Fully claimed exclusive items are left off the prospectus. */
export function openPartnerships() {
  return partnerships.filter((partner) => !isOfferingClaimed(tierForPartnership(partner.id), partner.available));
}

/** The sponsor-page schedule, with the reception row credited to the Reception Partner once claimed. */
export const sponsorSchedule: ScheduleItem[] = schedule.map((item) => {
  const host = item.reception ? sponsorsInTier('reception-partner')[0] : undefined;
  return host ? { ...item, what: `${sponsorCredit(host)}. Venue and time to be announced.` } : item;
});

/** Reservation form choices that are still open, packages then partnerships. */
export function openPackageOptions(): string[] {
  return [
    ...glance
      .filter((row) => !isOfferingClaimed(tierForPackage(row.package), row.available))
      .map((row) => `${row.package} (${row.price})`),
    ...partnerships
      .filter((partner) => !isOfferingClaimed(tierForPartnership(partner.id), partner.available))
      .map((partner) => `${partner.name} (${partner.price})`),
  ];
}

// ---- Sponsor page views: the overview tables, cards and "already sponsoring" line all read the records above ----

interface Offering {
  id: string;
  short: string;
  name: string;
  price: string;
  tickets: string;
  available: string;
  isPackage: boolean;
}

const offerings: Offering[] = [
  ...glance.map((row) => ({ id: row.id, short: row.short, name: row.package, price: row.price, tickets: row.tickets, available: row.available, isPackage: true })),
  ...partnerships.map((p) => ({ id: p.id, short: p.short, name: p.name, price: p.price, tickets: p.tickets, available: p.available, isPackage: false })),
];

function offering(id: string): Offering {
  const found = offerings.find((o) => o.id === id);
  if (!found) throw new Error(`Unknown sponsor offering: ${id}`);
  return found;
}

/** "1 open", "3 open", "Open" (no limit), or undefined once sold out. */
export function openStatus(id: string): string | undefined {
  const o = offering(id);
  const tier = id as Sponsor2027Tier;
  if (isOfferingClaimed(tier, o.available)) return undefined;
  const total = capacity(o.available);
  return Number.isFinite(total) ? `${total - sponsorsInTier(tier).length} open` : 'Open';
}

export interface OverviewRow {
  id: string;
  short: string;
  price: string;
  tickets: string;
  /** "1 open", "Open" or "Sold" */
  status: string;
  sold: boolean;
}

export const overview: { title: string; rows: OverviewRow[] }[] = overviewTables.map((table) => ({
  title: table.title,
  rows: table.ids.map((id) => {
    const o = offering(id);
    const status = openStatus(id);
    return { id, short: o.short, price: o.price, tickets: o.tickets, status: status ?? 'Sold', sold: !status };
  }),
}));

function displayName(sponsor: Sponsor2027): string {
  return sponsor.shortName ?? sponsor.name;
}

/** "A", "A and B", "A, B and C" */
export function joinNames(names: string[]): string {
  return names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

const tierShort = (tier: Sponsor2027Tier) => (tier === 'media-sponsor' ? 'Media' : offering(tier).short);

/**
 * "Issuetrak (Main Stage), Stigian Consulting (Reception), …": sold-out offerings first,
 * then shared tiers, each in overview order, then media credit.
 */
export function alreadySponsoringLine(): string {
  const order = overviewTables.flatMap((t) => t.ids) as Sponsor2027Tier[];
  const tiers = [...new Set(sponsors2027.map((s) => s.tier))];
  const rank = (tier: Sponsor2027Tier) => {
    if (tier === 'media-sponsor') return 2000;
    const soldOut = !openStatus(tier);
    return (soldOut ? 0 : 1000) + order.indexOf(tier);
  };
  return tiers
    .sort((a, b) => rank(a) - rank(b))
    .map((tier) => `${joinNames(sponsorsInTier(tier).map(displayName))} (${tierShort(tier)})`)
    .join(', ');
}
