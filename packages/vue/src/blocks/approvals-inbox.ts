export type Answer = "once" | "always" | "denied";

/** Example content: replace it with your own. */
export const content = {
  title: "Waiting for your yes",
  lead: "Agents stop here before they do something that others will see or that costs money.",
  views: "Requests",
  waiting: "Waiting",
  answered: "Answered",
  empty: "Nothing waits for you",
  emptyText: "Agents go on with their work and ask here when they need you.",
  none: "Your answers will be listed here.",
  results: { once: "Allowed once, just now", always: "Allowed from now on", denied: "Not allowed. The agent was told." },
  requests: [
    {
      id: "email",
      agent: "Inbox helper",
      time: "2 minutes ago",
      title: "Send this email to Bima Surya?",
      details: "It cannot be taken back after sending.",
      preview: "Hi Bima, the final price list is attached. Could you check it before 15:00? Thank you, Ana",
      always: true,
    },
    {
      id: "pay",
      agent: "Bookkeeper",
      time: "20 minutes ago",
      title: "Pay invoice 1042?",
      details: "Rp4.200.000 to Studio Biru, from the main account.",
      preview: "Matches order 318 from 2 December. Due tomorrow.",
      always: false,
    },
    {
      id: "delete",
      agent: "Customer list",
      time: "Yesterday",
      title: "Merge 12 double contacts?",
      details: "You can undo it for 30 days.",
      preview: "Same email address, different spelling of the name. The newest entry stays.",
      always: true,
    },
  ],
};

export type Request = (typeof content.requests)[number];
