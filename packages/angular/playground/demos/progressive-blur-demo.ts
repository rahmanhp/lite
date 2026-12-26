import { Component, input } from "@angular/core";
import { ProgressiveBlur } from "@/components/ui/progressive-blur";
import { effectsDemo as c } from "@/content/effects-demo";
import { Icon } from "@/lib/icon";
import { pictures } from "./shared";

@Component({
  selector: "app-progressive-blur-demo",
  imports: [Icon, ProgressiveBlur],
  host: { class: "contents" },
  template: `
    @if (over() === "list") {
      <div class="relative w-full max-w-72 overflow-hidden rounded-lg border border-line bg-bg">
        <ul
          [attr.aria-label]="c.blur.label"
          tabindex="0"
          class="flex h-64 list-none flex-col overflow-y-auto px-5 pt-3 pb-16 text-left focus-visible:-outline-offset-2"
        >
          @for (name of c.blur.items; track name) {
            <li class="py-1.5 text-h4 text-fg">{{ name }}</li>
          }
        </ul>
        <div liteProgressiveBlur size="5rem" [strength]="12"></div>
      </div>
    } @else {
      <div class="relative w-full max-w-72 overflow-hidden rounded-xl">
        <img [src]="pictures[3].src" alt="" class="object-cover aspect-[4/5] w-full" />
        <div liteProgressiveBlur size="50%" [strength]="20"></div>
        <div
          class="absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-(--liteds-neutral-950)/70 to-transparent p-5 pt-16 text-left text-(--liteds-white)"
        >
          <p class="text-h5">{{ pictures[3].alt }}</p>
          <p class="text-small">{{ c.tilt.text.split(",")[0] }}</p>
        </div>
      </div>
    }
  `,
})
export class ProgressiveBlurDemo {
  readonly over = input<"picture" | "list">("picture");
  protected readonly c = c;
  protected readonly pictures = pictures;
}
