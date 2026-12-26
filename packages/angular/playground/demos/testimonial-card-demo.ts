import { booleanAttribute, Component, input } from "@angular/core";
import { TestimonialCard } from "@/components/ui/testimonial-card";
import { effectsDemo as c } from "@/content/effects-demo";
import { Icon } from "@/lib/icon";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const [first, second, third] = c.quotes;

@Component({
  selector: "app-testimonial-card-demo",
  imports: [Avatar, AvatarFallback, Icon, TestimonialCard],
  host: { class: "contents" },
  template: `
    @if (large()) {
      <figure liteTestimonialCard size="lg" [name]="first.name" [role]="first.role" [avatar]="avatarContent">
        <ng-template #avatarContent>
          <span liteAvatar [size]="40"
            ><span liteAvatarFallback>{{ first.initials }}</span></span
          > </ng-template
        >{{ first.text }}
      </figure>
    } @else {
      <div class="grid w-full max-w-160 gap-4 sm:grid-cols-2">
        @for (quote of [second, third]; track quote.name) {
          <figure liteTestimonialCard [name]="quote.name" [role]="quote.role" [rating]="quote.rating" [avatar]="avatarContent2">
            <ng-template #avatarContent2>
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
export class TestimonialCardDemo {
  readonly large = input(false, { transform: booleanAttribute });
  protected readonly first = first;
  protected readonly second = second;
  protected readonly third = third;
}
