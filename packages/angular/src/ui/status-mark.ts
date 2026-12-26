import { Component, computed, input } from "@angular/core";
import { cancelStrokeIcon, checkStrokeIcon, handPalmStrokeIcon, minusStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";

/** The state of one piece of work an agent does. */
export type WorkStatus = "pending" | "running" | "waiting" | "done" | "error" | "skipped";

/** The states in words, for the text next to a mark. */
export const WORK_STATUS_LABELS: Record<WorkStatus, string> = {
  pending: "Not started",
  running: "Working",
  waiting: "Needs you",
  done: "Done",
  error: "Failed",
  skipped: "Skipped",
};

const TONES: Record<WorkStatus, string> = {
  pending: "text-fg-muted",
  running: "text-link",
  waiting: "bg-warning-subtle text-warning",
  done: "bg-success-subtle text-success",
  error: "bg-danger-subtle text-danger",
  skipped: "bg-muted text-fg-muted",
};

const ICONS = { waiting: handPalmStrokeIcon, done: checkStrokeIcon, error: cancelStrokeIcon, skipped: minusStrokeIcon };

/**
 * The 20px round mark of a task, a step, an agent or a node: a dashed ring that has not started, an arc that turns
 * while it runs, then a check, a cross, a dash or a hand. A new state springs in.
 */
@Component({
  selector: "[liteStatusMark]",
  imports: [Icon],
  host: {
    "data-slot": "status-mark",
    "[attr.data-status]": "status()",
    "[attr.role]": "ownRole() ?? (label() ? 'img' : undefined)",
    "[attr.aria-label]": "ariaLabel() ?? label()",
    "[attr.aria-hidden]": "label() ? undefined : true",
    "[class]": "classes()",
  },
  template: `
    @if (icon(); as icon) {
      @for (key of [status()]; track "" + key) {
        <svg [liteIcon]="icon" class="size-3 animate-spring-in"></svg>
      }
    } @else {
      <svg
        viewBox="0 0 20 20"
        fill="none"
        [attr.stroke-width]="status() === 'pending' ? 1.5 : 2"
        stroke-linecap="round"
        [class]="cn('size-full', status() === 'running' && 'animate-spin')"
      >
        <circle
          cx="10"
          cy="10"
          r="8"
          [attr.stroke-dasharray]="status() === 'pending' ? '2.2 4.08' : undefined"
          [class]="status() === 'pending' ? 'stroke-current' : 'stroke-line'"
        ></circle>
        @if (status() === "running") {
          <path d="M10 2a8 8 0 0 1 8 8" class="stroke-current"></path>
        }
      </svg>
    }
  `,
})
export class StatusMark {
  readonly status = input.required<WorkStatus>();
  /** Read out by screen readers. Leave it out when the state is written next to the mark. */
  readonly label = input<string>();
  protected readonly icon = computed(() => {
    const status = this.status();
    return status === "pending" || status === "running" ? null : ICONS[status];
  });
  readonly ownRole = input<string>(undefined, { alias: "role" });
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("inline-flex size-5 shrink-0 items-center justify-center rounded-full transition-colors", TONES[this.status()], this.userClass()),
  );
  protected readonly cn = cn;
}
