import { FileTextStrokeIcon, FolderStrokeIcon, PersonStrokeIcon } from "@liteds/icons-vue";
import { h, type VNodeChild } from "vue";

export type Kind = "project" | "file" | "person";

/** Example content: replace it with your own. */
export const content = {
  title: "Search",
  field: "Search everything",
  placeholder: "Projects, files and people",
  start: "launch",
  filter: "Kind of result",
  kinds: { project: "Projects", file: "Files", person: "People" } as Record<Kind, string>,
  count: (count: number, query: string) => (count === 1 ? `1 result for “${query}”` : `${count} results for “${query}”`),
  recent: "Searched before",
  before: ["price list", "brand", "Dina"],
  none: (query: string) => `Nothing found for “${query}”`,
  noneText: "Check the spelling, or try one of these.",
  results: [
    { kind: "project", title: "Launch week", path: "Marketing", text: "Everything for the launch on Tuesday 5 January." },
    {
      kind: "file",
      title: "Launch plan",
      path: "Marketing / Launch week",
      text: "One idea for each day: a teaser, the launch and a customer story.",
    },
    { kind: "file", title: "Price list 2027", path: "Finance", text: "The prices that start on the day of the launch." },
    { kind: "file", title: "Brand guide", path: "Design", text: "Colors, type and how to use the logo." },
    { kind: "person", title: "Dina Kusuma", path: "Support", text: "Answers questions about the launch." },
    { kind: "person", title: "Ana Putri", path: "Design", text: "Looks after the brand." },
  ] as { kind: Kind; title: string; path: string; text: string }[],
};

export const ICONS: Record<Kind, VNodeChild> = { project: h(FolderStrokeIcon), file: h(FileTextStrokeIcon), person: h(PersonStrokeIcon) };
