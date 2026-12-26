import { Component, computed, input, signal } from "@angular/core";
import { arrowClockwiseStrokeIcon, chevronRightStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { type Content, Render } from "@/lib/render";
import { Button } from "./button";
import { StatusMark } from "./status-mark";

export type TestStatus = "passed" | "failed" | "skipped" | "running";

const LABELS = {
  title: "Test results",
  all: "All",
  passed: "Passed",
  failed: "Failed",
  skipped: "Skipped",
  running: "Running",
  show: "Show tests",
  rerun: "Run failed tests again",
  /** The headline. */
  summary: (failed: number, running: number, total: number) =>
    running > 0
      ? `Running, ${total - running} of ${total} done`
      : failed > 0
        ? `${failed} of ${total} tests failed`
        : total === 1
          ? "1 test passed"
          : `All ${total} tests passed`,
};

export type TestCase = {
  id: string;
  name: string;
  status: TestStatus;
  /** Milliseconds. */
  time?: number;
  /** What went wrong. The first failed test opens by itself. */
  error?: Content;
};

export type TestSuite = { name: string; tests: TestCase[] };

const ORDER = ["passed", "failed", "skipped", "running"] as const;

const BAR = { passed: "bg-success", failed: "bg-danger", skipped: "bg-fg-subtle", running: "bg-line-strong" };

const MARKS = { passed: "done", failed: "error", skipped: "skipped", running: "running" } as const;

const formatTime = (ms: number) => (ms < 1000 ? `${Math.round(ms)}ms` : `${Number((ms / 1000).toFixed(1))}s`);

/**
 * How a test run went: one sentence, a bar with the share of each result, and the tests by file. Failed tests open to
 * their error. The filters only show up for results that exist.
 */
@Component({
  selector: "[liteTestResults]",
  imports: [Button, Icon, Render, StatusMark],
  host: { "data-slot": "test-results", "[attr.aria-label]": "ariaLabel() ?? l().title", "[class]": "classes()" },
  template: `
    <header class="flex flex-col gap-3 p-4">
      <div class="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-2">
        <span liteStatusMark [status]="running() ? 'running' : failed() ? 'error' : 'done'"></span>
        <p role="status" class="text-small font-medium text-fg">{{ l().summary(failed(), running(), tests().length) }}</p>
        @if (time() > 0) {
          <span class="text-caption text-fg-muted tabular-nums">{{ formatTime(time()) }}</span>
        }
        @if (onRerun() && failed() > 0 && running() === 0) {
          <button liteButton size="sm" variant="secondary" (click)="onRerun()?.()" class="ml-auto">
            <svg [liteIcon]="arrowClockwiseStrokeIcon"></svg>{{ l().rerun }}
          </button>
        }
      </div>
      <div aria-hidden="true" class="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
        @for (status of ORDER; track status) {
          <span
            [class]="cn('h-full transition-[flex-grow] duration-(--duration-slower)', BAR[status], count(status) === 0 && '-mr-0.5')"
            [style]="{ flexGrow: count(status), flexBasis: 0 }"
          ></span>
        }
      </div>
      @if (present().length > 1) {
        <div role="group" [attr.aria-label]="l().show" class="flex flex-wrap gap-1.5">
          @for (status of choices(); track status) {
            <button
              type="button"
              [attr.aria-pressed]="shown() === status"
              (click)="filter.set(status)"
              class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-line px-2.5 text-caption text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-pressed:border-transparent aria-pressed:bg-inverse aria-pressed:text-bg"
            >
              {{ l()[status] }}<span class="tabular-nums">{{ status === "all" ? tests().length : count(status) }}</span>
            </button>
          }
        </div>
      }
    </header>
    @for (suite of visible(); track suite.name) {
      <div class="border-t border-line py-2">
        <p class="px-4 py-1 font-mono text-caption wrap-anywhere text-fg-muted">{{ suite.name }}</p>
        <ul role="list">
          @for (test of suite.tests; track test.id) {
            <li>
              @if (test.error) {
                <button
                  type="button"
                  [attr.aria-expanded]="toggled()[test.id] ?? test.id === firstFailed()"
                  (click)="toggle(test.id)"
                  [class]="
                    cn(
                      'flex w-full items-center gap-3 px-4 py-1.5 text-left',
                      'cursor-pointer transition-colors hover:bg-surface focus-visible:-outline-offset-2'
                    )
                  "
                >
                  <span liteStatusMark [status]="MARKS[test.status]" [label]="l()[test.status]"></span>
                  <span class="min-w-0 flex-1 text-small text-fg">{{ test.name }}</span>
                  @if (test.time !== undefined) {
                    <span class="shrink-0 text-caption text-fg-muted tabular-nums">{{ formatTime(test.time) }}</span>
                  }
                  <svg
                    [liteIcon]="chevronRightStrokeIcon"
                    [class]="
                      cn(
                        'size-3.5 shrink-0 text-fg-muted transition-transform duration-(--duration-slow)',
                        (toggled()[test.id] ?? test.id === firstFailed()) && 'rotate-90'
                      )
                    "
                  ></svg>
                </button>
                @if (toggled()[test.id] ?? test.id === firstFailed()) {
                  <pre
                    class="mt-1 mr-4 mb-2 ml-12 animate-fade-in rounded-md bg-danger-subtle px-3 py-2 font-mono text-caption wrap-anywhere whitespace-pre-wrap text-fg"
                  ><ng-container *liteRender="test.error; let text">{{ text }}</ng-container></pre>
                }
              } @else {
                <div [class]="'flex w-full items-center gap-3 px-4 py-1.5 text-left'">
                  <span liteStatusMark [status]="MARKS[test.status]" [label]="l()[test.status]"></span>
                  <span class="min-w-0 flex-1 text-small text-fg">{{ test.name }}</span>
                  @if (test.time !== undefined) {
                    <span class="shrink-0 text-caption text-fg-muted tabular-nums">{{ formatTime(test.time) }}</span>
                  }
                </div>
              }
            </li>
          }
        </ul>
      </div>
    }
  `,
})
export class TestResults {
  readonly suites = input.required<TestSuite[]>();
  /** Shows the button after a failed run. */
  readonly onRerun = input<(() => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly tests = computed(() => this.suites().flatMap((suite) => suite.tests));
  protected count(status: TestStatus) {
    return this.tests().filter((test) => test.status === status).length;
  }
  protected readonly filter = signal<TestStatus | "all">("all");
  protected readonly toggled = signal<Record<string, boolean>>({});
  protected toggle(id: string) {
    this.toggled.set({ ...this.toggled(), [id]: !(this.toggled()[id] ?? id === this.firstFailed()) });
  }
  protected readonly firstFailed = computed(() => this.tests().find((test) => test.status === "failed")?.id);
  protected readonly failed = computed(() => this.count("failed"));
  protected readonly running = computed(() => this.count("running"));
  protected readonly present = computed(() => ORDER.filter((status) => this.count(status) > 0));
  // A filter without tests, after a new run, falls back to all.
  protected readonly shown = computed(() => {
    const filter = this.filter();
    return filter === "all" || this.present().includes(filter) ? filter : "all";
  });
  protected readonly choices = computed(() => ["all" as const, ...this.present()]);
  protected readonly time = computed(() => this.tests().reduce((sum, test) => sum + (test.time ?? 0), 0));
  /** Only the suites that have something to show with this filter. */
  protected readonly visible = computed(() =>
    this.suites()
      .map((suite) => ({ ...suite, tests: suite.tests.filter((test) => this.shown() === "all" || test.status === this.shown()) }))
      .filter((suite) => suite.tests.length > 0),
  );
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", this.userClass()));
  protected readonly formatTime = formatTime;
  protected readonly arrowClockwiseStrokeIcon = arrowClockwiseStrokeIcon;
  protected readonly ORDER = ORDER;
  protected readonly cn = cn;
  protected readonly BAR = BAR;
  protected readonly MARKS = MARKS;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
}
