import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, input, contentChildren } from "@angular/core";
import { checkStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Item } from "@/lib/render";

export type StepStatus = "done" | "current" | "upcoming";

/** Figma `Web / Step`: Done (`primary` with a check), Current (`link` ring), Upcoming (`line-strong` ring, muted). */
@Component({
  selector: "[liteStep]",
  imports: [Icon],
  host: {
    "data-slot": "step",
    "[attr.data-status]": "status()",
    "[attr.aria-current]": "status() === 'current' ? 'step' : undefined",
    "[class]": "classes()",
  },
  template: `
    <span
      aria-hidden="true"
      [class]="
        cn(
          'flex size-6 shrink-0 items-center justify-center rounded-full text-caption font-medium',
          status() === 'done' && 'bg-primary text-primary-fg',
          status() === 'current' && 'border-2 border-link text-link',
          status() === 'upcoming' && 'border border-line-strong text-fg-muted'
        )
      "
    >
      @if (status() === "done") {
        <svg [liteIcon]="checkStrokeIcon" class="size-3.5"></svg>
      } @else {
        {{ index() }}
      }
    </span>
    <ng-content />
    @if (statusLabel()) {
      <span class="sr-only">({{ statusLabel() }})</span>
    }
  `,
})
export class Step {
  readonly status = input.required<StepStatus>();
  /** The number shown while not done. */
  readonly index = input.required<number>();
  /** Read after the label, such as "completed" (Done is otherwise shown only by the check). */
  readonly statusLabel = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex items-center gap-2 text-small font-semibold", this.status() === "upcoming" ? "text-fg-muted" : "text-fg", this.userClass()),
  );
  protected readonly cn = cn;
  protected readonly checkStrokeIcon = checkStrokeIcon;
}

/** Figma `Web / Stepper`: steps joined by 1px `line` connectors, Horizontal or Vertical. Mark each `liteStep` with `*liteItem`. */
@Component({
  selector: "[liteStepper]",
  imports: [NgTemplateOutlet],
  host: { "data-slot": "stepper", "[attr.data-orientation]": "orientation()", "[class]": "classes()" },
  template: `
    @for (step of steps(); track $index; let i = $index) {
      @if (i > 0) {
        <li
          role="presentation"
          aria-hidden="true"
          [class]="cn('bg-line', orientation() === 'horizontal' ? 'h-px w-10' : 'ml-3 h-4 w-px')"
        ></li>
      }
      <ng-container [ngTemplateOutlet]="step.template" />
    }
  `,
})
export class Stepper {
  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  protected readonly steps = contentChildren(Item);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex", this.orientation() === "horizontal" ? "flex-wrap items-center gap-3" : "flex-col gap-2", this.userClass()),
  );
  protected readonly cn = cn;
}
