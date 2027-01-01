import { REFUND_POLICY } from "./ticketPhases";

export interface FaqItem {
  question: string;
  answer: string;
}

// Shared with /faq, which shows these at the top of its General and Tickets categories.
export const generalFaqItems: FaqItem[] = [
  {
    question: "What is Hampton Roads DevFest?",
    answer: "A curated, community-driven developer conference run by RevolutionVA. Developers, tech leads and decision-makers from across Hampton Roads spend a full day on technical and career talks.",
  },
  {
    question: "Who should attend?",
    answer: "Anyone in tech, from junior developers to senior engineers, directors and C-level leaders. Talks are practical and work at every experience level.",
  },
];

export const ticketFaqItems: FaqItem[] = [
  {
    question: "What does my ticket include?",
    answer: "Your ticket includes full-day conference admission, lunch, concession tickets, and the post-event reception presented by Stigian Consulting.",
  },
  {
    question: "What ticket types are there?",
    answer: "Early Bird was $35 through December 31 and included two concession tickets. After that, General Admission is $50, also with two concession tickets. VIP is $100 and adds reserved seating, a VIP badge, five concession tickets, and a thank-you gift. Humanitix adds a small booking fee at checkout.",
  },
  {
    question: "Is there a group discount?",
    answer: "Yes. Groups of 5 or more get 25% off General Admission, $37.50 a ticket.",
  },
];

// Scholarship applications go through a Google Form. Responses land in the scholarship tracking sheet.
export const SCHOLARSHIP_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScWh2opmMf3m5TcppIesg2FqhRsOLJ2ztdv6Z9AmTJaj8E7ew/viewform";

export const SCHOLARSHIP_APPLY_LABEL = "Apply for a scholarship";

const scholarshipApplyLink = `<a href="${SCHOLARSHIP_FORM_URL}" target="_blank" rel="noopener" class="bp-link">${SCHOLARSHIP_APPLY_LABEL}</a>`;

export const scholarshipTerms: string[] = [
  "If you're awarded a seat, claim your ticket within 7 days or it goes to the next person on the waitlist.",
  "Reconfirm by April 9, 2027, or we release the seat.",
  "If you can't come, tell us by April 16, 2027. Scholars who don't show without telling us aren't eligible in 2028.",
  "Scholars attend the Scholar Meetup at lunch and fill out a short survey after the event.",
];

// Note: the Humanitix event page still says "free tickets for students and veterans", applied for at hrdevfest.org.
// The answer contains HTML, so render it with set:html.
export const scholarshipFaq: FaqItem = {
  question: "Are scholarships available?",
  answer:
    "Yes. TECHEAD, our 2027 Scholarship Partner, funds 20 free seats for students, veterans and people between jobs. " +
    "Apply by April 2, 2027, and we'll review applications as they come in. " +
    scholarshipTerms.join(" ") +
    " " +
    scholarshipApplyLink,
};

export const refundFaq: FaqItem = {
  question: "Can I get a refund?",
  answer: REFUND_POLICY,
};

// Homepage FAQ
export const faqItems: FaqItem[] = [
  scholarshipFaq,
  { question: "What does my ticket include?", answer: "Full-day admission, lunch, concession tickets and the post-event reception presented by Stigian Consulting." },
  { question: "Is there a group discount?", answer: "Groups of 5 or more get 25% off General Admission ($37.50 a ticket)." },
  refundFaq,
];
