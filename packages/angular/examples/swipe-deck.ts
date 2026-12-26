import { Component } from "@angular/core";
import { SwipeDeck } from "@/components/ui/swipe-deck";

@Component({
  selector: "app-example",
  imports: [SwipeDeck],
  template: `
    <section
      liteSwipeDeck
      aria-label="Photos to keep"
      [labels]="{ left: 'Delete', right: 'Keep' }"
      [cards]="photos.map((photo) => ({ id: photo.id, label: photo.name, content: { template: card, context: { photo } } }))"
      (swipe)="save($event.card.id, $event.side === 'right')"
    ></section>
    <ng-template #card let-photo="photo"><img [src]="photo.src" alt="" /></ng-template>
  `,
})
export class Example {}
