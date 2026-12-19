// Sponsor page data, shared by /sponsor and the printable sponsor sheet (/sponsor/print)

export const SPONSOR_SHEET_PDF_HREF = "/sponsor/hrdevfest-2027-sponsor-sheet-2026-12-02.pdf";

export interface ScheduleItem {
  time: string;
  what: string;
  sponsorTime?: boolean; // a moment sponsors are on, at a table, or being named
  reception?: boolean; // credited to the Reception Partner once claimed (see sponsorSchedule in sponsors2027.ts)
  moment?: string; // the web page's shorter wording ("Your time with attendees"); the print sheet keeps `what`
}

export const schedule: ScheduleItem[] = [
  { time: "7:30", what: "Building opens, sponsor setup", sponsorTime: true },
  { time: "8:00", what: "Registration and networking at the sponsor tables", sponsorTime: true },
  { time: "9:00", what: "Opening, with the Presenting sponsor's 15 minutes of Sponsor Stage Time", sponsorTime: true, moment: "Opening, with the Presenting sponsor's 15 minutes on stage" },
  { time: "9:30", what: "Talk" },
  { time: "10:15", what: "Talk" },
  { time: "11:00", what: "Networking break at the sponsor tables", sponsorTime: true, moment: "Networking break at the sponsor tables (30 min)" },
  { time: "11:30", what: "Talk" },
  { time: "12:15", what: "Lunch in the Studio", sponsorTime: true, moment: "Lunch in the Studio (75 min)" },
  { time: "1:30", what: "Main Stage sponsor's 15 minutes of Sponsor Stage Time", sponsorTime: true, moment: "Main Stage sponsor's 15 minutes on stage" },
  { time: "1:45", what: "Talk" },
  { time: "2:30", what: "Networking break at the sponsor tables", sponsorTime: true, moment: "Networking break at the sponsor tables (30 min)" },
  { time: "3:00", what: "Talk" },
  { time: "3:45", what: "Talk" },
  { time: "4:30", what: "Closing, then networking and sponsor teardown (building closes at 6:00)", sponsorTime: true, moment: "Closing, then networking and teardown. Building closes at 6:00 PM." },
  { time: "After conference closing", what: "Official DevFest Reception. Venue and time to be announced.", sponsorTime: true, reception: true },
];

export const COMMUNITY_CHECKOUT_HREF = "https://buy.stripe.com/cNi3cv4eG6CpcnP1b44AU06";
export const COMMUNITY_CALLOUT_BULLETS = [
  "1 conference ticket",
  "Your logo on the website and event slides",
  "A group thank-you",
  "The post-event report",
];

export interface GlanceRow {
  id: string; // tier slug, as in sponsors2027.ts
  short: string; // name in the overview tables and buttons ("Presenting")
  package: string;
  price: string;
  available: string;
  tickets: string;
  benefits: string[];
  cardBenefits?: string[]; // the web card's list, when it differs from the print sheet's benefits
  checkoutHref?: string;
}

export const glance: GlanceRow[] = [
  {
    id: "presenting",
    short: "Presenting",
    package: "Presenting Sponsor",
    price: "$10,000",
    available: "1",
    tickets: "12",
    benefits: [
      "A sponsor table",
      "A Who's hiring board listing",
      '"DevFest presented by [Company]" naming',
      "Top branding on the website, event emails and signage",
      "15 min of Sponsor Stage Time at opening",
      "Newsletter feature",
      "4 dedicated social posts",
      "1 post-event email to opted-in attendees",
    ],
  },
  {
    id: "main-stage",
    short: "Main Stage",
    package: "Main Stage Sponsor",
    price: "$5,000",
    available: "1",
    tickets: "10",
    benefits: [
      "A sponsor table",
      "A Who's hiring board listing",
      '"[Company] Main Stage" naming on signage and schedule',
      "15 min of Sponsor Stage Time in the afternoon",
      "Newsletter feature",
      "3 dedicated social posts",
      "1 post-event email to opted-in attendees",
    ],
  },
  {
    id: "featured",
    short: "Featured",
    package: "Featured Sponsor",
    price: "$2,500",
    available: "5",
    tickets: "4",
    benefits: [
      "A sponsor table",
      "A Who's hiring board listing",
      "Larger logo",
      "Newsletter mention",
      "2 dedicated social posts",
    ],
  },
  {
    id: "community",
    short: "Community",
    package: "Community Sponsor",
    price: "$500",
    available: "Unlimited",
    tickets: "1",
    benefits: [
      "Logo on the website and event slides",
      "Group thank-you",
    ],
    cardBenefits: ["Everything in “Every package includes”", "Pay online by credit card or ACH"],
    checkoutHref: COMMUNITY_CHECKOUT_HREF,
  },
];

export interface Partnership {
  id: string;
  short: string; // name in the overview tables ("Lunch")
  name: string;
  summary: string; // one line for the web card
  price: string;
  available: string;
  tickets: string;
  benefits: string[];
  linkLabel?: string;
  linkHref?: string;
}

export const partnerships: Partnership[] = [
  {
    id: "reception-partner",
    short: "Reception",
    summary: "Reception naming, signage and a welcome of up to 2 minutes at the reception.",
    name: "Post-Event Reception Partner",
    price: "$5,000",
    available: "1 exclusive",
    tickets: "10",
    benefits: [
      '"DevFest Reception presented by [Company]" naming',
      "Reception signage",
      "Recognition in reception announcements",
      "Thank-you at conference closing",
      "Welcome of up to 2 min at the reception",
      "1 post-event email to opted-in attendees",
    ],
  },
  {
    id: "lunch-partner",
    short: "Lunch",
    summary: "Lunch area branding and a thank-you before lunch.",
    name: "Lunch Partner",
    price: "$2,000",
    available: "1 exclusive",
    tickets: "2",
    benefits: [
      "Lunch area branding",
      "Thank-you before lunch",
    ],
  },
  {
    id: "scholarship-partner",
    short: "Scholarship",
    summary: "Funds 20 tickets for students, veterans and people between jobs.",
    name: "Scholarship Partner",
    price: "$1,000",
    available: "1 exclusive",
    tickets: "1",
    benefits: [
      "Funds 20 tickets for students, veterans and people between jobs",
      "Recognition as scholarship supporter",
    ],
  },
  {
    id: "popup-series-partner",
    short: "Pop-up Series",
    summary: "“Pop-up Meetup presented by [Company]” naming on all 4 Pop-up Meetups.",
    name: "Pop-up Series Partner",
    price: "$1,500",
    available: "1 exclusive",
    tickets: "1",
    benefits: [
      '"Pop-up Meetup presented by [Company]" naming',
      "On all 4 Pop-up Meetups",
    ],
    linkLabel: "Pop-up Meetups",
    linkHref: "https://revolutionva.org/programs/pop-up-meetups/",
  },
  {
    id: "coffee-partner",
    short: "Coffee",
    summary: "Coffee station branding and a thank-you during opening remarks.",
    name: "Coffee Partner",
    price: "$1,000",
    available: "1 exclusive",
    tickets: "1",
    benefits: [
      "Coffee station branding",
      "Thank-you during opening remarks",
    ],
  },
  {
    id: "lanyard-partner",
    short: "Lanyard",
    summary: "Your logo on attendee lanyards, with DevFest branding.",
    name: "Lanyard Partner",
    price: "$1,000",
    available: "1 exclusive",
    tickets: "1",
    benefits: [
      "Your logo on attendee lanyards, with DevFest branding",
    ],
  },
];

// Sponsor FAQ: every answer is plain paragraphs, no bullets (Kevin)
export interface FaqItem {
  title: string;
  paragraphs: string[];
  open?: boolean;
  printOnly?: boolean; // left off the web page
  webLead?: string[]; // web-only paragraphs before `paragraphs`
}

export const faqItems: FaqItem[] = [
  {
    title: "Commit now. Pay in 2027 if needed.",
    open: true,
    printOnly: true,
    paragraphs: [
      "All sponsors can pay by credit card, check or ACH. We will hold your sponsorship for 30 days unless we agree on a future payment date. Logos and promotion won't start until payment is received in full.",
    ],
  },
  {
    title: "Payment",
    webLead: [
      "All sponsors can pay by credit card, check or ACH. We hold your sponsorship for 30 days unless we agree on a future payment date. Logos and promotion won't start until payment is received in full.",
    ],
    paragraphs: [
      "When you pay for Community online, checkout asks for your company name, contact emails and a logo link. No logo link yet? We follow up.",
      "Paying an invoice by credit card adds 3%. Paying by check or ACH has no fee. We accept purchase orders and can send a quote.",
    ],
  },
  {
    title: "Do you work with supplier portals?",
    paragraphs: ["Yes, for Presenting, Main Stage and Reception sponsorships."],
  },
  {
    title: "Attendee privacy",
    open: true,
    paragraphs: [
      "Attendees don't get sponsor email unless they opt in. Presenting, Main Stage and Reception each include one post-event email, which we send only to attendees who opt in. That's one email per qualifying offering.",
      "We never share attendee contacts with sponsors. We never sell attendee lists, and we never scan badges.",
    ],
  },
  {
    title: "Post-event report",
    paragraphs: [
      "Every sponsor receives the post-event report. It lists companies present, when attendees provide them, and includes photos of sponsor tables or signage.",
      "It also shares aggregate audience data: attendance and check-ins; roles and seniority; hiring, looking for work, internship and open-to-contract ribbons; regions, students, veterans and tech stacks; military or transitioning from the military, as totals only (optional at registration); scholar counts, funded and attended; and newsletter and social reach.",
      "It never includes attendee names or contact details.",
    ],
  },
  {
    title: "What is a Pop-up Meetup?",
    paragraphs: [
      "We build each Pop-up Meetup around a topic instead of a language, platform, city or user group. Some are a conversation, with someone framing the topic for twenty minutes and the room doing the rest. Others are formal talks. Venues change each time, from coffee shops and public libraries to coworking spaces. We announce each one in the 757 Tech newsletter.",
    ],
  },
  {
    title: "What is the Who's hiring board?",
    paragraphs: [
      "The Who's hiring board is where sponsors list open roles. We put it up at DevFest, near registration, and on the DevFest site. Featured, Main Stage and Presenting include a listing. Partnerships, including the Reception Partner, don't. Write your listings however you want, for example noting that a clearance is required, but every role must include an expected salary range.",
    ],
  },
  {
    title: "Ribbons and resumes",
    paragraphs: [
      "Ribbons are optional. Attendees can choose to wear Hiring, Looking for work, Internship or Open to contract work. We don't collect resumes.",
    ],
  },
  {
    title: "Speakers and Sponsor Stage Time",
    paragraphs: [
      "We invite speakers from community recommendations. There's no open call. Anyone can be recommended, including sponsor staff. That's separate from sponsorship.",
      "Presenting and Main Stage each include 15 minutes of Sponsor Stage Time, clearly labeled as sponsor presentations. The Reception Partner gives a welcome of up to two minutes at the reception, separate from conference talks.",
    ],
  },
  {
    title: "Logo files",
    paragraphs: [
      "SVG, EPS or PDF preferred. We print signs from it. PNG only? Use a transparent background, at least 1,000 px wide.",
      "Send one version for light backgrounds and one for dark, such as all-white. A horizontal logo works best. We'll resize it for the site.",
      "Send files to team@revolutionva.org by Apr 1, 2027.",
    ],
  },
  {
    title: "Paperwork",
    paragraphs: [
      "Our W-9 and 501(c)(3) letter are available on request.",
      "Sponsorships are invoiced as sponsorships, not donations. Please consult your tax advisor on how to treat them.",
      "Sponsorship doesn't include access to officials who attend, including elected, government and military officials.",
    ],
  },
];

export const devfest2026Employers = [
  'AI Collective',
  'City of Chesapeake',
  'City of Virginia Beach',
  'Cognizant',
  'Decisions',
  'ECPI University',
  'HII (Newport News Shipbuilding)',
  'ICMicro',
  'Issuetrak',
  'LifeNet Health',
  'Marathon Consulting',
  'MI Technical Solutions',
  'Norfolk State University',
  'Noteable',
  'Old Dominion University',
  'Port Solution Integrators',
  'Rowan Source',
  'Stigian Consulting',
  'STIHL',
  'TECHEAD',
  'The GBS Group',
  'Tidewater Community College',
  'Virginia Community College System',
];

// Shown first on the web page, in this order; the rest follow alphabetically (the print sheet keeps the list above)
export const devfest2026EmployersFirst = [
  'HII (Newport News Shipbuilding)',
  'STIHL',
  'Cognizant',
  'City of Virginia Beach',
  'City of Chesapeake',
  'Old Dominion University',
  'Norfolk State University',
  'LifeNet Health',
  'ECPI University',
  'Tidewater Community College',
  'Issuetrak',
  'Marathon Consulting',
];

export const devfest2026Attendees = "250+";

export const email = "team@revolutionva.org";

// "Why sponsor DevFest": Kevin's copy, verbatim
export const whySponsorIntro =
  "Hampton Roads DevFest started with a simple idea. The 757 has some of the best tech talent and tech companies in the country. We put the people doing that work on display and show what they bring to the region. Real tech companies back DevFest, and sponsoring shows your commitment to a strong, growing 757 tech community.";

export const whySponsorBullets = [
  "Your sponsorship funds DevFest and our 2027 workshops and meetups.",
  "Developers, engineers, veterans and students come to learn, connect and meet local tech companies.",
];

export const for2027 = [
  { label: "Local talent on stage.", text: "One track in one room, so everyone sees every talk." },
  { label: "The Studio.", text: "An open room for lunch and conversation." },
  { label: "Real time with attendees.", text: "Registration networking, two 30-minute breaks at the sponsor tables, and a 75-minute lunch." },
  { label: "Scholarship seats.", text: "Our Scholarship Partner funds seats for students, veterans and people between jobs." },
];

// Web only: the print sheet has no room for another For 2027 item.
export const for2027WebOnly = [
  { label: "Session recordings.", text: "Our goal is to record and edit every talk and share the recordings with registered attendees. Sponsorship goes a long way toward making it happen." },
];

// Short lists under the package and partnership tables
export const packageIncludes = {
  every: { title: "Every package includes:", items: ["Website and slide recognition", "A group thank-you", "The post-event report"] },
};
export const partnershipIncludes = {
  every: { title: "Every partnership includes:", items: ["Website and slide recognition", "The post-event report", "The tickets shown"] },
  notes: {
    title: "Good to know:",
    items: [
      "Buy alone or add to a package",
      "One partner per offering",
      "Partnership tickets come on top of any package tickets",
      "Standalone partnerships don't include a table",
      "Only the Pop-up Series Partner names the Pop-up Meetups",
      "Hosts are thanked at the meetup they host",
    ],
  },
};
// Web "Good to know" under the partnership cards
export const partnershipGoodToKnow = [
  "Partnership tickets come on top of any package tickets.",
  "Standalone partnerships don't include a table.",
  "Only the Pop-up Series Partner names the Pop-up Meetups.",
];

// The two overview tables, by tier slug. Sold offerings stay listed, dimmed and marked Sold.
export const overviewTables = [
  { title: "Sponsorship packages", ids: ["presenting", "main-stage", "featured", "reception-partner", "scholarship-partner", "community"] },
  { title: "Event and community partnerships", ids: ["lunch-partner", "popup-series-partner", "coffee-partner", "lanyard-partner"] },
];

export const scheduleNote = "Sponsor time means sponsors are speaking, at their tables, or hosting a room. Schedule subject to change.";
