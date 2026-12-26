/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Badge } from "@/components/ui/badge/preact";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips/preact";
import type { KanbanCard, KanbanColumn } from "@/components/ui/kanban/kanban";
import { Kanban } from "@/components/ui/kanban/preact";

type Card = KanbanCard & { person: string; label: string; due?: string };
/** Example content: replace it with your own. */
const content = {
  title: "Website refresh",
  progress: (done: number, total: number) => `${done} of ${total} done`,
  filter: "Show the tasks of",
  created: "New task",
  people: { DK: "Dina Kusuma", BS: "Bima Surya", NL: "Nadia Lestari" } as Record<string, string>,
  columns: [
    { id: "todo", title: "To do" },
    { id: "doing", title: "In progress", tone: "blue", limit: 3 },
    { id: "review", title: "Review", tone: "amber" },
    { id: "done", title: "Done", tone: "green" },
  ] as KanbanColumn[],
  cards: [
    { id: "photos", column: "todo", title: "Choose photos for the team page", person: "NL", label: "Content", due: "12 Jan" },
    { id: "forms", column: "todo", title: "Test the forms with a screen reader", person: "BS", label: "Quality" },
    { id: "menu", column: "doing", title: "Menu for small phones", person: "BS", label: "Code", due: "6 Jan" },
    { id: "pricing", column: "doing", title: "Rewrite the pricing page", person: "DK", label: "Content", due: "8 Jan" },
    { id: "speed", column: "review", title: "Load the first page in a second", person: "BS", label: "Code" },
    { id: "colors", column: "done", title: "Agree on the colors", person: "DK", label: "Design" },
  ] as Card[],
};
/** One project as a board. Cards move between columns, and one press shows the tasks of one person. */
export function KanbanBoard() {
  const [cards, setCards] = useState(content.cards);
  const [person, setPerson] = useState<string | null>(null);
  const shown = person ? cards.filter((card) => card.person === person) : cards;
  return (
    <div className="flex w-full max-w-300 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-h4 font-semibold">{content.title}</h2>
          <p role="status" className="text-small text-fg-muted">
            {content.progress(cards.filter((card) => card.column === "done").length, cards.length)}
          </p>
        </div>
        <FilterChips aria-label={content.filter} className="w-auto">
          {Object.entries(content.people).map(([id, name]) => (
            <FilterChip key={id} pressed={person === id} onPressedChange={(on) => setPerson(on ? id : null)}>
              {name.split(" ")[0]}
            </FilterChip>
          ))}
        </FilterChips>
      </div>
      <Kanban<Card>
        columns={content.columns}
        cards={shown.map((card) => ({
          ...card,
          meta: (
            <span className="flex w-full items-center gap-2">
              <Badge variant="secondary">{card.label}</Badge>
              <span className="text-caption text-fg-muted">{card.due}</span>
              <Avatar size={24} className="ml-auto">
                <AvatarFallback title={content.people[card.person]}>{card.person}</AvatarFallback>
              </Avatar>
            </span>
          ),
        }))}
        // The hidden cards of other people keep their place.
        onCardsChange={(next) => setCards([...next, ...cards.filter((card) => !next.some((one) => one.id === card.id))])}
        onAdd={(column) => setCards([...cards, { id: `card-${cards.length}`, column, title: content.created, person: person ?? "DK", label: "Content" }])}
      />
    </div>
  );
}
