import { ArchiveStrokeIcon, CheckCircleStrokeIcon, TrashStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { ActionBar } from "@/components/ui/action-bar";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Checkbox, CheckMark } from "@/components/ui/checkbox";
import { IconButton } from "@/components/ui/icon-button";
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
          {last && (
            <>
              <Text variant="small" color="fgMuted">
                {last.text}
              </Text>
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
            </>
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
          <Box borderBottom px={4} py={2}>
            <Checkbox
              checked={all ? true : selected.length > 0 ? "indeterminate" : false}
              onCheckedChange={() => setSelected(all ? [] : tasks.map((task) => task.id))}
            >
              {content.all}
            </Checkbox>
          </Box>
          <Box divide>
            {tasks.map((task) => (
              <Pressable
                key={task.id}
                row
                align="center"
                gap={3}
                px={4}
                py={3}
                role="checkbox"
                aria-label={content.select(task.name)}
                aria-checked={selected.includes(task.id)}
                onPress={() => setSelected(selected.includes(task.id) ? selected.filter((id) => id !== task.id) : [...selected, task.id])}
              >
                <CheckMark checked={selected.includes(task.id)} />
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
            ))}
          </Box>
        </Box>
      )}
      <ActionBar count={selected.length} onClear={() => setSelected([])} position="absolute">
        <IconButton size="sm" aria-label={content.done} onPress={() => run("done")}>
          <CheckCircleStrokeIcon />
        </IconButton>
        <IconButton size="sm" aria-label={content.archive} onPress={() => run("archive")}>
          <ArchiveStrokeIcon />
        </IconButton>
        <IconButton color="danger" size="sm" aria-label={content.remove} onPress={() => run("remove")}>
          <TrashStrokeIcon />
        </IconButton>
      </ActionBar>
    </Box>
  );
}
