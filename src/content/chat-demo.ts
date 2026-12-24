/** Example text of the AI chat components: their docs demos, tiles and the component preview. */
export const chatDemo = {
  question: "What should I do first?",
  reply:
    "Start with the guest list. The place, the food and the budget all depend on how many people will come.",
  replyStart: "Start with the guest list. The",
  replyError: "The reply stopped because the connection was lost.",
  thinking: "Thinking",
  prompt: "Plan a dinner for eight people",
  placeholder: "Ask anything",
  uploadHint: "You can send it once every file is uploaded.",
  versions: [
    "How about Lantern? It is short, easy to say, and it hints at finding your way.",
    "How about Compass? People know what it does before they open it.",
    "How about Harbor? It feels calm, and it is easy to remember.",
  ],
  models: [
    { id: "pro", name: "Lite Pro", description: "Best for long and hard tasks" },
    { id: "fast", name: "Lite Fast", description: "Quick answers for everyday work" },
    { id: "mini", name: "Lite Mini", description: "Short tasks at the lowest cost" },
  ],
  files: {
    brief: { id: "brief", name: "brief.pdf", size: 1_200_000 },
    photo: { id: "photo", name: "photo.png", size: 840_000 },
  },
  suggestionsLabel: "Suggestions",
  suggestions: ["Summarize a page", "Draft a reply", "Plan my week"],
  tool: {
    name: "Search files",
    running: "Looking in 214 files",
    done: "3 files found",
    error: "No access to this folder",
    input: 'query: "launch plan"\nfolder: "Marketing"',
    output: "launch-plan.md\nlaunch-budget.csv\nlaunch-notes.md",
  },
  approval: {
    title: "Send this email?",
    details: "To the launch team, 6 people. You cannot take it back.",
    once: "Allowed once, at 9:41",
    always: "Always allowed. You can change this in settings.",
    denied: "Not sent",
  },
  clarifying: {
    question: "Which format do you want?",
    answers: ["Document", "Slides", "Spreadsheet"],
    questionSeveral: "Who is it for?",
    answersSeveral: ["The team", "Customers", "Investors"],
  },
  conversation: {
    welcome: "What can I help with?",
    height: "Conversation with an assistant",
    messages: [
      { from: "assistant", text: "Hi. Tell me what you want to do today." },
      { from: "user", text: "Help me plan a dinner" },
      { from: "assistant", text: "Sure. How many people will come, and do they eat everything?" },
      { from: "user", text: "Eight, and two of them do not eat meat" },
      {
        from: "assistant",
        text: "Then a table with small dishes works well. Make most of them without meat and add one or two with it, so nobody needs a separate plate.",
      },
    ],
    replies: [
      "Start with the guest list. The place, the food and the budget all depend on how many people will come.",
      "Pick one date and one backup date. Ask everyone at once, and choose the day most people can come.",
      "Keep the menu short: two starters, one main dish and one dessert. You can make most of it the day before.",
    ],
  },
  list: {
    now: "2026-12-24T12:00:00Z",
    menu: { rename: "Rename", share: "Share", delete: "Delete" },
    items: [
      { id: "dinner", title: "Dinner for eight", date: "2026-12-24T11:00:00Z" },
      { id: "email", title: "Launch email", date: "2026-12-24T10:30:00Z" },
      { id: "team", title: "Team plan", date: "2026-12-24T10:00:00Z" },
      { id: "bandung", title: "Weekend in Bandung", date: "2026-12-23T11:00:00Z" },
      { id: "contract", title: "Contract check", date: "2026-12-23T10:00:00Z" },
      { id: "talk", title: "Outline for a talk", date: "2026-11-12T12:00:00Z" },
    ],
  },
} as const;
