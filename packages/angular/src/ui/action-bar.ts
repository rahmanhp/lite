import { Component, computed, input, linkedSignal, output } from "@angular/core";
import { cancelStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { watch } from "@/lib/reactive";
import { fill } from "./input-utils";

const LABELS = {
  /** The name of the bar for screen readers. */
  bar: "Actions for the selection",
  selected: "{count} selected",
  clear: "Clear selection",
};

const POSITIONS = {
  fixed: "fixed bottom-6 left-1/2 z-40 -translate-x-1/2",
  absolute: "absolute bottom-4 left-1/2 z-10 -translate-x-1/2",
  static: "",
} as const;

/**
 * What you can do with the selected rows or files. It comes up when something is selected and goes away with the
 * selection, so the page itself never moves.
 */
@Component({
  selector: "[liteActionBar]",
  imports: [Icon],
  host: {
    "data-slot": "action-bar",
    role: "group",
    "[attr.aria-label]": "ariaLabel() ?? l().bar",
    "[attr.inert]": "!open() ? '' : null",
    "[class]": "classes()",
    "(keydown)": "onDivKeydown($event)",
  },
  template: `
    <span role="status" class="px-2.5 text-small font-medium whitespace-nowrap tabular-nums">{{
      fill(l().selected, { count: last() })
    }}</span>
    <span aria-hidden="true" class="h-5 w-px shrink-0 bg-line"></span>
    <div class="flex min-w-0 items-center gap-0.5 overflow-x-auto">
      <ng-content />
    </div>
    <span aria-hidden="true" class="h-5 w-px shrink-0 bg-line"></span>
    <button
      type="button"
      [attr.aria-label]="l().clear"
      (click)="clear.emit()"
      class="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg [&_svg]:size-4"
    >
      <svg [liteIcon]="cancelStrokeIcon"></svg>
    </button>
  `,
})
export class ActionBar {
  /** How many things are selected. The bar shows from 1 on. */
  readonly count = input.required<number>();
  /** At the bottom of the window, of the nearest `relative` parent, or in the flow. */
  readonly position = input<keyof typeof POSITIONS>("fixed");
  readonly labels = input<Partial<typeof LABELS>>();
  /** Called by the × and by Escape in the bar. */
  readonly clear = output<void>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly open = computed(() => this.count() > 0);
  // While the bar goes away it keeps the last number, not "0 selected".
  protected readonly last = linkedSignal<number, number>({
    source: () => this.count(),
    // It keeps saying the last number while it leaves.
    computation: (count, before) => (count > 0 ? count : (before?.value ?? count)),
  });
  protected onDivKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && !event.defaultPrevented) this.clear.emit();
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "flex w-max max-w-[calc(100%-2rem)] items-center gap-1 rounded-lg border border-line bg-bg p-1.5 text-fg shadow-lg transition-[opacity,translate,visibility] duration-(--duration-slow) ease-spring-snappy",
      POSITIONS[this.position()],
      !this.open() && "invisible translate-y-4 opacity-0",
      this.userClass(),
    ),
  );
  protected readonly fill = fill;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  constructor() {
    watch(
      () => this.count(),
      (now) => {
        if (now > 0) this.last.set(now);
      },
    );
  }
}
