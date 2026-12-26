import { Component } from "@angular/core";
import { Marquee } from "@/components/ui/marquee";
import { Item } from "@/lib/render";

@Component({
  selector: "app-example",
  imports: [Item, Marquee],
  template: `
    <div liteMarquee aria-label="Companies that use it" role="group" [duration]="30" gap="3rem">
      @for (logo of logos; track logo.name) {
        <img *liteItem="logo.name" [src]="logo.src" [alt]="logo.name" />
      }
    </div>
  `,
})
export class Example {}
