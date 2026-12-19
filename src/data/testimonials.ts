export interface Testimonial {
  name: string;
  role?: string;
  quote: string;
  // One sentence of the quote, word for word, for the homepage proof band
  pullQuote?: string;
  image?: string;
  linkedin?: string;
  twitter?: string;
  bluesky?: string;
}

// Shows only in the homepage proof band, not with the other testimonial cards
export const PROOF_QUOTE_NAME = "Travis Webb";

export const testimonials: Testimonial[] = [
  {
    name: "Paul Chin Jr.",
    role: "Norfolk.JS Organizer",
    quote: "Hampton Roads DevFest is everything you'd want in a community event, truly local and truly impactful on your career and skills.",
    pullQuote: "Hampton Roads DevFest is everything you'd want in a community event, truly local and truly impactful on your career and skills.",
    image: "paul-chin-jr.jpeg",
    linkedin: "https://www.linkedin.com/in/paulchinjr/",
    twitter: "https://x.com/paulchinjr",
    bluesky: "https://bsky.app/profile/paulchinjr.bsky.social",
  },
  {
    name: "Kristina Krasnolobova",
    role: "Founder of BSides Hampton Roads",
    quote: "I've been attending and volunteering at Hampton Roads DevFest for several years, and it's an event I always look forward to. The organizers consistently do an amazing job putting together a well-organized conference filled with great speakers, valuable content, and opportunities to connect with others in the tech community. What really makes DevFest special is the welcoming atmosphere. Whether you're new to the industry or have years of experience, there's something for everyone. It's a fantastic event, and I'm proud to be a small part of it!",
    pullQuote: "What really makes DevFest special is the welcoming atmosphere.",
    image: "kristina-krasnolobova.webp",
    linkedin: "https://www.linkedin.com/in/kristina-k-19ba7a132/",
  },
  {
    name: "Michael Buckbee",
    role: "Founder, Expedited Security",
    quote: "As soon as I heard DevFest was coming back for a sixth year I scrambled to get a ticket. I was amazed at the depth of talent and expertise the area has, and every person I spoke with was working on interesting things. Great venue, amazing speakers, and 100% worth it.",
    pullQuote: "Great venue, amazing speakers, and 100% worth it.",
    image: "michael-buckbee.jpg",
    linkedin: "https://www.linkedin.com/in/michaelbuckbee/",
  },
  {
    name: "Travis Webb",
    role: "Director of Applied AI at Vista",
    quote: "Hampton Roads DevFest is the center of the tech universe for this area. I've met many amazing people who I've been able to work with and partner with, and it's a great way to learn about the innovation happening in Norfolk and surrounding areas. Every company in the area with software engineers should send their teams here to bring back and implement the best ideas.",
    pullQuote: "Hampton Roads DevFest is the center of the tech universe for this area.",
    image: "travis-webb.png",
    linkedin: "https://www.linkedin.com/in/-traviswebb/",
  },
];
