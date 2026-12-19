import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const socialLinkSchema = z.object({
  type: z.string(),
  url: z.string(),
});

const speakerSchema = z.object({
  name: z.string(),
  bio: z.string(),
  /** Short intro shown on the card. The full bio sits behind "Read more". */
  summary: z.string().optional(),
  image: z.string(),
  linkedin: z.string().optional(),
  twitter: z.string().optional(),
  website: z.string().optional(),
  bluesky: z.string().optional(),
  github: z.string().optional(),
  mastodon: z.string().optional(),
  links: z.array(socialLinkSchema).optional(),
  sessionTitle: z.string().optional(),
  sessionAbstract: z.string().optional(),
  role: z.string().optional(),
});

const sponsorSchema = z.object({
  name: z.string(),
  logo: z.string(),
  url: z.string(),
  tier: z.enum(['platinum', 'gold', 'silver', 'logo']),
});

/**
 * One schedule row. A row with speakers is a talk; any other row (registration, breaks, meals, ceremonies)
 * shows as a one-line muted row. Times are like "9:00 AM". Two-track years set room on concurrent talks.
 */
const scheduleItemSchema = z.object({
  start: z.string(),
  end: z.string().optional(),
  room: z.string().optional(),
  title: z.string(),
  speakers: z.array(z.string()).optional(),
  /** Shown after the speaker names, e.g. "City of Virginia Beach" */
  affiliation: z.string().optional(),
  /** One-line description, shown when there is no abstract */
  summary: z.string().optional(),
  abstract: z.string().optional(),
});

const testimonialSchema = z.object({
  name: z.string(),
  quote: z.string(),
  image: z.string(),
  linkedin: z.string().optional(),
  twitter: z.string().optional(),
  bluesky: z.string().optional(),
});

const faqItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
  category: z.string().optional(),
});

const venueSchema = z.object({
  name: z.string(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
  zip: z.string(),
  mapEmbedUrl: z.string().optional(),
  parkingInfo: z.string().optional(),
});

const photoSchema = z.object({
  src: z.string(),
  caption: z.string(),
  alt: z.string().optional(),
  credit: z.string().optional(),
});

const eventSchema = z.object({
  year: z.number(),
  theme: z.string(),
  title: z.string(),
  date: z.string().optional(),
  dateFormatted: z.string().optional(),
  tagline: z.string().optional(),
  description: z.string().optional(),
  venue: venueSchema.optional(),
  speakers: z.array(speakerSchema).default([]),
  sponsors: z.array(sponsorSchema).default([]),
  schedule: z.array(scheduleItemSchema).default([]),
  testimonials: z.array(testimonialSchema).default([]),
  faq: z.array(faqItemSchema).default([]),
  photos: z.array(photoSchema).default([]),
  isArchive: z.boolean().default(false),
  ogImage: z.string().optional(),
  /** Gallery photo (by src) used for the /events card and the year page's share image */
  coverPhoto: z.string().optional(),
});

const eventsCollection = defineCollection({
  loader: glob({ pattern: '**/event.json', base: './src/content/events' }),
  schema: eventSchema,
});

export const collections = {
  events: eventsCollection,
};
