import { getCollection, type CollectionEntry } from "astro:content";

/*
  Everything the year pages and /events show that is worked out from the event data:
  counts, the edition number, dates, schedule times and the speaker list.
  Nothing here is typed by hand, so the pages can't drift from the data.
*/

export type EventData = CollectionEntry<"events">["data"];
export type ScheduleRow = EventData["schedule"][number];
export type Speaker = EventData["speakers"][number];

/** Past events, newest first */
export async function pastEvents(): Promise<EventData[]> {
  return (await getCollection("events"))
    .filter((e) => e.data.isArchive)
    .map((e) => e.data)
    .sort((a, b) => b.year - a.year);
}

/** A talk is a schedule row with a speaker */
export const isTalk = (row: ScheduleRow) => (row.speakers?.length ?? 0) > 0;

export function ordinal(n: number): string {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${suffix}`;
}

export interface EventStats {
  talks: number;
  speakers: number;
  tracks: number;
}

export function eventStats(event: EventData): EventStats {
  return {
    talks: event.schedule.filter(isTalk).length,
    speakers: presenters(event).length,
    tracks: Math.max(1, new Set(event.schedule.map((r) => r.room).filter(Boolean)).size),
  };
}

/** Which DevFest this was, counting from 2015 */
export function edition(event: EventData, all: EventData[]): number {
  return all.filter((e) => e.year <= event.year).length;
}

const dateParts = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

/** "Fri, Feb 27, 2026" */
export const weekdayDate = (event: EventData) => dateParts(event.date!, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
/** "Feb 27, 2026" */
export const shortDate = (event: EventData) => dateParts(event.date!, { month: "short", day: "numeric", year: "numeric" });
/** "February 27, 2026" */
export const longDate = (event: EventData) => dateParts(event.date!, { month: "long", day: "numeric", year: "numeric" });

/** "Zeiders American Dream Theater, Virginia Beach" */
export const venueLine = (event: EventData) => (event.venue ? `${event.venue.name}, ${event.venue.city}` : "");

/** The one intro sentence every year page uses */
export const introSentence = (n: number) =>
  `Our ${ordinal(n)} DevFest brought local developers, industry professionals and tech enthusiasts together for a day of learning and networking.`;

/** Meta description: the intro sentence, then where and when */
export function metaDescription(event: EventData, n: number): string {
  const stats = eventStats(event);
  const where = event.venue ? ` at ${event.venue.name} in ${event.venue.city}` : "";
  return `${introSentence(n)} ${stats.talks} talks from ${stats.speakers} speakers${where} on ${longDate(event)}.`;
}

/** "9:00 – 9:45 AM", "11:15 AM – 12:00 PM", or just "5:00 PM" when the end isn't known */
export function timeRange(row: Pick<ScheduleRow, "start" | "end">): string {
  if (!row.end) return row.start;
  const [startTime, startHalf] = row.start.split(" ");
  const [, endHalf] = row.end.split(" ");
  return startHalf === endHalf ? `${startTime} – ${row.end}` : `${row.start} – ${row.end}`;
}

/** "Peter Wallace and Bojan Duric, City of Virginia Beach" */
export function byline(row: ScheduleRow): string {
  const names = row.speakers ?? [];
  const joined = names.length <= 2 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  return row.affiliation ? `${joined}, ${row.affiliation}` : joined;
}

/** Schedule rows that share a start time, in order. Two-track years show each slot once. */
export function timeSlots(event: EventData): { start: string; end?: string; rows: ScheduleRow[] }[] {
  const slots: { start: string; end?: string; rows: ScheduleRow[] }[] = [];
  for (const row of event.schedule) {
    const last = slots.at(-1);
    if (last && last.start === row.start && row.room && last.rows[0].room) last.rows.push(row);
    else slots.push({ start: row.start, end: row.end, rows: [row] });
  }
  return slots;
}

export interface Presenter {
  name: string;
  role?: string;
  bio?: string;
  image?: string;
  /** Talk titles from the schedule, or the speaker's session title */
  talks: string[];
  links: { label: string; url: string }[];
}

const LINK_LABELS: Record<string, string> = {
  linkedin: "LinkedIn",
  twitter: "X",
  bluesky: "Bluesky",
  mastodon: "Mastodon",
  github: "GitHub",
  website: "Website",
};

/** One entry per presenter: the event's speakers, then anyone who appears only in the schedule */
export function presenters(event: EventData): Presenter[] {
  const talksBy = new Map<string, string[]>();
  for (const row of event.schedule.filter(isTalk)) {
    for (const name of row.speakers!) talksBy.set(name, [...(talksBy.get(name) ?? []), row.title]);
  }
  const fromSpeakers: Presenter[] = event.speakers.map((s: Speaker) => {
    const links = Object.entries(LINK_LABELS)
      .map(([key, label]) => ({ label, url: (s as Record<string, unknown>)[key] as string | undefined }))
      .filter((l): l is { label: string; url: string } => Boolean(l.url));
    for (const l of s.links ?? []) {
      const label = LINK_LABELS[l.type] ?? l.type;
      if (!links.some((x) => x.url === l.url)) links.push({ label, url: l.url });
    }
    return {
      name: s.name,
      role: s.role || undefined,
      bio: s.bio || undefined,
      image: s.image || undefined,
      talks: talksBy.get(s.name) ?? (s.sessionTitle ? [s.sessionTitle] : []),
      links,
    };
  });
  const known = new Set(event.speakers.map((s) => s.name));
  const scheduleOnly = [...talksBy.keys()].filter((name) => !known.has(name)).map((name) => ({ name, talks: talksBy.get(name)!, links: [] }));
  return [...fromSpeakers, ...scheduleOnly];
}

export const initials = (name: string) =>
  name
    .replace(/\(.*?\)/g, "")
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w) && !/^(Jr|Sr|II|III)\.?$/.test(w))
    .map((w) => w[0])
    .filter((_, i, all) => i === 0 || i === all.length - 1)
    .join("");

// Speaker photos and sponsor logos live under src/assets: speakers/, sponsors/ and archive/<year>/.
// Data names them by file ("tim-banks.jpeg") or by archive path ("archive/2017/x.png"); remote URLs pass through.
const assetFiles = import.meta.glob<{ default: ImageMetadata }>(
  ["/src/assets/speakers/*", "/src/assets/sponsors/*", "/src/assets/archive/**/*"],
  { eager: true }
);

export function speakerImage(src?: string): ImageMetadata | string | undefined {
  if (!src) return undefined;
  if (/^https?:/.test(src)) return src;
  return (assetFiles[`/src/assets/${src}`] ?? assetFiles[`/src/assets/speakers/${src}`])?.default;
}

export function sponsorLogo(src?: string): ImageMetadata | undefined {
  if (!src) return undefined;
  return (assetFiles[`/src/assets/${src}`] ?? assetFiles[`/src/assets/sponsors/${src}`])?.default;
}

const photoFiles = import.meta.glob<{ default: ImageMetadata }>("/src/assets/*-photos/*", { eager: true });

export function eventPhotos(event: EventData) {
  return event.photos.map((photo) => {
    const asset = photoFiles[`/src/assets/${event.year}-photos/${photo.src}`]?.default;
    if (!asset) throw new Error(`Missing photo ${event.year}-photos/${photo.src}`);
    return { ...photo, asset, alt: photo.alt ?? photo.caption };
  });
}

/** The event's cover photo, for the /events card and the share image */
export function coverPhoto(event: EventData) {
  const photos = eventPhotos(event);
  return photos.find((p) => p.src === event.coverPhoto) ?? photos[0];
}

/** Sponsors in display groups. 2026-style tiers when the year has them, otherwise one group. */
const TIER_GROUPS: { tier: EventData["sponsors"][number]["tier"]; label: string }[] = [
  { tier: "platinum", label: "Platinum sponsors" },
  { tier: "gold", label: "Gold sponsors" },
  { tier: "silver", label: "Silver sponsors" },
  { tier: "logo", label: "Community partners" },
];

export function sponsorGroups(event: EventData) {
  const tiered = event.sponsors.some((s) => s.tier !== "logo");
  if (!tiered) return event.sponsors.length ? [{ label: undefined as string | undefined, sponsors: event.sponsors }] : [];
  return TIER_GROUPS.map((g) => ({ label: g.label as string | undefined, sponsors: event.sponsors.filter((s) => s.tier === g.tier) })).filter(
    (g) => g.sponsors.length
  );
}
