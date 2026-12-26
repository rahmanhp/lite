import { Component, type TemplateRef } from "@angular/core";
import { SwipeDeck } from "@/components/ui/swipe-deck";
import { dataDemo as c } from "@/content/data-demo";
import { TONES } from "./shared";

@Component({
  selector: "app-swipe-deck-demo",
  imports: [SwipeDeck],
  host: { class: "contents" },
  template: `
    <section liteSwipeDeck [aria-label]="c.deck.label" [empty]="c.deck.empty" class="max-w-64" [cards]="cards(card)"></section>
    <ng-template #card let-card let-tone="tone">
      <span class="flex size-full flex-col"
        ><span aria-hidden="true" class="flex flex-1 items-center justify-center text-display-section-mobile {{ tone }}">{{
          card.emoji
        }}</span
        ><span class="flex flex-col gap-0.5 p-4"
          ><span class="text-body font-semibold text-fg">{{ card.name }}</span
          ><span class="text-small text-fg-muted">{{ card.detail }}</span></span
        ></span
      >
    </ng-template>
  `,
})
export class SwipeDeckDemo {
  protected readonly c = c;
  protected cards(template: TemplateRef<unknown>) {
    return c.deck.cards.map((card, i) => ({
      id: card.id,
      label: card.name,
      content: { template, context: { $implicit: card, tone: TONES[i % TONES.length] } },
    }));
  }
}
