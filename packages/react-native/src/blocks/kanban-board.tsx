import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Kanban, type KanbanCard, type KanbanColumn } from "@/components/ui/kanban";
import { Text } from "@/components/ui/text";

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
    <Box w="100%" maxW={1200} gap={4}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Box shrink>
          <Text variant="h4">{content.title}</Text>
          <Text variant="small" color="fgMuted" aria-live="polite">
            {content.progress(cards.filter((card) => card.column === "done").length, cards.length)}
          </Text>
        </Box>
        <FilterChips aria-label={content.filter}>
          {Object.entries(content.people).map(([id, name]) => (
            <FilterChip key={id} pressed={person === id} onPressedChange={(on) => setPerson(on ? id : null)}>
              {name.split(" ")[0]}
            </FilterChip>
          ))}
        </FilterChips>
      </Box>
      <Kanban
        columns={content.columns}
        cards={shown.map((card) => ({
          ...card,
          meta: (
            <Box row align="center" gap={2}>
              <Badge variant="secondary" self="center">
                {card.label}
              </Badge>
              <Text variant="caption" color="fgMuted">
                {card.due}
              </Text>
              <Avatar size={24} style={{ marginStart: "auto" }}>
                <AvatarFallback title={content.people[card.person]}>{card.person}</AvatarFallback>
              </Avatar>
            </Box>
          ),
        }))}
        onCardsChange={(next) => setCards([...next, ...cards.filter((card) => !next.some((one) => one.id === card.id))])}
        onAdd={(column) =>
          setCards([...cards, { id: `card-${cards.length}`, column, title: content.created, person: person ?? "DK", label: "Content" }])
        }
      />
    </Box>
  );
}
