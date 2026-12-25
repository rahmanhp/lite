export const LABELS = {
  conversations: "Conversations",
  new: "New chat",
  today: "Today",
  yesterday: "Yesterday",
  week: "Last 7 days",
  menu: (title: string) => `Options for ${title}`,
  emptyTitle: "No conversations yet",
  emptyText: "Your chats show up here.",
};

export type ConversationItem = {
  id: string;
  title: string;
  /** When it was last used. */
  date: Date | string | number;
};

/** Newest first, under Today, Yesterday, Last 7 days, then one group per month. */
export function group(items: ConversationItem[], now: Date, locale: string, l: typeof LABELS) {
  const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const groups = new Map<string, ConversationItem[]>();
  const sorted = [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  for (const item of sorted) {
    const date = new Date(item.date);
    const age = day(now) - day(date);
    const name = age <= 0 ? l.today : age === 1 ? l.yesterday : age <= 7 ? l.week : month.format(date);
    groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  return [...groups];
}
