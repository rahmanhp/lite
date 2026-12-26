import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type TestStatus = "passed" | "failed" | "skipped" | "running";

export const LABELS = {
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
  error?: RenderNode;
};

export type TestSuite = { name: string; tests: TestCase[] };

export type TestResultsProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  suites: TestSuite[];
  /** Shows the button after a failed run. */
  onRerun?: () => void;
  labels?: Partial<typeof LABELS>;
};

export const ORDER = ["passed", "failed", "skipped", "running"] as const;

export const BAR = { passed: "bg-success", failed: "bg-danger", skipped: "bg-fg-subtle", running: "bg-line-strong" };

export const MARKS = { passed: "done", failed: "error", skipped: "skipped", running: "running" } as const;

export const formatTime = (ms: number) => (ms < 1000 ? `${Math.round(ms)}ms` : `${Number((ms / 1000).toFixed(1))}s`);
