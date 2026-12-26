import { afterRenderEffect, booleanAttribute, Component, computed, input, numberAttribute, signal } from "@angular/core";
import { cn } from "@/lib/cn";
import { hostElement } from "@/lib/reactive";
import { useCalm, useInView } from "./effect-utils";

/** Words that are typed and erased, one after the other. Screen readers hear all of them once, as a list. */
@Component({
  selector: "[liteTypewriter]",
  host: { "data-slot": "typewriter", "[class]": "classes()" },
  template: `
    <span class="sr-only">{{ words().join(", ") }}</span>
    <span aria-hidden="true"
      ><ng-container>{{ calm() ? words()[0] : text().slice(0, state().length) }}</ng-container>
      @if (!hideCursor()) {
        <span
          [class]="cn('ml-[0.06em] inline-block h-[1.05em] w-[0.08em] min-w-px translate-y-[0.18em] bg-link', full() && 'animate-blink')"
        ></span>
      }
      <!-- Keeps the height of the line while nothing is typed. --><ng-container>{{ "​" }}</ng-container></span
    >
  `,
})
export class Typewriter {
  /** The words or sentences it types, one after the other. */
  readonly words = input.required<string[]>();
  /** Milliseconds for a letter. Erasing takes half of it. */
  readonly speed = input(70, { transform: numberAttribute });
  /** Milliseconds a finished word stays. */
  readonly pause = input(1800, { transform: numberAttribute });
  /** Starts again after the last one. Without it, the last one stays. */
  readonly loop = input(true, { transform: booleanAttribute });
  /** Hides the cursor. */
  readonly hideCursor = input(false, { transform: booleanAttribute });
  private readonly root = hostElement<HTMLSpanElement>();
  protected readonly seen = useInView(signal(this.root), () => false);
  protected readonly calm = useCalm();
  protected readonly state = signal({ word: 0, length: 0, erasing: false });
  protected readonly text = computed(() => this.words()[this.state().word % this.words().length] ?? "");
  protected readonly last = computed(() => !this.loop() && this.state().word >= this.words().length - 1);
  protected readonly full = computed(() => this.state().length >= this.text().length);
  protected readonly ended = computed(() => this.full() && !this.state().erasing && (this.last() || this.words().length < 2));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(this.userClass()));
  protected readonly cn = cn;
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (!this.seen() || this.calm() || this.ended()) return;
      const { word, length, erasing } = this.state();
      const wait = erasing ? this.speed() / 2 : this.full() ? this.pause() : this.speed();
      const timer = setTimeout(() => {
        if (!erasing && !this.full()) this.state.set({ word, length: length + 1, erasing });
        else if (length > 0) this.state.set({ word, length: length - 1, erasing: true });
        else this.state.set({ word: (word + 1) % this.words().length, length: 0, erasing: false });
      }, wait);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
