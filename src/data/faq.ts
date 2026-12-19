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
    answer: "Early Bird is $35 through December 31 and includes two concession tickets. After that, General Admission is $50, also with two concession tickets. VIP is $100 and adds reserved seating, a VIP badge, five concession tickets, and a thank-you gift. Humanitix adds a small booking fee at checkout.",
  },
  {
    question: "Is there a group discount?",
    answer: "Yes. Groups of 5 or more get 25% off General Admission, $37.50 a ticket, starting January 1.",
  },
];

// Eligibility and how to apply come with the scholarship form. Note: the Humanitix event page still says
// "free tickets for students and veterans", applied for at hrdevfest.org.
export const scholarshipFaq: FaqItem = {
  question: "Are scholarships available?",
  answer: "Yes. TECHEAD is our 2027 Scholarship Partner. The scholarship form is coming soon.",
};

export const refundFaq: FaqItem = {
  question: "Can I get a refund?",
  answer: REFUND_POLICY,
};

// Homepage FAQ
export const faqItems: FaqItem[] = [
  scholarshipFaq,
  { question: "What does my ticket include?", answer: "Full-day admission, lunch, concession tickets and the post-event reception presented by Stigian Consulting." },
  { question: "Is there a group discount?", answer: "Groups of 5 or more get 25% off General Admission ($37.50 a ticket), starting January 1." },
  refundFaq,
];
