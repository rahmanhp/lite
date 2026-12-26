import { NgTemplateOutlet } from "@angular/common";
import { Component, ElementRef, TemplateRef, afterRenderEffect, computed, input, untracked, viewChild, viewChildren } from "@angular/core";
import { cn } from "@/lib/cn";
import { elementOf } from "@/lib/reactive";
import { useText } from "@/lib/render";
import { isCalm } from "./effect-utils";

/** Each letter with a key that says which one it is of its kind, so that the same letters stay the same. */
const lettersOf = (text: string) => {
  const count: Record<string, number> = {};
  return [...text].map((letter) => {
    count[letter] = (count[letter] ?? 0) + 1;
    return { letter, key: `${letter}${count[letter]}` };
  });
};

/** Text that turns into the next text: letters in both slide to their new place, the others fade in and out. */
@Component({
  selector: "[liteTextMorph]",
  imports: [NgTemplateOutlet],
  host: { "data-slot": "text-morph", "[class]": "classes()" },
  template: `
    <ng-template #children><ng-content /></ng-template>
    <span class="sr-only"><ng-container [ngTemplateOutlet]="children" /></span>
    <span #row aria-hidden="true" class="relative inline-block whitespace-pre">
      @for (item of letters(); track item.key) {
        <span #cell class="inline-block">{{ item.letter }}</span>
      }
    </span>
  `,
})
export class TextMorph {
  private readonly children = viewChild.required<TemplateRef<unknown>>("children");
  private readonly text = useText();
  protected readonly letters = computed(() => lettersOf(this.text(this.children())));
  private readonly rowRef = viewChild<unknown, ElementRef<HTMLElement>>("row", { read: ElementRef });
  private readonly row = elementOf(this.rowRef);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(this.userClass()));

  /** The letters on the page: this changes after they are drawn, `letters` before. */
  private readonly cells = viewChildren<unknown, ElementRef<HTMLElement>>("cell", { read: ElementRef });

  constructor() {
    let before = new Map<string, { element: HTMLElement; left: number; top: number }>();
    afterRenderEffect(() => {
      const cells = this.cells();
      const row = this.row();
      const letters = untracked(this.letters);
      if (!row || cells.length !== letters.length) return;
      const now = new Map(
        letters.map(({ key }, i) => {
          const element = cells[i].nativeElement;
          return [key, { element, left: element.offsetLeft, top: element.offsetTop }] as const;
        }),
      );
      if (before.size && !isCalm()) {
        const easing = getComputedStyle(row).getPropertyValue("--ease-spring-snappy") || "ease-out";
        for (const [key, { element, left, top }] of now) {
          const old = before.get(key);
          if (!old)
            element.animate(
              [
                { opacity: 0, scale: 0.6 },
                { opacity: 1, scale: 1 },
              ],
              { duration: 450, easing },
            );
          else if (old.left !== left || old.top !== top) {
            element.animate([{ transform: `translate(${old.left - left}px, ${old.top - top}px)` }, { transform: "none" }], {
              duration: 450,
              easing,
            });
          }
        }
        for (const [key, { element, left, top }] of before) {
          if (now.has(key)) continue;
          // A copy of a letter that left fades out in its old place.
          const copy = element.cloneNode(true) as HTMLElement;
          Object.assign(copy.style, { position: "absolute", left: `${left}px`, top: `${top}px` });
          row.append(copy);
          void copy
            .animate(
              [
                { opacity: 1, scale: 1 },
                { opacity: 0, scale: 0.6 },
              ],
              120,
            )
            .finished.finally(() => copy.remove());
        }
      }
      before = now;
    });
  }
}
