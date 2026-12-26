import { Component } from "@angular/core";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Marquee } from "@/components/ui/marquee";
import { TestimonialCard } from "@/components/ui/testimonial-card";
import { Item } from "@/lib/render";

type Quote = { text: string; name: string; role: string; initials: string; rating?: 1 | 2 | 3 | 4 | 5 };

/** Example content: replace it with your own, and ask people before you use their words. */
const content = {
  title: "Kind words from busy people",
  main: {
    text: "We planned three months for the new site. It was live after five weeks, and nobody worked late.",
    name: "Dina Kusuma",
    role: "Head of product, Harbor Labs",
    initials: "DK",
  } as Quote,
  rows: [
    [
      {
        text: "My team stopped asking which button is the right one.",
        name: "Bima Surya",
        role: "Design lead, Sixfold",
        initials: "BS",
        rating: 5,
      },
      {
        text: "The first tool that my parents and my engineers both like.",
        name: "Nadia Lestari",
        role: "Founder, Studio Kopi",
        initials: "NL",
        rating: 5,
      },
      {
        text: "I open it in the morning and know what to do.",
        name: "Raka Putra",
        role: "Project manager, Daun",
        initials: "RP",
        rating: 4,
      },
    ],
    [
      {
        text: "Support answered in four minutes. On a Sunday.",
        name: "Maya Santoso",
        role: "Shop owner, Melati",
        initials: "MS",
        rating: 5,
      },
      {
        text: "It reads well with a screen reader, which is rare.",
        name: "Tomas Berg",
        role: "Engineer, Orbita",
        initials: "TB",
        rating: 5,
      },
      {
        text: "We moved ten years of files in one afternoon.",
        name: "Sari Wijaya",
        role: "Office manager, Highland",
        initials: "SW",
        rating: 4,
      },
    ],
  ] as Quote[][],
};

@Component({
  selector: "app-testimonials",
  imports: [Item, Avatar, AvatarFallback, Marquee, TestimonialCard],
  host: { class: "contents" },
  template: `
    <section class="flex w-full flex-col items-center gap-10 py-10">
      <h2 class="text-center text-small font-medium text-link">{{ content.title }}</h2>
      <figure liteTestimonialCard size="lg" [name]="content.main.name" [role]="content.main.role" [avatar]="avatarContent">
        <ng-template #avatarContent>
          <span liteAvatar aria-hidden="true">
            <span liteAvatarFallback>{{ content.main.initials }}</span>
          </span> </ng-template
        >{{ content.main.text }}
      </figure>
      <div class="flex w-full flex-col gap-4">
        @for (row of content.rows; track $index; let i = $index) {
          <div liteMarquee [duration]="48" [reverse]="i === 1">
            @for (quote of row; track quote.name) {
              <figure
                *liteItem="quote.name"
                liteTestimonialCard
                [name]="quote.name"
                [role]="quote.role"
                [rating]="quote.rating"
                class="w-72 shrink-0"
                [avatar]="avatarContent2"
              >
                <ng-template #avatarContent2>
                  <span liteAvatar aria-hidden="true">
                    <span liteAvatarFallback>{{ quote.initials }}</span>
                  </span> </ng-template
                >{{ quote.text }}
              </figure>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class Testimonials {
  protected readonly content = content;
}
