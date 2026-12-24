"use client";

import { ArrowClockwiseStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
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
  error?: ReactNode;
};

export type TestSuite = { name: string; tests: TestCase[] };

export type TestResultsProps = Omit<ComponentProps<"section">, "children"> & {
  suites: TestSuite[];
  /** Shows the button after a failed run. */
  onRerun?: () => void;
  labels?: Partial<typeof LABELS>;
};

const ORDER = ["passed", "failed", "skipped", "running"] as const;
const BAR = { passed: "bg-success", failed: "bg-danger", skipped: "bg-fg-subtle", running: "bg-line-strong" };
const MARKS = { passed: "done", failed: "error", skipped: "skipped", running: "running" } as const;
const formatTime = (ms: number) => (ms < 1000 ? `${Math.round(ms)}ms` : `${Number((ms / 1000).toFixed(1))}s`);

/**
 * How a test run went: one sentence, a bar with the share of each result, and the tests by file. Failed tests open to
 * their error. The filters only show up for results that exist.
 */
export function TestResults({ suites, onRerun, labels, className, ...props }: TestResultsProps) {
  const l = { ...LABELS, ...labels };
  const tests = suites.flatMap((suite) => suite.tests);
  const count = (status: TestStatus) => tests.filter((test) => test.status === status).length;
  const [filter, setFilter] = useState<TestStatus | "all">("all");
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const firstFailed = tests.find((test) => test.status === "failed")?.id;
  const failed = count("failed");
  const running = count("running");
  const present = ORDER.filter((status) => count(status) > 0);
  // A filter without tests, after a new run, falls back to all.
  const shown = filter === "all" || present.includes(filter) ? filter : "all";
  const time = tests.reduce((sum, test) => sum + (test.time ?? 0), 0);

  return (
    <section
      data-slot="test-results"
      aria-label={l.title}
      className={cn("w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
      {...props}
    >
      <header className="flex flex-col gap-3 p-4">
        <div className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-2">
          <StatusMark status={running ? "running" : failed ? "error" : "done"} />
          <p role="status" className="text-small font-medium text-fg">
            {l.summary(failed, running, tests.length)}
          </p>
          {time > 0 && <span className="text-caption text-fg-muted tabular-nums">{formatTime(time)}</span>}
          {onRerun && failed > 0 && running === 0 && (
            <Button size="sm" variant="secondary" onClick={onRerun} className="ml-auto">
              <ArrowClockwiseStrokeIcon aria-hidden="true" />
              {l.rerun}
            </Button>
          )}
        </div>
        <div aria-hidden="true" className="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
          {ORDER.map((status) => (
            <span
              key={status}
              className={cn("h-full transition-[flex-grow] duration-(--duration-slower)", BAR[status], count(status) === 0 && "-mr-0.5")}
              style={{ flexGrow: count(status), flexBasis: 0 }}
            />
          ))}
        </div>
        {present.length > 1 && (
          <div role="group" aria-label={l.show} className="flex flex-wrap gap-1.5">
            {(["all", ...present] as const).map((status) => (
              <button
                key={status}
                type="button"
                aria-pressed={shown === status}
                onClick={() => setFilter(status)}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-line px-2.5 text-caption text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-pressed:border-transparent aria-pressed:bg-inverse aria-pressed:text-bg"
              >
                {l[status]}
                <span className="tabular-nums">{status === "all" ? tests.length : count(status)}</span>
              </button>
            ))}
          </div>
        )}
      </header>
      {suites.map((suite) => {
        const list = suite.tests.filter((test) => shown === "all" || test.status === shown);
        if (list.length === 0) return null;
        return (
          <div key={suite.name} className="border-t border-line py-2">
            <p className="px-4 py-1 font-mono text-caption wrap-anywhere text-fg-muted">{suite.name}</p>
            <ul role="list">
              {list.map((test) => {
                const open = toggled[test.id] ?? test.id === firstFailed;
                const row = (
                  <>
                    <StatusMark status={MARKS[test.status]} label={l[test.status]} />
                    <span className="min-w-0 flex-1 text-small text-fg">{test.name}</span>
                    {test.time !== undefined && (
                      <span className="shrink-0 text-caption text-fg-muted tabular-nums">{formatTime(test.time)}</span>
                    )}
                  </>
                );
                const line = "flex w-full items-center gap-3 px-4 py-1.5 text-left";
                return (
                  <li key={test.id}>
                    {test.error ? (
                      <>
                        <button
                          type="button"
                          aria-expanded={open}
                          onClick={() => setToggled({ ...toggled, [test.id]: !open })}
                          className={cn(line, "cursor-pointer transition-colors hover:bg-surface focus-visible:-outline-offset-2")}
                        >
                          {row}
                          <ChevronRightStrokeIcon
                            aria-hidden="true"
                            className={cn("size-3.5 shrink-0 text-fg-muted transition-transform duration-(--duration-slow)", open && "rotate-90")}
                          />
                        </button>
                        {open && (
                          <pre className="mt-1 mr-4 mb-2 ml-12 animate-fade-in rounded-md bg-danger-subtle px-3 py-2 font-mono text-caption wrap-anywhere whitespace-pre-wrap text-fg">
                            {test.error}
                          </pre>
                        )}
                      </>
                    ) : (
                      <div className={line}>{row}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
