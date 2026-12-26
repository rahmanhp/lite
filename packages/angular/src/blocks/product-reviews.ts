import { Component, computed, ElementRef, signal, viewChild } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Rating } from "@/components/ui/rating";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/cn";
import { Portal } from "@/lib/overlay";
import { elementOf } from "@/lib/reactive";

type Review = { id: string; name: string; date: string; stars: number; text: string };

/** Example content: replace it with your own. */
const content = {
  title: "Reviews of the desk lamp",
  average: 4.6,
  total: 212,
  based: (count: number) => `From ${count} buyers`,
  /** Buyers who gave 5, 4, 3, 2 and 1 stars. */
  counts: [152, 41, 12, 4, 3],
  filter: "Show reviews by score",
  stars: (stars: number) => (stars === 1 ? "1 star" : `${stars} stars`),
  only: (stars: string) => `Only ${stars}`,
  all: "Show all",
  write: "Write a review",
  score: "Your score",
  text: "Your review",
  placeholder: "What do you use it for? What would you change?",
  needScore: "Choose a score first.",
  send: "Post review",
  cancel: "Cancel",
  you: "You",
  now: "Just now",
  sort: "Sort by",
  sorts: { new: "Newest", high: "Highest score", low: "Lowest score" },
  none: "No one wrote a review with this score yet.",
  reviews: [
    {
      id: "a",
      name: "Dina K.",
      date: "12 December 2026",
      stars: 5,
      text: "Warm light, and it stays where you put it. I read under it every evening.",
    },
    { id: "b", name: "Eko W.", date: "3 December 2026", stars: 4, text: "Good lamp for a small desk. The cable could be longer." },
    {
      id: "c",
      name: "Nadia R.",
      date: "20 November 2026",
      stars: 2,
      text: "Mine came with a scratch. The shop sent a new one within two days.",
    },
  ] as Review[],
};

/** What buyers think: the average, how the scores are spread (press a row to filter), and a short form to add your own. */
@Component({
  selector: "app-product-reviews",
  imports: [Button, Label, Portal, Rating, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea],
  host: { class: "contents" },
  template: `
    @let only = this.only();
    <div class="w-full max-w-240 @container">
      <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
      <div class="mt-5 grid gap-8 @min-[36rem]:grid-cols-[14rem_1fr]">
        <div class="flex flex-col gap-4">
          <div class="flex items-center gap-3">
            <p class="text-h1 font-semibold tabular-nums">{{ content.average }}</p>
            <div>
              <div liteRating readOnly [value]="content.average"></div>
              <p class="text-caption text-fg-muted">{{ content.based(content.total) }}</p>
            </div>
          </div>
          <div role="group" [attr.aria-label]="content.filter" class="flex flex-col">
            @for (count of content.counts; track 5 - $index; let i = $index) {
              <button
                type="button"
                [attr.aria-pressed]="only === 5 - i"
                (click)="this.only.set(only === 5 - i ? null : 5 - i)"
                class="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1 text-caption transition-colors hover:bg-muted aria-pressed:bg-primary-subtle"
              >
                <span class="w-11 shrink-0 text-left">{{ content.stars(5 - i) }}</span>
                <span aria-hidden="true" class="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                  <span class="block h-full rounded-full bg-primary" [style]="{ width: (count / content.total) * 100 + '%' }"></span>
                </span>
                <span class="w-7 shrink-0 text-right text-fg-muted tabular-nums">{{ count }}</span>
              </button>
            }
          </div>
          @if (!writing()) {
            <button liteButton #writeRef variant="secondary" (click)="writing.set(true)">{{ content.write }}</button>
          }
        </div>
        <div class="min-w-0">
          @if (writing()) {
            <form class="mb-6 flex flex-col gap-4 rounded-lg border border-line bg-bg p-4" (submit)="onFormSubmit($event)">
              <div class="flex flex-col items-start gap-1.5">
                <p id="product-reviews-score" class="text-small font-medium">{{ content.score }}</p>
                <div
                  liteRating
                  size="lg"
                  aria-labelledby="product-reviews-score"
                  aria-describedby="product-reviews-missing"
                  [value]="stars()"
                  (valueChange)="onRatingUpdateModelValue($event)"
                ></div>
                <p id="product-reviews-missing" role="alert" class="text-caption text-danger empty:hidden">
                  {{ missing() ? content.needScore : null }}
                </p>
              </div>
              <div class="flex flex-col gap-1.5">
                <label liteLabel for="product-reviews-text">{{ content.text }}</label>
                <textarea
                  liteTextarea
                  id="product-reviews-text"
                  name="text"
                  [rows]="3"
                  required
                  [attr.placeholder]="content.placeholder"
                ></textarea>
              </div>
              <div class="flex justify-end gap-2">
                <button liteButton type="button" size="sm" variant="ghost" (click)="close()">{{ content.cancel }}</button>
                <button liteButton type="submit" size="sm">{{ content.send }}</button>
              </div>
            </form>
          }
          <div class="flex min-h-8 flex-wrap items-center justify-between gap-2">
            <p role="status" class="flex items-center gap-1 text-small text-fg-muted">
              @if (only !== null) {
                {{ content.only(content.stars(only)) }}&ngsp;<button liteButton size="sm" variant="ghost" (click)="this.only.set(null)">
                  {{ content.all }}
                </button>
              }
            </p>
            <ng-container liteSelect [(value)]="sort">
              <button liteSelectTrigger size="sm" [aria-label]="content.sort" class="w-36">
                <span liteSelectValue></span>
              </button>
              <div *litePortal liteSelectContent>
                @for (item of Object.entries(content.sorts); track item[0]) {
                  @let value = item[0]; @let label = item[1];
                  <div liteSelectItem [value]="value">{{ label }}</div>
                }
              </div>
            </ng-container>
          </div>
          @if (shown().length > 0) {
            <ul class="divide-y divide-line">
              @for (review of shown(); track review.id) {
                <li [class]="cn('flex flex-col gap-2 py-5', review.name === content.you &amp;&amp; 'animate-fade-in')">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div liteRating readOnly size="sm" [value]="review.stars"></div>
                    <p class="text-caption text-fg-muted">{{ review.date }}</p>
                  </div>
                  <p class="text-small">{{ review.text }}</p>
                  <p class="text-caption font-medium text-fg-muted">{{ review.name }}</p>
                </li>
              }
            </ul>
          } @else {
            <p class="py-10 text-center text-small text-fg-muted">{{ content.none }}</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class ProductReviews {
  protected readonly reviews = signal(content.reviews);
  protected readonly only = signal<number | null>(null);
  protected readonly sort = signal("new");
  protected readonly writing = signal(false);
  protected readonly stars = signal(0);
  protected readonly missing = signal(false);
  private readonly writeRef = viewChild<unknown, ElementRef<HTMLButtonElement>>("writeRef", { read: ElementRef });
  protected readonly write = elementOf(this.writeRef);
  protected readonly shown = computed(() => {
    const only = this.only();
    return this.reviews()
      .filter((review) => only === null || review.stars === only)
      .sort((a, b) => (this.sort() === "high" ? b.stars - a.stars : this.sort() === "low" ? a.stars - b.stars : 0));
  });
  protected close() {
    this.writing.set(false);
    this.stars.set(0);
    this.missing.set(false);
    requestAnimationFrame(() => this.write()?.focus());
  }
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (this.stars() === 0) return this.missing.set(true);
    const text = String(new FormData(event.currentTarget as HTMLFormElement).get("text"));
    this.reviews.set([
      { id: `you-${this.reviews().length}`, name: content.you, date: content.now, stars: this.stars(), text },
      ...this.reviews(),
    ]);
    this.only.set(null);
    this.sort.set("new");
    this.close();
  }
  protected onRatingUpdateModelValue(value: number) {
    this.stars.set(value);
    this.missing.set(false);
  }
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly cn = cn;
}
