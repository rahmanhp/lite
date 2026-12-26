import { Component, computed, signal } from "@angular/core";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Kanban, type KanbanCard, type KanbanColumn } from "@/components/ui/kanban";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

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
@Component({
  selector: "app-kanban-board",
  imports: [Avatar, AvatarFallback, Badge, FilterChip, FilterChips, Kanban],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-300 flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
          <p role="status" class="text-small text-fg-muted">
            {{ content.progress(cards().filter((card) => card.column === 'done').length, cards().length) }}
          </p>
        </div>
        <div liteFilterChips [aria-label]="content.filter" class="w-auto">
          @for (item of Object.entries(content.people); track item[0]) {
            @let id = item[0]; @let name = item[1];
            <button liteFilterChip [pressed]="person() === id" (pressedChange)="person.set($event ? id : null)">
              {{ name.split(" ")[0] }}
            </button>
          }
        </div>
      </div>
      <!-- The hidden cards of other people keep their place. -->
      <lite-kanban
        [columns]="content.columns"
        [cards]="shown().map((card) => ({ ...card, meta: { template: meta, context: { card } } }))"
        (cardsChange)="cards.set([...$event, ...cards().filter((card) => !$event.some((one) => one.id === card.id))])"
        [onAdd]="(column) => cards.set([...cards(), { id: 'card-' + cards().length, column: column, title: content.created, person: person() ?? 'DK', label: 'Content' }])"
      ></lite-kanban>
      <ng-template #meta let-card="card">
        <span class="flex w-full items-center gap-2">
          <span liteBadge variant="secondary">{{ card.label }}</span>
          <span class="text-caption text-fg-muted">{{ card.due }}</span>
          <span liteAvatar [size]="24" class="ml-auto"
            ><span liteAvatarFallback [title]="content.people[card.person]">{{ card.person }}</span></span
          >
        </span>
      </ng-template>
    </div>
  `,
})
export class KanbanBoard {
  protected readonly cards = signal(content.cards);
  protected readonly person = signal<string | null>(null);
  protected readonly shown = computed(() => {
    const person = this.person();
    return person ? this.cards().filter((card) => card.person === person) : this.cards();
  });
  protected readonly content = content;
  protected readonly Object = Object;
}
