import { ArrowClockwiseStrokeIcon } from "@liteds/icons-react-native";
import { useState, type ReactNode } from "react";
import { useAnnounce } from "@/lib/announce";
import { Collapse } from "@/lib/collapse";
import { formatDuration } from "@/lib/format";
import { useColors } from "@/lib/theme";
import { TurningChevron } from "./accordion";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Pressable } from "./pressable";
import { StatusMark } from "./status-mark";
import { Text } from "./text";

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
    running > 0 ? `Running, ${total - running} of ${total} done` : failed > 0 ? `${failed} of ${total} tests failed` : total === 1 ? "1 test passed" : `All ${total} tests passed`,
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
export type TestResultsProps = Omit<BoxProps, "children"> & {
  suites: TestSuite[];
  /** Shows the button after a failed run. */
  onRerun?: () => void;
  labels?: Partial<typeof LABELS>;
};

const ORDER = ["passed", "failed", "skipped", "running"] as const;
const BAR = { passed: "success", failed: "danger", skipped: "fgSubtle", running: "lineStrong" } as const;
const MARKS = { passed: "done", failed: "error", skipped: "skipped", running: "running" } as const;

/** A test run: the headline first, then every test, with what went wrong. */
export function TestResults({ suites, onRerun, labels, style, ...props }: TestResultsProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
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
  const summary = l.summary(failed, running, tests.length);
  useAnnounce(summary);
  return (
    <Box radius="card" border bg="bg" aria-label={l.title} style={[{ overflow: "hidden" }, style]} {...props}>
      <Box gap={3} p={4}>
        <Box row wrap align="center" gapX={3} gapY={2}>
          <StatusMark status={running ? "running" : failed ? "error" : "done"} />
          <Text variant="small" weight="medium">
            {summary}
          </Text>
          {time > 0 && (
            <Text variant="caption" color="fgMuted" tabular>
              {formatDuration(time)}
            </Text>
          )}
          {onRerun && failed > 0 && running === 0 && (
            <Button size="sm" variant="secondary" onPress={onRerun}>
              <ArrowClockwiseStrokeIcon />
              {l.rerun}
            </Button>
          )}
        </Box>
        <Box row h={6} gap={0.5} radius="full" aria-hidden style={{ overflow: "hidden" }}>
          {present.map((status) => (
            <Box key={status} flex={count(status)} bg={BAR[status]} />
          ))}
        </Box>
        {present.length > 1 && (
          <Box row wrap gap={1.5} role="group" aria-label={l.show}>
            {(["all", ...present] as const).map((status) => {
              const on = shown === status;
              return (
                <Pressable key={status} row align="center" gap={1.5} h={32} px={3} radius="full" border={on ? "inverse" : true} bg={on ? "inverse" : undefined} aria-selected={on} onPress={() => setFilter(status)}>
                  <Text variant="caption" color={on ? "bg" : "fgMuted"} tabular>
                    {l[status]} {status === "all" ? tests.length : count(status)}
                  </Text>
                </Pressable>
              );
            })}
          </Box>
        )}
      </Box>
      {suites.map((suite) => {
        const list = suite.tests.filter((test) => shown === "all" || test.status === shown);
        if (list.length === 0) return null;
        return (
          <Box key={suite.name} py={2} style={{ borderTopWidth: 1, borderColor: colors.line }}>
            <Text variant="caption" mono color="fgMuted" style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
              {suite.name}
            </Text>
            {list.map((test) => {
              const open = toggled[test.id] ?? test.id === firstFailed;
              return (
                <Box key={test.id}>
                  <Pressable
                    row
                    align="center"
                    gap={3}
                    px={4}
                    py={1.5}
                    pressedBg="surface"
                    hitSlop={0}
                    inert={!test.error}
                    aria-expanded={test.error ? open : undefined}
                    aria-label={[test.name, l[test.status]].join(", ")}
                    onPress={() => setToggled({ ...toggled, [test.id]: !open })}
                    style={{ minHeight: test.error ? 44 : 36 }}
                  >
                    <StatusMark status={MARKS[test.status]} />
                    <Box flex>
                      <Text variant="small">{test.name}</Text>
                    </Box>
                    {test.time !== undefined && (
                      <Text variant="caption" color="fgMuted" tabular>
                        {formatDuration(test.time)}
                      </Text>
                    )}
                    {test.error && <TurningChevron open={open} size={14} />}
                  </Pressable>
                  {test.error && (
                    <Collapse open={open}>
                      <Box mt={1} mb={2} mr={4} ml={12} px={3} py={2} radius="md" bg="dangerSubtle">
                        <Text variant="caption" mono selectable>
                          {test.error}
                        </Text>
                      </Box>
                    </Collapse>
                  )}
                </Box>
              );
            })}
          </Box>
        );
      })}
    </Box>
  );
}
