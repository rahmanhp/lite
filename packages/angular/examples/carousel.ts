import { Component } from "@angular/core";
import { Carousel } from "@/components/ui/carousel";
import { Item } from "@/lib/render";

@Component({
  selector: "app-example",
  imports: [Carousel, Item],
  template: `
    <section liteCarousel aria-label="Photos of the room" [perView]="3">
      @for (photo of photos; track photo.src) {
        <img *liteItem="photo.src" [src]="photo.src" [alt]="photo.alt" />
      }
    </section>
  `,
})
export class Example {}
