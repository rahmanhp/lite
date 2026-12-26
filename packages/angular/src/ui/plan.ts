import { afterRenderEffect, Component, computed, input } from "@angular/core";
import { checkStrokeIcon, listCheckStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement, uid } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { Button } from "./button";

const LABELS = {
  start: "Start",
  edit: "Edit plan",
  writing: "Writing the plan",
  ready: "The plan is ready",
  approved: "Plan approved",
};

export type PlanStep = {
  id: string;
  /** What happens, as a verb and an object. */
  title: string;
  /** One line more, such as the files it touches. */
  details?: Content;
};

/**
 * What the assistant wants to do, before it does it. Numbered steps on one line, which come in one by one while the
 * plan is written; Start and Edit plan at the end. After Start the card stays as a record, without the buttons.
 */
@Component({
  selector: "[litePlan]",
  imports: [Button, Icon, Render],
  host: {
    "[attr.title]": "null",
    "data-slot": "plan",
    "[attr.data-status]": "status()",
    "[attr.tabindex]": "tabindex() ?? -1",
    "[attr.aria-labelledby]": "ariaLabelledby() ?? id + '-title'",
    "[attr.aria-busy]": "writing() || undefined",
    "[class]": "classes()",
  },
  template: `
    @let status = this.status();
    <header class="flex gap-3 p-4 pb-0">
      <span
        aria-hidden="true"
        [class]="
          cn(
            'flex size-8 shrink-0 items-center justify-center rounded-md transition-colors [&_svg]:size-4',
            status === 'approved' ? 'bg-success-subtle text-success' : 'bg-primary-subtle text-link'
          )
        "
      >
        @if (status === "approved") {
          <svg [liteIcon]="checkStrokeIcon" class="animate-spring-in"></svg>
        } @else {
          <svg [liteIcon]="listCheckStrokeIcon"></svg>
        }
      </span>
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <p [attr.id]="id + '-title'" class="flex min-h-8 items-center text-small font-medium text-fg">{{ title() }}</p>
        @if (summary()) {
          <p class="text-small text-fg-muted">
            <ng-container *liteRender="summary(); let text">{{ text }}</ng-container>
          </p>
        }
      </div>
    </header>
    <ol role="list" class="flex flex-col p-4">
      @for (step of steps(); track step.id; let i = $index) {
        <li class="group relative flex animate-message-in gap-3 pb-4 last:pb-0">
          <!-- The line from this number to the next one. -->
          <span aria-hidden="true" class="absolute top-7 bottom-1 left-4 w-px -translate-x-1/2 bg-line group-last:hidden"></span>
          <span
            aria-hidden="true"
            class="mx-1 flex size-6 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-caption font-medium text-fg-muted tabular-nums"
            >{{ i + 1 }}</span
          >
          <span class="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
            <span class="text-small text-fg">{{ step.title }}</span>
            @if (step.details) {
              <span class="text-caption text-fg-muted">
                <ng-container *liteRender="step.details; let text">{{ text }}</ng-container>
              </span>
            }
          </span>
        </li>
      }
      @if (writing()) {
        <li aria-hidden="true" class="flex items-center gap-3">
          <span class="mx-1 size-6 shrink-0 animate-pulse rounded-full bg-muted"></span>
          <span class="h-3 w-2/5 animate-pulse rounded-full bg-muted"></span>
        </li>
      }
    </ol>
    @if (status === "ready" && (onStart() || onEdit())) {
      <footer class="flex flex-wrap items-center justify-end gap-2 border-t border-line px-4 py-3">
        @if (note()) {
          <span class="mr-auto text-caption text-fg-muted">
            <ng-container *liteRender="note(); let text">{{ text }}</ng-container>
          </span>
        }
        @if (onEdit()) {
          <button liteButton size="sm" variant="ghost" (click)="onEdit()?.()">{{ l().edit }}</button>
        }
        @if (onStart()) {
          <button liteButton size="sm" (click)="onButtonClick()">{{ l().start }}</button>
        }
      </footer>
    }
    <span role="status" class="sr-only">{{ l()[status] }}</span>
  `,
})
export class Plan {
  /** The goal in a few words. */
  readonly title = input.required<string>();
  /** One or two sentences about the approach. */
  readonly summary = input<Content>();
  readonly steps = input.required<PlanStep[]>();
  /** `writing` while the steps come in, `ready` for an answer, `approved` once it started. */
  readonly status = input<"writing" | "ready" | "approved">("ready");
  /** The line next to the buttons, such as "About 10 minutes". */
  readonly note = input<Content>();
  readonly onStart = input<(() => void) | undefined>();
  /** Shows Edit plan when set. */
  readonly onEdit = input<(() => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  private readonly root = hostElement<HTMLElement>();
  private started = false;
  protected readonly writing = computed(() => this.status() === "writing");
  protected onButtonClick() {
    this.started = true;
    this.onStart()?.();
  }
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  readonly ariaLabelledby = input<string>(undefined, { alias: "aria-labelledby" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full flex-col rounded-lg border border-line bg-bg text-left", this.userClass()));
  protected readonly cn = cn;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly listCheckStrokeIcon = listCheckStrokeIcon;
  constructor() {
    // Start goes away after the press: keep the focus on the card instead of losing it.
    afterRenderEffect(() => {
      if (this.status() === "approved" && this.started) this.root?.focus({ preventScroll: true });
      this.started = false;
    });
  }
}
