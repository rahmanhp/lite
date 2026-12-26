import { Component, computed, input } from "@angular/core";
import { starSolidIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";

const LABELS = { rating: "{count} of 5 stars" };

/** What somebody said about a product, with their name, picture and job. */
@Component({
  selector: "[liteTestimonialCard]",
  imports: [Icon, Render],
  host: { "[attr.role]": "null", "[attr.name]": "null", "data-slot": "testimonial-card", "[class]": "classes()" },
  template: `
    @let rating = this.rating();
    <ng-container *liteRender="logo(); let text">{{ text }}</ng-container>
    @if (rating) {
      <div
        role="img"
        [attr.aria-label]="(labels()?.rating ?? LABELS.rating).replace('{count}', String(rating))"
        class="flex gap-0.5 text-warning"
      >
        @for (star of [1, 2, 3, 4, 5]; track star) {
          <svg [liteIcon]="starSolidIcon" [class]="cn('size-4', star > rating && 'text-line-strong')"></svg>
        }
      </div>
    }
    <blockquote [class]="cn('text-pretty', large() ? 'text-h3' : 'text-body')">
      <ng-content />
    </blockquote>
    <figcaption [class]="cn('flex items-center gap-3 text-left', !large() && 'mt-auto')">
      <ng-container *liteRender="avatar(); let text">{{ text }}</ng-container>
      <span class="flex min-w-0 flex-col">
        <span class="text-small font-medium">{{ name() }}</span>
        @if (role()) {
          <span class="text-caption text-fg-muted">
            <ng-container *liteRender="role(); let text">{{ text }}</ng-container>
          </span>
        }
      </span>
    </figcaption>
  `,
})
export class TestimonialCard {
  /** Their job and company. */
  readonly role = input<Content>();
  readonly name = input.required<string>();
  /** An Avatar. */
  readonly avatar = input<Content>();
  /** The logo of the company. */
  readonly logo = input<Content>();
  /** Stars, from 1 to 5. */
  readonly rating = input<1 | 2 | 3 | 4 | 5>();
  /** Large words without a box, for one quote on its own. */
  readonly size = input<"md" | "lg">("md");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly large = computed(() => this.size() === "lg");
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex w-full flex-col text-fg",
      this.large() ? "max-w-180 items-center gap-8 text-center" : "max-w-96 gap-5 rounded-lg border border-line bg-bg p-5 text-left",
      this.userClass(),
    ),
  );
  protected readonly LABELS = LABELS;
  protected readonly String = String;
  protected readonly starSolidIcon = starSolidIcon;
  protected readonly cn = cn;
}
