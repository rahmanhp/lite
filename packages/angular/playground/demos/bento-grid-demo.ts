import { Component } from "@angular/core";
import { bellStrokeIcon, moonStrokeIcon, sunStrokeIcon } from "@liteds/icons-angular";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { DeviceMock } from "@/components/ui/device-mock";
import { DotPattern } from "@/components/ui/dot-pattern";
import { GridPattern } from "@/components/ui/grid-pattern";
import { Kbd } from "@/components/ui/kbd";
import { effectsDemo as c } from "@/content/effects-demo";
import { Icon } from "@/lib/icon";
import { Note } from "./note";
import { pictures } from "./shared";

const [themes, keyboard, screens, alerts] = c.bento.items;

@Component({
  selector: "app-bento-grid-demo",
  imports: [BentoCard, BentoGrid, DeviceMock, DotPattern, GridPattern, Icon, Kbd, Note],
  host: { class: "contents" },
  template: `
    <div liteBentoGrid>
      <article liteBentoCard [title]="screens.title" [description]="screens.description" [columns]="2" href="#layout">
        <div liteDotPattern fade="none"></div>
        <div class="absolute inset-x-6 top-6">
          <lite-device-mock device="browser" [url]="c.device.url" class="max-w-none">
            <img [src]="pictures[0].src" alt="" class="object-cover h-28 w-full" />
          </lite-device-mock>
        </div>
      </article>
      <article liteBentoCard [title]="themes.title" [description]="themes.description" [icon]="undefined">
        <span class="flex items-center gap-3">
          <span
            class="flex size-14 items-center justify-center rounded-xl border border-line bg-(--liteds-white) text-(--liteds-neutral-950) shadow-md"
          >
            <svg [liteIcon]="sunStrokeIcon" class="size-6"></svg>
          </span>
          <span
            class="flex size-14 items-center justify-center rounded-xl border border-(--liteds-neutral-800) bg-(--liteds-neutral-950) text-(--liteds-white) shadow-md"
          >
            <svg [liteIcon]="moonStrokeIcon" class="size-6"></svg>
          </span>
        </span>
      </article>
      <article liteBentoCard [title]="keyboard.title" [description]="keyboard.description">
        <span class="flex gap-2">
          @for (key of c.bento.keys; track key) {
            <kbd liteKbd>{{ key }}</kbd>
          }
        </span>
      </article>
      <article liteBentoCard [title]="alerts.title" [description]="alerts.description" [columns]="2">
        <svg liteGridPattern [size]="32"></svg>
        <app-note [title]="c.bento.notice.title" [text]="c.bento.notice.text" class="relative w-64" [icon]="iconContent"
          ><ng-template #iconContent> <svg [liteIcon]="bellStrokeIcon"></svg> </ng-template
        ></app-note>
      </article>
    </div>
  `,
})
export class BentoGridDemo {
  protected readonly c = c;
  protected readonly sunStrokeIcon = sunStrokeIcon;
  protected readonly moonStrokeIcon = moonStrokeIcon;
  protected readonly bellStrokeIcon = bellStrokeIcon;
  protected readonly pictures = pictures;
  protected readonly screens = screens;
  protected readonly themes = themes;
  protected readonly keyboard = keyboard;
  protected readonly alerts = alerts;
}
