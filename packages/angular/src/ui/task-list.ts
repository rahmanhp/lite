import { booleanAttribute, Component, computed, inject, input } from "@angular/core";
import { chevronDownStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";
import { CollapsibleButton, CollapsiblePanel, CollapsibleRoot } from "./collapsible";
import { StatusMark, WORK_STATUS_LABELS, type WorkStatus } from "./status-mark";

const LABELS = {
  title: "Tasks",
  count: (done: number, total: number) => `${done} of ${total}`,
  progress: (done: number, total: number) => `${done} of ${total} tasks done`,
  status: WORK_STATUS_LABELS,
};

export type TaskItem = {
  id: string;
  title: string;
  status?: WorkStatus;
  /** One line under the title: what it is doing now, or why it stopped. */
  details?: Content;
};

/**
 * The work of an agent as a checklist that updates while it runs. The header holds the count and a thin bar, and
 * closes the list to one line with the task that runs now. A finished task gets a drawn check and a line through it.
 */
@Component({
  selector: "[liteTaskList]",
  imports: [CollapsibleButton, CollapsiblePanel, Icon, Render, StatusMark],
  host: { "[attr.title]": "null", "data-slot": "task-list", "[class]": "classes()" },
  hostDirectives: [{ directive: CollapsibleRoot, inputs: ["open"], outputs: ["openChange"] }],
  template: `
    <button
      liteCollapsibleButton
      class="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2"
    >
      <span class="shrink-0 text-small font-medium text-fg">{{ title() ?? l().title }}</span>
      <span class="min-w-0 flex-1 truncate text-caption text-fg-muted">
        <span class="animate-fade-in group-data-[state=open]/tasks:hidden">{{ now()?.title }}</span>
      </span>
      <span aria-hidden="true" class="shrink-0 text-caption text-fg-muted tabular-nums">{{ l().count(done(), tasks().length) }}</span>
      <span class="sr-only">{{ l().progress(done(), tasks().length) }}</span>
      <svg
        [liteIcon]="chevronDownStrokeIcon"
        class="size-4 shrink-0 text-fg-muted transition-transform duration-(--duration-slow) group-data-[state=open]/tasks:rotate-180"
      ></svg>
    </button>
    <span aria-hidden="true" class="block h-0.5 bg-line">
      <span
        [class]="
          cn(
            'block h-full transition-[width,background-color] duration-(--duration-slower)',
            failed() ? 'bg-danger' : done() === tasks().length ? 'bg-success' : 'bg-primary'
          )
        "
        [style]="{ width: (tasks().length ? (done() / tasks().length) * 100 : 0) + '%' }"
      ></span>
    </span>
    <div liteCollapsiblePanel class="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in">
      <ul role="list" class="flex flex-col p-2">
        @for (item of tasks(); track item.id) {
          @let name = item.title;
          @let status = item.status ?? "pending";
          @let details = item.details;
          <li
            [attr.data-status]="status"
            [class]="cn('flex animate-message-in gap-3 rounded-md px-2 py-1.5 transition-colors', status === 'running' && 'bg-surface')"
          >
            <span liteStatusMark [status]="status" [label]="l().status[status]"></span>
            <span class="flex min-w-0 flex-1 flex-col gap-0.5">
              <!-- The line is a background, so it can be drawn from left to right, also over two lines of text. -->
              <span
                [class]="
                  cn(
                    'w-fit bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat text-small transition-[background-size,color] duration-(--duration-slower)',
                    '[background-position:0_55%]',
                    status === 'done' ? 'bg-size-[100%_1px] text-fg-muted' : 'bg-size-[0%_1px]',
                    status === 'running' ? 'font-medium text-fg' : status !== 'done' && 'text-fg',
                    status === 'skipped' && 'text-fg-muted'
                  )
                "
                >{{ name }}</span
              >
              @if (details) {
                <span [class]="cn('text-caption', status === 'error' ? 'text-danger' : 'text-fg-muted')">
                  <ng-container *liteRender="details; let text">{{ text }}</ng-container>
                </span>
              }
            </span>
          </li>
        }
      </ul>
    </div>
    <!-- One short line per change, instead of the whole list. -->
    <span role="status" class="sr-only">{{ l().progress(done(), tasks().length) }}</span>
  `,
})
export class TaskList {
  protected readonly collapsible = inject(CollapsibleRoot);
  constructor() {
    // Open until people close it, unless `[open]` says otherwise.
    this.collapsible.open.set(true);
  }
  readonly defaultOpen = input(true, { transform: booleanAttribute });
  readonly title = input<string>();
  readonly tasks = input.required<TaskItem[]>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly done = computed(() => this.tasks().filter((task) => task.status === "done" || task.status === "skipped").length);
  protected readonly now = computed(
    () => this.tasks().find((task) => task.status === "running") ?? this.tasks().find((task) => task.status === "waiting"),
  );
  protected readonly failed = computed(() => this.tasks().some((task) => task.status === "error"));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("group/tasks w-full overflow-hidden rounded-lg border border-line bg-bg text-left", this.userClass()),
  );
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
  protected readonly cn = cn;
}
