import { Component } from "@angular/core";
import { calendarStrokeIcon, shieldCheckStrokeIcon, shoppingBagStrokeIcon, starStrokeIcon, usersStrokeIcon } from "@liteds/icons-angular";
import { AnimatedList } from "@/components/ui/animated-list";
import { effectsDemo as c } from "@/content/effects-demo";
import { Icon } from "@/lib/icon";
import { Item } from "@/lib/render";
import { Again } from "./again";
import { Note } from "./note";

const icons = [shoppingBagStrokeIcon, shieldCheckStrokeIcon, starStrokeIcon, calendarStrokeIcon, usersStrokeIcon];

@Component({
  selector: "app-animated-list-demo",
  imports: [Again, AnimatedList, Icon, Item, Note],
  host: { class: "contents" },
  template: `
    <app-again>
      <div class="h-92 w-full max-w-80 overflow-hidden">
        <ul liteAnimatedList [aria-label]="c.list.label" [interval]="900">
          @for (item of items; track item.id; let i = $index) {
            @let id = item.id;
            @let title = item.title;
            @let text = item.text;
            @let time = item.time;
            <app-note *liteItem="item.id" [title]="title" [text]="text" [time]="time" [icon]="iconContent"
              ><ng-template #iconContent> <svg [liteIcon]="icons[4 - i]"></svg> </ng-template
            ></app-note>
          }
        </ul>
      </div>
    </app-again>
  `,
})
export class AnimatedListDemo {
  protected readonly c = c;
  protected readonly items = [...c.list.items].reverse();
  protected readonly icons = icons;
}
