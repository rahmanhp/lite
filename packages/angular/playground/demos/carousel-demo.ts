import { booleanAttribute, Component, input } from "@angular/core";
import { Carousel } from "@/components/ui/carousel";
import { dataDemo as c } from "@/content/data-demo";
import { Item } from "@/lib/render";
import { Place } from "./place";

@Component({
  selector: "app-carousel-demo",
  imports: [Carousel, Item, Place],
  host: { class: "contents" },
  template: `
    @if (quotes()) {
      <section liteCarousel [aria-label]="c.carousel.quotes" class="max-w-120 text-left">
        @for (quote of c.carousel.said; track quote.name) {
          <figure *liteItem="quote.name" class="flex h-full flex-col gap-3 rounded-lg border border-line bg-bg p-6">
            <blockquote class="text-body-lg text-fg">{{ quote.text }}</blockquote>
            <figcaption class="text-small text-fg-muted">{{ quote.name }}</figcaption>
          </figure>
        }
      </section>
    } @else {
      <section liteCarousel [aria-label]="c.carousel.label" [perView]="3" class="text-left">
        @for (place of c.carousel.places; track place.name; let i = $index) {
          <div *liteItem="place.name" class="overflow-hidden rounded-lg border border-line bg-bg">
            <app-place [index]="i"></app-place>
            <div class="flex flex-col gap-0.5 p-3">
              <p class="text-small font-semibold text-fg">{{ place.name }}</p>
              <p class="text-caption text-fg-muted">{{ place.detail }}</p>
              <p class="pt-1 text-small text-fg">{{ place.price }}</p>
            </div>
          </div>
        }
      </section>
    }
  `,
})
export class CarouselDemo {
  readonly quotes = input(false, { transform: booleanAttribute });
  protected readonly c = c;
}
