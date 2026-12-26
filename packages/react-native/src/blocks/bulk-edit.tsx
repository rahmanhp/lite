import { ArchiveStrokeIcon, CheckCircleStrokeIcon, TrashStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { ActionBar } from "@/components/ui/action-bar";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Tasks",
  all: "Select all",
  select: (name: string) => `Select ${name}`,
  done: "Mark as done",
  archive: "Archive",
  remove: "Delete",
  undo: "Undo",
  empty: "Nothing left here.",
  isDone: "Done",
  told: {
    done: (count: number) => `${count} marked as done`,
    archive: (count: number) => `${count} archived`,
    remove: (count: number) => `${count} deleted`,
  },
  tasks: [
    { id: "copy", name: "Rewrite the pricing page", team: "Marketing", done: false },
    { id: "logos", name: "Collect customer logos", team: "Marketing", done: false },
    { id: "invoice", name: "Send December invoices", team: "Finance", done: false },
    { id: "backup", name: "Test the backup", team: "Engineering", done: true },
    { id: "guide", name: "Update the welcome guide", team: "Support", done: false },
  ],
};
type Action = keyof typeof content.told;

/** A list to clean up in one go: select rows, act on all of them from the bar, and undo when it was a mistake. */
export function BulkEdit() {
  const [tasks, setTasks] = useState(content.tasks);
  const [selected, setSelected] = useState<string[]>(["copy", "logos"]);
  const [last, setLast] = useState<{ text: string; tasks: typeof content.tasks } | null>(null);
  const all = tasks.length > 0 && selected.length === tasks.length;

  const run = (action: Action) => {
    setLast({ text: content.told[action](selected.length), tasks });
    setTasks(
      action === "done"
        ? tasks.map((task) => (selected.includes(task.id) ? { ...task, done: true } : task))
        : tasks.filter((task) => !selected.includes(task.id)),
    );
    setSelected([]);
  };
  return (
    <Box w="100%" maxW={720} pb={16}>
      <Box row minH={36} wrap align="center" justify="between" gap={3}>
        <Text variant="h5">{content.title}</Text>
        <Box row align="center" gap={2} shrink aria-live="polite">
          <Text variant="small" color="fgMuted">
            {last?.text}
          </Text>
          {last && (
            <Button
              size="sm"
              variant="ghost"
              onPress={() => {
                setTasks(last.tasks);
                setLast(null);
              }}
            >
              {content.undo}
            </Button>
          )}
        </Box>
      </Box>
      {tasks.length === 0 ? (
        <Box mt={3} radius="card" border px={4} py={10}>
          <Text align="center" variant="small" color="fgMuted">
            {content.empty}
          </Text>
        </Box>
      ) : (
        <Box mt={3} radius="card" border bg="bg">
          <Pressable row align="center" gap={3} borderBottom px={4} py={3}>
            <Checkbox
              checked={all ? true : selected.length > 0 ? "indeterminate" : false}
              onCheckedChange={() => setSelected(all ? [] : tasks.map((task) => task.id))}
            />
            <Text variant="small" color="fgMuted">
              {content.all}
            </Text>
          </Pressable>
          <Box divide>
            {tasks.map((task) => (
              <Box key={task.id}>
                <Pressable row align="center" gap={3} px={4} py={3}>
                  <Checkbox
                    aria-label={content.select(task.name)}
                    checked={selected.includes(task.id)}
                    onCheckedChange={(on) => setSelected(on ? [...selected, task.id] : selected.filter((id) => id !== task.id))}
                  />
                  <Box flex>
                    <Text truncate variant="small" weight="medium">
                      {task.name}
                    </Text>
                    <Text variant="caption" color="fgMuted">
                      {task.team}
                    </Text>
                  </Box>
                  {task.done && (
                    <Badge variant="success" self="center">
                      {content.isDone}
                    </Badge>
                  )}
                </Pressable>
              </Box>
            ))}
          </Box>
        </Box>
      )}
      <ActionBar count={selected.length} onClear={() => setSelected([])} position="absolute">
        <Button size="sm" variant="ghost" aria-label={content.done} onPress={() => run("done")}>
          <CheckCircleStrokeIcon />
        </Button>
        <Button size="sm" variant="ghost" aria-label={content.archive} onPress={() => run("archive")}>
          <ArchiveStrokeIcon />
        </Button>
        <Button color="danger" size="sm" variant="ghost" aria-label={content.remove} onPress={() => run("remove")}>
          <TrashStrokeIcon />
        </Button>
      </ActionBar>
    </Box>
  );
}
