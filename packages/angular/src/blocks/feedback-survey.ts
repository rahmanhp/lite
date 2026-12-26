import { Component, computed, ElementRef, signal, viewChild } from "@angular/core";
import { checkCircleStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Progress } from "@/components/ui/progress";
import { Rating } from "@/components/ui/rating";
import { Textarea } from "@/components/ui/textarea";
import { Icon } from "@/lib/icon";
import { elementOf, watchDrawn } from "@/lib/reactive";

/** Example content: replace it with your own. */
const content = {
  progress: (step: number, total: number) => `Question ${step} of ${total}`,
  score: "How was your first month with us?",
  scoreHint: "1 is bad, 5 is great.",
  low: "What went wrong?",
  high: "What did you like most?",
  reasonsHint: "Choose as many as you want.",
  lowReasons: ["Too slow", "Hard to find things", "Something was missing", "The price", "Something else"],
  highReasons: ["Easy to start", "Fast", "Looks good", "Helpful people", "Something else"],
  text: "Is there anything we should know?",
  textHint: "You can leave this empty.",
  back: "Back",
  next: "Next",
  send: "Send",
  thanks: "Thank you",
  thanksText: "We read every answer. Yours helps us decide what to make next.",
  again: "Change my answers",
};

const STEPS = 3;

/** Three short questions, one at a time. The second one depends on the score, and the last one is free to skip. */
@Component({
  selector: "app-feedback-survey",
  imports: [Button, Card, FilterChip, FilterChips, Icon, Progress, Rating, Textarea],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-120 gap-6 p-6">
      @if (step() <= STEPS) {
        <div class="flex flex-col gap-2">
          <p class="text-caption text-fg-muted">{{ content.progress(step(), STEPS) }}</p>
          <div liteProgress [value]="((step() - 1) / STEPS) * 100" [aria-label]="content.progress(step(), STEPS)"></div>
        </div>
      }
      <form
        [class]="step() > STEPS ? 'flex flex-col items-center gap-6 py-6 text-center' : 'flex flex-col gap-6'"
        (submit)="onFormSubmit($event)"
      >
        <div [class]="step() > STEPS ? 'flex flex-col items-center gap-1' : 'flex flex-col gap-1'">
          @if (step() > STEPS) {
            <svg [liteIcon]="checkCircleStrokeIcon" class="mb-2 size-10 text-success"></svg>
          }
          <h2 #headingRef id="feedback-survey-title" tabindex="-1" class="text-h5 font-semibold outline-none">{{ title() }}</h2>
          <p id="feedback-survey-hint" class="text-small text-fg-muted">{{ hint() }}</p>
        </div>
        @if (step() === 1) {
          <div
            liteRating
            size="lg"
            aria-labelledby="feedback-survey-title"
            aria-describedby="feedback-survey-hint"
            [value]="score()"
            (valueChange)="onRatingUpdateModelValue($event)"
          ></div>
        }
        @if (step() === 2) {
          <div liteFilterChips [aria-label]="title()">
            @for (reason of happy() ? content.highReasons : content.lowReasons; track reason) {
              <button
                liteFilterChip
                [pressed]="reasons().includes(reason)"
                (pressedChange)="reasons.set($event ? [...reasons(), reason] : reasons().filter((other) => other !== reason))"
              >
                {{ reason }}
              </button>
            }
          </div>
        }
        @if (step() === 3) {
          <textarea
            liteTextarea
            [(value)]="text"
            [rows]="4"
            aria-labelledby="feedback-survey-title"
            aria-describedby="feedback-survey-hint"
          ></textarea>
        }
        @if (step() > STEPS) {
          <button liteButton type="button" size="sm" variant="ghost" (click)="go(1)">{{ content.again }}</button>
        } @else {
          <div class="flex justify-between gap-2">
            @if (step() > 1) {
              <button liteButton type="button" variant="ghost" (click)="go(step() - 1)">{{ content.back }}</button>
            } @else {
              <span></span>
            }
            <button liteButton type="submit" [attr.disabled]="(step() === 1 &amp;&amp; score() === 0) ? '' : null">
              {{ step() === STEPS ? content.send : content.next }}
            </button>
          </div>
        }
      </form>
    </div>
  `,
})
export class FeedbackSurvey {
  protected readonly step = signal(1);
  protected readonly score = signal(0);
  protected readonly reasons = signal<string[]>([]);
  protected readonly text = signal("");
  private readonly headingRef = viewChild<unknown, ElementRef<HTMLHeadingElement>>("headingRef", { read: ElementRef });
  protected readonly heading = elementOf(this.headingRef);
  private moved = false;
  protected go(to: number) {
    this.moved = true;
    this.step.set(to);
  }
  protected readonly happy = computed(() => this.score() >= 4);
  protected readonly title = computed(() =>
    this.step() === 1
      ? content.score
      : this.step() === 2
        ? this.happy()
          ? content.high
          : content.low
        : this.step() === 3
          ? content.text
          : content.thanks,
  );
  protected readonly hint = computed(() =>
    this.step() === 1
      ? content.scoreHint
      : this.step() === 2
        ? content.reasonsHint
        : this.step() === 3
          ? content.textHint
          : content.thanksText,
  );
  protected onFormSubmit(event: SubmitEvent) {
    event.preventDefault();
    this.go(this.step() + 1);
  }
  protected onRatingUpdateModelValue(value: number) {
    this.score.set(value);
    this.reasons.set([]);
  }
  protected readonly STEPS = STEPS;
  protected readonly content = content;
  protected readonly checkCircleStrokeIcon = checkCircleStrokeIcon;
  constructor() {
    // The next question takes the focus, so keyboard and screen reader users start at the top of it.
    watchDrawn(this.step, () => {
      if (this.moved) this.heading()?.focus();
    });
  }
}
