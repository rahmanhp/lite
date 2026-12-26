import { Component, computed, input, model } from "@angular/core";
import { chevronLeftStrokeIcon, chevronRightStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { IconButton } from "./icon-button";

const LABELS = {
  versions: "Versions",
  previous: "Previous version",
  next: "Next version",
  /** The visible place. */
  place: (index: number, count: number) => `${index} of ${count}`,
  /** What screen readers hear after a change. */
  announce: (index: number, count: number) => `Version ${index} of ${count}`,
};

/** Figma `Web / Branch Switcher`: previous, "2 of 3", next. A button at the end turns off but keeps the focus. */
@Component({
  selector: "lite-branch-switcher",
  imports: [Icon, IconButton],
  host: { style: "display: contents" },
  template: `
    @if (count() >= 2) {
      <div
        data-slot="branch-switcher"
        role="group"
        [attr.aria-label]="l().versions"
        [class]="cn('inline-flex w-fit items-center gap-0.5', userClass())"
      >
        <button liteIconButton size="sm" [aria-label]="l().previous" [aria-disabled]="index() < 1" (click)="step(-1)">
          <svg [liteIcon]="chevronLeftStrokeIcon"></svg>
        </button>
        <span aria-hidden="true" class="text-caption text-fg-muted tabular-nums">{{ l().place(index() + 1, count()) }}</span>
        <span role="status" class="sr-only">{{ l().announce(index() + 1, count()) }}</span>
        <button liteIconButton size="sm" [aria-label]="l().next" [aria-disabled]="index() + 1 >= count()" (click)="step(1)">
          <svg [liteIcon]="chevronRightStrokeIcon"></svg>
        </button>
      </div>
    }
  `,
})
export class BranchSwitcher {
  /** The version on screen, from 0. */
  readonly index = model.required<number>();
  /** How many versions there are. Renders nothing below 2. */
  readonly count = input.required<number>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected step(by: -1 | 1) {
    const next = this.index() + by;
    if (next >= 0 && next < this.count()) this.index.set(next);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  protected readonly chevronLeftStrokeIcon = chevronLeftStrokeIcon;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
}
