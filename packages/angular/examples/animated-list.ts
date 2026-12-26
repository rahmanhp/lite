import { Component } from "@angular/core";
import { AnimatedList } from "@/components/ui/animated-list";
import { Item } from "@/lib/render";

@Component({
  selector: "app-example",
  imports: [AnimatedList, Item],
  template: `
    <ul liteAnimatedList aria-label="New orders" [interval]="900">
      @for (order of orders; track order.id) {
        <span *liteItem="order.id">{{ order.name }}</span>
      }
    </ul>
  `,
})
export class Example {}
