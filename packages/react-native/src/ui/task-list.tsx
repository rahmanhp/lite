import type { ReactNode } from "react";
import { useAnnounce } from "@/lib/announce";
import { Collapse } from "@/lib/collapse";
import { content } from "@/lib/content";
import { useControlled } from "@/lib/controlled";
import type { OpenProps } from "@/lib/overlay";
import { colorOf, useColors } from "@/lib/theme";
import { TurningChevron } from "./accordion";
import { Box, type BoxProps } from "./box";
import { Pressable } from "./pressable";
import { Bar } from "./progress";
import { StatusMark, WORK_STATUS_LABELS, type WorkStatus } from "./status-mark";
import { Text } from "./text";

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
  details?: ReactNode;
};
export type TaskListProps = Omit<BoxProps, "children"> & OpenProps & { title?: string; tasks: TaskItem[]; labels?: Partial<typeof LABELS> };

/** What is done, what runs now and what comes next. Closed, it shows the task that runs. */
export function TaskList({ title, tasks, open, defaultOpen = true, onOpenChange, labels, ...props }: TaskListProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [isOpen, setOpen] = useControlled(open, defaultOpen, onOpenChange);
  const done = tasks.filter((task) => task.status === "done" || task.status === "skipped").length;
  const now = tasks.find((task) => task.status === "running") ?? tasks.find((task) => task.status === "waiting");
  const failed = tasks.some((task) => task.status === "error");
  const progress = l.progress(done, tasks.length);
  useAnnounce(progress);
  return (
    <Box radius="card" border bg="bg" {...props} style={[{ overflow: "hidden" }, props.style]}>
      <Pressable row align="center" gap={3} px={4} pressedBg="surface" hitSlop={0} aria-expanded={isOpen} aria-label={[title ?? l.title, progress].join(", ")} onPress={() => setOpen(!isOpen)} style={{ minHeight: 48 }}>
        <Text variant="small" weight="medium">
          {title ?? l.title}
        </Text>
        <Box flex>
          {!isOpen && (
            <Text variant="caption" color="fgMuted" truncate>
              {now?.title}
            </Text>
          )}
        </Box>
        <Text variant="caption" color="fgMuted" tabular>
          {l.count(done, tasks.length)}
        </Text>
        <TurningChevron open={isOpen} />
      </Pressable>
      <Bar value={tasks.length ? (done / tasks.length) * 100 : 0} height={2} track="line" color={failed ? "danger" : done === tasks.length ? "success" : "primary"} />
      <Collapse open={isOpen}>
        <Box p={2} role="list">
          {tasks.map(({ id, title: name, status = "pending", details }) => (
            <Box key={id} row gap={3} px={2} py={1.5} radius="md" bg={status === "running" ? "surface" : undefined}>
              <StatusMark status={status} label={l.status[status]} />
              <Box flex gap={0.5}>
                <Text
                  variant="small"
                  weight={status === "running" ? "medium" : "regular"}
                  color={status === "done" || status === "skipped" ? "fgMuted" : "fg"}
                  style={status === "done" && { textDecorationLine: "line-through" }}
                >
                  {name}
                </Text>
                {content(details, { variant: "caption" }, colorOf(colors, status === "error" ? "danger" : "fgMuted"))}
              </Box>
            </Box>
          ))}
        </Box>
      </Collapse>
    </Box>
  );
}
