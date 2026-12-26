import { Component, signal } from "@angular/core";
import { fill } from "@/components/ui/input-utils";
import { Lightbox } from "@/components/ui/lightbox";
import { navigationDemo as c } from "@/content/navigation-demo";
import { pictures } from "./shared";

@Component({
  selector: "app-lightbox-demo",
  imports: [Lightbox],
  host: { class: "contents" },
  template: `
    <div class="grid w-full max-w-120 grid-cols-2 gap-3 sm:grid-cols-4">
      @for (picture of pictures; track picture.alt; let i = $index) {
        <button
          type="button"
          [attr.aria-label]="fill(c.lightbox.open, { alt: picture.alt })"
          (click)="open.set(i)"
          class="aspect-square cursor-zoom-in overflow-hidden rounded-lg border border-line"
        >
          <!-- eslint-disable-next-line @next/next/no-img-element -- a small drawing in the page itself -->
          <img
            [attr.src]="picture.src"
            alt=""
            class="size-full object-cover transition-transform duration-(--duration-slow) hover:scale-105"
          />
        </button>
      }
    </div>
    <lite-lightbox [(index)]="open" [images]="pictures"></lite-lightbox>
  `,
})
export class LightboxDemo {
  protected readonly open = signal<number | null>(null);
  protected readonly pictures = pictures;
  protected readonly fill = fill;
  protected readonly c = c;
}
