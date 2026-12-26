import { Component } from "@angular/core";
import {
  anchorSimpleStrokeIcon,
  coffeeStrokeIcon,
  flowerLotusStrokeIcon,
  hexagonStrokeIcon,
  leafStrokeIcon,
  mountainsStrokeIcon,
  planetStrokeIcon,
  wavesStrokeIcon,
} from "@liteds/icons-angular";
import { Marquee } from "@/components/ui/marquee";
import { Icon } from "@/lib/icon";
import { Item } from "@/lib/render";

/** Example content: replace it with your own. Put the real logos here, with the name of the company in their `alt`. */
const content = {
  title: "Teams of every size build with us",
  logos: [
    { name: "Harbor Labs", icon: anchorSimpleStrokeIcon },
    { name: "Studio Kopi", icon: coffeeStrokeIcon },
    { name: "Melati", icon: flowerLotusStrokeIcon },
    { name: "Sixfold", icon: hexagonStrokeIcon },
    { name: "Daun", icon: leafStrokeIcon },
    { name: "Highland", icon: mountainsStrokeIcon },
    { name: "Orbita", icon: planetStrokeIcon },
    { name: "Samudra", icon: wavesStrokeIcon },
  ],
  story: "Read their stories",
  href: "#",
};

@Component({
  selector: "app-logo-wall",
  imports: [Item, Icon, Marquee],
  host: { class: "contents" },
  template: `
    <section class="flex w-full flex-col items-center gap-8 py-10 text-center">
      <h2 class="text-body font-medium text-balance text-fg-muted">{{ content.title }}</h2>
      <div liteMarquee gap="3rem" [duration]="36">
        @for (item of content.logos; track item.name) {
          @let name = item.name; @let Icon = item.icon;
          <span *liteItem="item.name" class="flex h-10 shrink-0 items-center gap-2 text-h5 font-semibold whitespace-nowrap text-fg-muted">
            <svg [liteIcon]="Icon" class="size-6"></svg>&ngsp;{{ name }}</span
          >
        }
      </div>
      <a [attr.href]="content.href" class="text-small font-medium text-link underline-offset-4 hover:underline">{{ content.story }}</a>
    </section>
  `,
})
export class LogoWall {
  protected readonly content = content;
}
