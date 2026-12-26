import { Component, signal } from "@angular/core";
import { Badge } from "@/components/ui/badge";
import { Kanban } from "@/components/ui/kanban";
import { PersonAvatar } from "@/components/ui/people-picker";
import { dataDemo as c } from "@/content/data-demo";
import { type Card } from "./shared";

const personOf = (card: Card) => c.people.find((item) => item.id === card.person);

@Component({
  selector: "app-kanban-demo",
  imports: [Badge, Kanban, PersonAvatar],
  host: { class: "contents" },
  template: `
    <lite-kanban
      [(cards)]="cards"
      [columns]="[...c.kanban.columns]"
      [onAdd]="(event) => cards.set([...cards(), { id: 'new-' + cards().length, column: event, title: c.kanban.newCard, label: '', due: '', person: '' }])"
      [labels]="{ board: c.kanban.label }"
      [card]="cardContent"
      ><ng-template #cardContent let-card="card">
        <span class="pr-7 text-small font-medium text-fg">{{ card.title }}</span>
        @if (personOf(card)) {
          <span class="flex items-center gap-2 text-caption text-fg-muted">
            <span liteBadge variant="secondary">{{ card.label }}</span
            >&ngsp;{{ card.due }}&ngsp;
            <span litePersonAvatar [person]="personOf(card)!" class="ml-auto font-semibold"></span>
          </span>
        }</ng-template
    ></lite-kanban>
  `,
})
export class KanbanDemo {
  protected readonly cards = signal<Card[]>(c.kanban.cards.map((card) => ({ ...card })));
  protected readonly c = c;
  protected readonly personOf = personOf;
}
