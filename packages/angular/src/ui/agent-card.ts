import { Component, computed, input } from "@angular/core";
import { robotStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";
import { type WorkStatus } from "./status-mark";

const LABELS = {
  status: {
    pending: "Idle",
    running: "Working",
    waiting: "Needs you",
    done: "Done",
    error: "Failed",
    skipped: "Stopped",
  } as Record<WorkStatus, string>,
  tools: "Tools",
};

const BADGE: Record<WorkStatus, string> = {
  pending: "bg-muted text-fg-muted",
  running: "bg-primary-subtle text-link",
  waiting: "bg-warning-subtle text-warning",
  done: "bg-success-subtle text-success",
  error: "bg-danger-subtle text-danger",
  skipped: "bg-muted text-fg-muted",
};

/**
 * One agent: who it is, what it is for and what it does now. While it works, its dot sends out a ring and the activity
 * line shimmers. The state is always written in words.
 */
@Component({
  selector: "[liteAgentCard]",
  imports: [Icon, Render],
  host: {
    "[attr.role]": "null",
    "[attr.name]": "null",
    "data-slot": "agent-card",
    "[attr.data-status]": "status()",
    "[attr.aria-label]": "ariaLabel() ?? name()",
    "[class]": "classes()",
  },
  template: `
    <header class="flex items-start gap-3">
      <span
        aria-hidden="true"
        class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-fg [&_img]:size-full [&_img]:object-cover [&_svg]:size-5"
      >
        @if (icon()) {
          <ng-container *liteRender="icon(); let text">{{ text }}</ng-container>
        } @else {
          <svg [liteIcon]="robotStrokeIcon"></svg>
        }
      </span>
      <span class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="truncate text-small font-medium text-fg">{{ name() }}</span>
        @if (role()) {
          <span class="text-caption text-fg-muted">
            <ng-container *liteRender="role(); let text">{{ text }}</ng-container>
          </span>
        }
      </span>
      <span
        role="status"
        [class]="
          cn('inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2 text-caption font-medium transition-colors', BADGE[status()])
        "
      >
        <span aria-hidden="true" class="relative flex size-1.5">
          @if (working()) {
            <span class="absolute inset-0 animate-ping rounded-full bg-current"></span>
          }
          <span class="relative size-1.5 rounded-full bg-current"></span> </span
        >&ngsp;{{ l().status[status()] }}</span
      >
    </header>
    @if (activity()) {
      <p [class]="cn('text-small', status() === 'error' ? 'text-danger' : 'text-fg-muted')">
        @if (working()) {
          <span class="animate-shimmer bg-shimmer">
            <ng-container *liteRender="activity(); let text">{{ text }}</ng-container>
          </span>
        } @else {
          <ng-container *liteRender="activity(); let text">{{ text }}</ng-container>
        }
      </p>
    }
    @if (tools().length > 0) {
      <ul role="list" [attr.aria-label]="l().tools" class="flex flex-wrap gap-1.5">
        @for (tool of tools(); track tool) {
          <li class="rounded-sm bg-muted px-1.5 py-0.5 text-caption text-fg-muted">{{ tool }}</li>
        }
      </ul>
    }
    @if (facts().length > 0 || actions()) {
      <footer class="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-3">
        @if (facts().length > 0) {
          <dl class="flex flex-wrap gap-x-5 gap-y-1.5">
            @for (fact of facts(); track fact.label) {
              <div class="flex flex-col">
                <dt class="text-caption text-fg-muted">{{ fact.label }}</dt>
                <dd class="text-caption font-medium text-fg tabular-nums">
                  <ng-container *liteRender="fact.value; let text">{{ text }}</ng-container>
                </dd>
              </div>
            }
          </dl>
        }
        @if (actions()) {
          <div class="ml-auto flex items-center gap-2">
            <ng-container *liteRender="actions(); let text">{{ text }}</ng-container>
          </div>
        }
      </footer>
    }
  `,
})
export class AgentCard {
  /** What this agent is for, in one line. */
  readonly role = input<Content>();
  readonly name = input.required<string>();
  /** An icon or an image. A robot when left out. */
  readonly icon = input<Content>();
  readonly status = input<WorkStatus>("pending");
  /** What it does right now, or what came out. */
  readonly activity = input<Content>();
  /** The tools it can use. */
  readonly tools = input<string[]>([]);
  /** Small facts in the footer, such as the model, the time and the cost. */
  readonly facts = input<{ label: string; value: Content }[]>([]);
  /** Buttons, such as Open or Stop. */
  readonly actions = input<Content>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly working = computed(() => this.status() === "running");
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4 text-left", this.userClass()),
  );
  protected readonly robotStrokeIcon = robotStrokeIcon;
  protected readonly cn = cn;
  protected readonly BADGE = BADGE;
}
