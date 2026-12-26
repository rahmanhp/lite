import { afterRenderEffect, Component, ElementRef, signal, viewChild } from "@angular/core";
import { RollingNumber } from "@/components/ui/rolling-number";
import { elementOf } from "@/lib/reactive";

/** Example content: replace it with your own. */
const content = {
  title: "Small team, long list of friends",
  lead: "Counted on 1 December 2026.",
  numbers: [
    { value: 12400, label: "teams use it every week", suffix: "+" },
    { value: 38, label: "countries, from Jakarta to Oslo" },
    { value: 99.98, label: "of the time it just works", suffix: "%", format: { minimumFractionDigits: 2 } },
    { value: 4, label: "minutes until a person answers" },
  ] as { value: number; label: string; suffix?: string; format?: Intl.NumberFormatOptions }[],
};

/** Four numbers that say how you are doing. They count up once, when people reach them. */
@Component({
  selector: "app-numbers-section",
  imports: [RollingNumber],
  host: { class: "contents" },
  template: `
    <section #areaRef class="w-full rounded-xl bg-primary-subtle px-6 py-12 @container">
      <div class="mx-auto max-w-240">
        <h2 class="text-h3 font-semibold text-balance">{{ content.title }}</h2>
        <p class="mt-1 text-small text-fg-muted">{{ content.lead }}</p>
        <dl class="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 @md:grid-cols-4">
          @for (number of content.numbers; track number.label) {
            <div class="flex flex-col-reverse justify-end gap-1">
              <dt class="text-small text-fg-muted">{{ number.label }}</dt>
              <dd class="text-h3 font-semibold text-link">
                <span
                  liteRollingNumber
                  [value]="counting() ? 0 : number.value"
                  [suffix]="number.suffix ?? ''"
                  [format]="number.format"
                ></span>
              </dd>
            </div>
          }
        </dl>
      </div>
    </section>
  `,
})
export class NumbersSection {
  private readonly areaRef = viewChild<unknown, ElementRef<HTMLElement>>("areaRef", { read: ElementRef });
  protected readonly area = elementOf(this.areaRef);
  // Right from the start the page holds the real numbers. Only a section below the fold waits at zero.
  protected readonly counting = signal(false);
  protected readonly content = content;
  constructor() {
    afterRenderEffect((onCleanup) => {
      const section = this.area();
      if (!section || !("IntersectionObserver" in window)) return;
      let waits = false;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            if (waits) this.counting.set(false);
            observer.disconnect();
          } else if (!waits) {
            waits = true;
            this.counting.set(true);
          }
        },
        { threshold: 0.4 },
      );
      observer.observe(section);
      onCleanup(() => observer.disconnect());
    });
  }
}
