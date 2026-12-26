import { Component, computed, signal } from "@angular/core";
import { checkStrokeIcon, heartStrokeIcon } from "@liteds/icons-angular";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { IconButton } from "@/components/ui/icon-button";
import { KeyValueList } from "@/components/ui/key-value-list";
import { NumberInput } from "@/components/ui/number-input";
import { Rating } from "@/components/ui/rating";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Icon } from "@/lib/icon";
import { Item } from "@/lib/render";

/** Stand-ins for real photos, drawn as SVG so the example needs no files. */
const lamp = (wall: string, shade: string, foot: string, tilt: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 400 400"><path fill="${wall}" d="M0 0h400v400H0z"/><path fill="${foot}" opacity=".15" d="M0 320h400v80H0z"/><rect x="140" y="308" width="120" height="14" rx="7" fill="${foot}"/><path d="M200 310V190" stroke="${foot}" stroke-width="10"/><path transform="rotate(${tilt} 200 170)" d="M150 90h100l45 95H105Z" fill="${shade}"/></svg>`,
  )}`;

/** Example content: replace it with your own. */
const content = {
  photos: "Photos of the desk lamp",
  name: "Desk lamp",
  price: "$48.00",
  rating: "4.6 of 5",
  reviews: "128 reviews",
  text: "A warm light that turns to where you need it. The shade is made of recycled steel.",
  color: "Color",
  colors: {
    blue: {
      label: "Blue",
      images: [
        lamp("#dfeaff", "#1759ff", "#171717", 0),
        lamp("#ecf9ff", "#1759ff", "#171717", -14),
        lamp("#fafafa", "#0833af", "#404040", 12),
      ],
    },
    sand: {
      label: "Sand",
      images: [
        lamp("#fff5ec", "#e2840d", "#331900", 0),
        lamp("#fee4cf", "#a35a00", "#331900", -14),
        lamp("#fafafa", "#e2840d", "#404040", 12),
      ],
    },
    green: {
      label: "Green",
      images: [
        lamp("#effcf1", "#008437", "#171717", 0),
        lamp("#dbfbe1", "#006c2f", "#171717", -14),
        lamp("#fafafa", "#3bba63", "#404040", 12),
      ],
    },
  } as Record<string, { label: string; images: string[] }>,
  views: ["from the front", "turned to the left", "turned to the right"],
  count: "How many",
  stock: "In stock",
  add: "Add to cart",
  added: "In your cart",
  save: "Save for later",
  delivery: "Free delivery in 2 to 4 days. Send it back within 30 days.",
  facts: "Size and material",
  sizes: [
    { label: "Height", value: "42 cm" },
    { label: "Weight", value: "1.8 kg" },
    { label: "Material", value: "Recycled steel" },
    { label: "Bulb", value: "E27, 8 W, included" },
  ],
  care: "Care",
  careText: "Wipe it with a dry cloth. Unplug it first.",
};

/** One product to buy: photos that follow the color, the price, how many, and one button. */
@Component({
  selector: "app-product-detail",
  imports: [
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
    Badge,
    Button,
    Carousel,
    Icon,
    IconButton,
    Item,
    KeyValueList,
    NumberInput,
    Rating,
    ToggleGroup,
    ToggleGroupItem,
  ],
  host: { class: "contents" },
  template: `
    <div class="w-full max-w-240 @container">
      <div class="grid gap-6 @min-[34rem]:grid-cols-2 @md:gap-10">
        @for (key of [color()]; track "" + key) {
          <section liteCarousel [aria-label]="content.photos">
            @for (src of labelImages().images; track src; let i = $index) {
              <img
                *liteItem="src"
                [attr.src]="src"
                [attr.alt]="content.name + ', ' + labelImages().label.toLowerCase() + ', ' + content.views[i]"
                class="aspect-square w-full rounded-lg object-cover"
              />
            }
          </section>
        }
        <div class="flex min-w-0 flex-col gap-4">
          <div>
            <h2 class="text-h4 font-semibold">{{ content.name }}</h2>
            <div class="mt-1 flex flex-wrap items-center gap-2 text-caption text-fg-muted">
              <div liteRating readOnly [value]="4.6" size="sm" [aria-label]="content.rating"></div>
              &ngsp;{{ content.reviews }}
            </div>
          </div>
          <p class="flex items-center gap-3">
            <span class="text-h5 font-semibold">{{ content.price }}</span>
            <span liteBadge variant="success">{{ content.stock }}</span>
          </p>
          <p class="text-small text-fg-muted">{{ content.text }}</p>
          <div class="flex flex-col gap-1.5">
            <p class="text-small font-medium">{{ content.color }}</p>
            <div
              liteToggleGroup
              type="single"
              [aria-label]="content.color"
              [value]="color()"
              (valueChange)="onToggleGroupUpdateModelValue($any($event))"
              class="self-start"
            >
              @for (item of Object.entries(content.colors); track item[0]) {
                @let id = item[0]; @let one = item[1];
                <button liteToggleGroupItem [value]="id">{{ one.label }}</button>
              }
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <div class="w-28">
              <div liteNumberInput [aria-label]="content.count" [value]="1" [min]="1" [max]="10"></div>
            </div>
            <button liteButton class="flex-1" (click)="added.set(true)">
              @if (added()) {
                <svg [liteIcon]="checkStrokeIcon"></svg>
              }
              <span role="status">{{ added() ? content.added : content.add }}</span>
            </button>
            <button
              liteIconButton
              variant="secondary"
              [aria-label]="content.save"
              [aria-pressed]="saved()"
              class="aria-pressed:text-danger"
              (click)="saved.set(!saved())"
            >
              <svg [liteIcon]="heartStrokeIcon"></svg>
            </button>
          </div>
          <p class="text-caption text-fg-muted">{{ content.delivery }}</p>
          <div liteAccordion type="single" collapsible>
            <div liteAccordionItem value="facts">
              <h3 liteAccordionTrigger>{{ content.facts }}</h3>
              <div liteAccordionContent>
                <div liteKeyValueList [items]="content.sizes"></div>
              </div>
            </div>
            <div liteAccordionItem value="care">
              <h3 liteAccordionTrigger>{{ content.care }}</h3>
              <div liteAccordionContent>{{ content.careText }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ProductDetail {
  protected readonly color = signal("blue");
  protected readonly saved = signal(false);
  protected readonly added = signal(false);
  protected readonly labelImages = computed(() => content.colors[this.color()]);
  protected onToggleGroupUpdateModelValue(value: string) {
    if (!value) return;
    this.color.set(value);
    this.added.set(false);
  }
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly heartStrokeIcon = heartStrokeIcon;
}
