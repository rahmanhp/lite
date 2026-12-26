import { NgTemplateOutlet } from "@angular/common";
import { afterRenderEffect, Component, computed, input, numberAttribute, signal } from "@angular/core";
import { cn } from "@/lib/cn";
import { hostElement } from "@/lib/reactive";
import { useText } from "@/lib/render";
import { type TextTag, useCalm, useInView } from "./effect-utils";

const wordsOf = (text: string) => text.split(/\s+/).filter(Boolean);

/** Text that shows up word by word. Screen readers get the whole text at once. */
@Component({
  selector: "[liteTextReveal]",
  imports: [NgTemplateOutlet],
  host: {
    "data-slot": "text-reveal",
    "[attr.data-shown]": "seen() || undefined",
    "[class]": "classes()",
    "[style]": "{ '--reveal': 1, ...style() }",
  },
  template: `
    <ng-template #children><ng-content /></ng-template>
    <span class="sr-only">
      <ng-container [ngTemplateOutlet]="children" />
    </span>
    <span aria-hidden="true">
      @for (word of wordsOf(text(children)); track $index; let i = $index) {
        <span>
          @if (i > 0) {
            {{ " " }}
          }
          <!-- Starts at 0.6, so that the words that still wait pass AA contrast. -->
          @if (by() === "scroll") {
            <span
              [style]="{ opacity: 'calc(0.6 + 0.4 * clamp(0, var(--reveal) * ' + wordsOf(text(children)).length + ' - ' + i + ', 1))' }"
              >{{ word }}</span
            >
          } @else {
            <span class="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom">
              <span
                [class]="
                  cn(
                    'inline-block transition-[translate] duration-(--duration-spring-gentle) ease-out [@media(scripting:none)]:translate-y-0 [@media(scripting:none)]:opacity-100',
                    seen() ? 'translate-y-0' : 'translate-y-full opacity-0'
                  )
                "
                [style]="{ transitionDelay: i * stagger() + 'ms' }"
                >{{ word }}</span
              >
            </span>
          }
        </span>
      }
    </span>
  `,
})
export class TextReveal {
  readonly style = input<Record<string, string | number>>();
  /** `view`: the words come up one by one, once. `scroll`: they get their color while people scroll. */
  readonly by = input<"view" | "scroll">("view");
  /** Milliseconds between two words, for `view`. */
  readonly stagger = input(50, { transform: numberAttribute });
  /** The area that scrolls, for `scroll`. Leave it out for the page. */
  readonly target = input<HTMLElement | null>();
  private readonly root = hostElement<HTMLElement>();
  protected readonly calm = useCalm();
  protected readonly seen = useInView(signal(this.root));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("text-fg", this.userClass()));
  protected readonly text = useText();
  protected readonly wordsOf = wordsOf;
  protected readonly cn = cn;
  constructor() {
    afterRenderEffect((onCleanup) => {
      const text = this.root;
      if (this.by() !== "scroll" || !text) return;
      if (this.calm()) {
        text.style.setProperty("--reveal", "1");
        return;
      }
      const area = this.target();
      const from: HTMLElement | Window = area ?? window;
      let frame = 0;
      const measure = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const box = text.getBoundingClientRect();
          const top = area?.getBoundingClientRect().top ?? 0;
          const height = area?.clientHeight ?? window.innerHeight;
          // From the moment the text is a little way in, until its end stands above the middle.
          const start = top + height * 0.85;
          const way = height * 0.4 + box.height;
          text.style.setProperty("--reveal", String(Math.max(0, Math.min(1, (start - box.top) / way))));
        });
      };
      measure();
      from.addEventListener("scroll", measure, { passive: true });
      window.addEventListener("resize", measure);
      onCleanup(() => {
        cancelAnimationFrame(frame);
        from.removeEventListener("scroll", measure);
        window.removeEventListener("resize", measure);
      });
    });
  }
}
