import { Component, computed, Directive, inject, InjectionToken, input, output, type Signal } from "@angular/core";
import { arrowRightStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { passClass } from "@/lib/reactive";
import { Icon } from "@/lib/icon";

type Layout = "row" | "list";

const LayoutContext = new InjectionToken<Signal<Layout>>("LayoutContext");

@Component({
  selector: "[liteSuggestion]",
  imports: [Attrs, Icon],
  host: { "[class]": "classes()" },
  template: `
    <button
      type="button"
      data-slot="suggestion"
      (click)="onButtonClick($event)"
      [class]="
        cn(
          'flex cursor-pointer items-center text-left text-small text-fg transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50',
          list() ? 'min-h-10 w-full gap-3 px-1 py-2' : 'min-h-8 max-w-full rounded-full border border-line px-3 py-1',
          userClass()
        )
      "
      [liteAttrs]="this"
    >
      @if (list()) {
        <svg [liteIcon]="arrowRightStrokeIcon" class="size-4 shrink-0 text-fg-muted"></svg>
      }
      <ng-content />
    </button>
  `,
})
export class Suggestion extends InnerAttrs {
  /** The prompt to send when it is longer than the text on screen. */
  readonly value = input<string>();
  /** Called with the prompt: `value`, or the text of the button. */
  readonly selected = output<string>();
  protected readonly layout = inject(LayoutContext, { optional: true });
  protected readonly list = computed(() => this.layout?.() === "list");
  protected onButtonClick(event: MouseEvent) {
    if (!event.defaultPrevented) this.selected.emit(this.value() ?? (event.currentTarget as HTMLButtonElement).textContent ?? "");
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("min-w-0", !this.list() && "max-w-full"));
  protected readonly cn = cn;
  protected readonly arrowRightStrokeIcon = arrowRightStrokeIcon;
  constructor() {
    super();
    passClass();
  }
}

/** Figma `Web / Suggestions`: prompts to start with or to go on with. They arrive one by one. */
@Directive({
  selector: "[liteSuggestions]",
  providers: [{ provide: LayoutContext, useFactory: () => inject(Suggestions).shared }],
  host: { "data-slot": "suggestions", role: "list", "[class]": "classes()" },
})
export class Suggestions {
  /** Pills that wrap, or rows with a line between them. */
  readonly layout = input<Layout>("row");
  readonly shared = computed(() => this.layout());
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "w-full *:animate-suggestion-in *:nth-2:[animation-delay:60ms] *:nth-3:[animation-delay:120ms] *:nth-4:[animation-delay:180ms] motion-reduce:*:animate-none",
      this.layout() === "row" ? "flex flex-wrap gap-2" : "flex flex-col divide-y divide-line",
      this.userClass(),
    ),
  );
}
