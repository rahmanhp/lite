import { NgTemplateOutlet } from "@angular/common";
import {
  afterEveryRender,
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  numberAttribute,
  signal,
  type TemplateRef,
  viewChild,
} from "@angular/core";
import { cn } from "@/lib/cn";
import { hostElement, watch } from "@/lib/reactive";
import { textOf, useText } from "@/lib/render";
import { isCalm, type TextTag, useInView } from "./effect-utils";

const LETTERS = "abcdefghijklmnopqrstuvwxyz0123456789#%&*+=";

/**
 * Text whose letters roll through random signs until they are right, from left to right. Every letter keeps its own
 * width, so nothing around it moves.
 */
@Component({
  selector: "[liteTextScramble]",
  imports: [NgTemplateOutlet],
  host: {
    "data-slot": "text-scramble",
    "[attr.data-rolling]": "rolling() !== null || undefined",
    "[class]": "classes()",
    "(pointerenter)": "onPointerenterNow($event)",
  },
  template: `
    <ng-template #children><ng-content /></ng-template>
    <span class="sr-only">
      <ng-container [ngTemplateOutlet]="children" />
    </span>
    <span aria-hidden="true">
      @for (item of partsOf(text(children)); track $index; let w = $index) {
        @let word = item.word;
        @let signs = item.letters;
        @if (value().test(word)) {
          {{ word }}
        } @else {
          <span class="inline-block whitespace-nowrap">
            @for (entry of signs; track $index; let i = $index) {
              @let letter = entry.letter; @let now = entry.now;
              <span class="relative inline-block">
                <span [class]="cn(now !== letter && 'invisible')">{{ letter }}</span>
                @if (now !== letter) {
                  <span class="absolute inset-0 flex justify-center text-fg-muted">{{ now }}</span>
                }
              </span>
            }
          </span>
        }
      }
    </span>
  `,
})
export class TextScramble {
  /** Starts when the text comes on the screen, or when the mouse is on it. A new text always starts it. */
  readonly trigger = input<"view" | "hover">("view");
  /** Milliseconds until every letter is right. */
  readonly duration = input(900, { transform: numberAttribute });
  /** The signs it picks from. */
  readonly letters = input<string>(LETTERS);
  private readonly root = hostElement<HTMLElement>();
  protected readonly seen = useInView(signal(this.root));
  protected readonly rolling = signal<string | null>(null);
  private frame = 0;
  protected roll() {
    cancelAnimationFrame(this.frame);
    if (isCalm()) return;
    const text = textOf(this.children());
    const start = performance.now();
    let last = 0;
    const step = (now: number) => {
      const done = Math.max(0, (now - start) / this.duration());
      if (done >= 1) {
        this.rolling.set(null);
        return;
      }
      if (now - last > 45) {
        last = now;
        const right = Math.floor(done * text.length);
        this.rolling.set(
          [...text]
            .map((letter, i) =>
              i < right || /\s/.test(letter) ? letter : this.letters()[Math.floor(Math.random() * this.letters().length)],
            )
            .join(""),
        );
      }
      this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }
  // It rolls when it comes on the screen, and again for a new text.
  private rolled = "";
  private first = true;
  protected readonly start = () => {
    if (!this.seen()) return;
    if (this.trigger() === "view" || !this.first) this.roll();
    this.first = false;
  };
  /** Words and the spaces between them, each letter with the sign it shows now, so that words never break. */
  protected readonly text = useText();
  protected partsOf(text: string) {
    const rolling = this.rolling();
    // While a new text comes in, the old roll can be of another length.
    const shown = rolling?.length === text.length ? rolling : null;
    let from = 0;
    return text.split(/(\s+)/).map((word) => {
      const at = from;
      from += word.length;
      return { word, letters: [...word].map((letter, i) => ({ letter, now: shown?.[at + i] ?? letter })) };
    });
  }
  protected onPointerenterNow(event: PointerEvent) {
    if (this.trigger() === "hover") this.roll();
  }
  readonly userClass = input("", { alias: "class" });
  private readonly children = viewChild.required<TemplateRef<unknown>>("children");
  protected readonly classes = computed(() => cn(this.userClass()));
  protected value() {
    return /^\s*$/;
  }
  protected readonly cn = cn;
  constructor() {
    afterNextRender(() => (this.rolled = textOf(this.children())));
    afterEveryRender(() => {
      const next = textOf(this.children());
      if (next === this.rolled) return;
      this.rolled = next;
      this.start();
    });
    watch(() => [this.seen(), (() => this.trigger())(), (() => this.duration())(), (() => this.letters())()] as const, this.start);
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }
}
