import { Component, input } from "@angular/core";
import {
  folderStrokeIcon,
  lightningStrokeIcon,
  shoppingBagStrokeIcon,
  sparkleStrokeIcon,
  sunStrokeIcon,
  swatchesStrokeIcon,
} from "@liteds/icons-angular";
import { Marquee } from "@/components/ui/marquee";
import { TestimonialCard } from "@/components/ui/testimonial-card";
import { effectsDemo as c } from "@/content/effects-demo";
import { Icon } from "@/lib/icon";
import { Item } from "@/lib/render";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const icons = [swatchesStrokeIcon, sunStrokeIcon, lightningStrokeIcon, folderStrokeIcon, sparkleStrokeIcon, shoppingBagStrokeIcon];

@Component({
  selector: "app-marquee-demo",
  imports: [Avatar, AvatarFallback, Icon, Item, Marquee, TestimonialCard],
  host: { class: "contents" },
  template: `
    @if (kind() === "logos") {
      <div liteMarquee role="group" [aria-label]="c.marquee.label" gap="3rem" [duration]="30" class="py-4">
        @for (name of c.marquee.companies; track name; let i = $index) {
          <span *liteItem="name" class="flex shrink-0 items-center gap-2 text-h5 whitespace-nowrap text-fg-muted">
            <svg [liteIcon]="icons[i]" class="size-6"></svg>&ngsp;{{ name }}</span
          >
        }
      </div>
    } @else if (kind() === "vertical") {
      <div role="group" [attr.aria-label]="c.marquee.quotesLabel" class="grid h-100 w-full max-w-160 grid-rows-1 gap-4 sm:grid-cols-2">
        <div liteMarquee vertical [duration]="24">
          @for (quote of c.quotes; track quote.name) {
            <figure
              *liteItem="quote.name"
              liteTestimonialCard
              [name]="quote.name"
              [role]="quote.role"
              class="w-full"
              [avatar]="avatarContent"
            >
              <ng-template #avatarContent>
                <span liteAvatar [size]="40"
                  ><span liteAvatarFallback>{{ quote.initials }}</span></span
                > </ng-template
              >{{ quote.text }}
            </figure>
          }
        </div>
        <div liteMarquee vertical reverse [duration]="28" class="max-sm:hidden">
          @for (quote of reversed; track quote.name) {
            <figure
              *liteItem="quote.name"
              liteTestimonialCard
              [name]="quote.name"
              [role]="quote.role"
              class="w-full"
              [avatar]="avatarContent2"
            >
              <ng-template #avatarContent2>
                <span liteAvatar [size]="40"
                  ><span liteAvatarFallback>{{ quote.initials }}</span></span
                > </ng-template
              >{{ quote.text }}
            </figure>
          }
        </div>
      </div>
    } @else {
      <div liteMarquee role="group" [aria-label]="c.marquee.quotesLabel" [duration]="50">
        @for (quote of c.quotes; track quote.name) {
          <figure
            *liteItem="quote.name"
            liteTestimonialCard
            [name]="quote.name"
            [role]="quote.role"
            class="w-72 shrink-0"
            [avatar]="avatarContent3"
          >
            <ng-template #avatarContent3>
              <span liteAvatar [size]="40"
                ><span liteAvatarFallback>{{ quote.initials }}</span></span
              > </ng-template
            >{{ quote.text }}
          </figure>
        }
      </div>
    }
  `,
})
export class MarqueeDemo {
  readonly kind = input<"vertical" | "quotes" | "logos">("logos");
  protected readonly reversed = [...c.quotes].reverse();
  protected readonly c = c;
  protected readonly icons = icons;
}
