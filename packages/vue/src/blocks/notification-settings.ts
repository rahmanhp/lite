/** Example content: replace it with your own. */
export const content = {
  title: "Notifications",
  lead: "Choose what reaches you, and where.",
  event: "Event",
  channels: ["Email", "Push"],
  choice: (event: string, channel: string) => `${event} by ${channel.toLowerCase()}`,
  events: [
    { name: "Mentions", text: "When someone writes your name.", on: [true, true] },
    { name: "Assigned tasks", text: "When a task becomes yours.", on: [true, true] },
    { name: "Comments", text: "On projects you follow.", on: [false, true] },
    { name: "Weekly summary", text: "Every Monday morning.", on: [true, false] },
  ],
  quiet: "Quiet hours",
  quietText: "Hold push notifications while you rest.",
  from: "From",
  to: "To",
  hours: ["06:00", "07:00", "08:00", "20:00", "21:00", "22:00"],
} as const;
