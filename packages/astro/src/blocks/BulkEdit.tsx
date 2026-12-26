/** @jsxImportSource preact */
import { archiveStrokeIcon, checkCircleStrokeIcon, trashStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { ActionBar } from "@/components/ui/action-bar/preact";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { Checkbox } from "@/components/ui/checkbox/preact";
import { createIcon } from "@/lib/icon";

const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);
const ArchiveStrokeIcon = createIcon(archiveStrokeIcon);
const TrashStrokeIcon = createIcon(trashStrokeIcon);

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
    setTasks(action === "done" ? tasks.map((task) => (selected.includes(task.id) ? { ...task, done: true } : task)) : tasks.filter((task) => !selected.includes(task.id)));
    setSelected([]);
  };
  return (
    <div className="relative w-full max-w-180 pb-16 @container">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <h2 className="text-h5 font-semibold">{content.title}</h2>
        <p role="status" className="flex items-center gap-2 text-small text-fg-muted">
          {last?.text}
          {last && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setTasks(last.tasks);
                setLast(null);
              }}
            >
              {content.undo}
            </Button>
          )}
        </p>
      </div>
      {tasks.length === 0 ? (
        <p className="mt-3 rounded-lg border border-line px-4 py-10 text-center text-small text-fg-muted">{content.empty}</p>
      ) : (
        <div className="mt-3 rounded-lg border border-line bg-bg">
          <label className="flex cursor-pointer items-center gap-3 border-b border-line px-4 py-3 text-small text-fg-muted">
            <Checkbox checked={all ? true : selected.length > 0 ? "indeterminate" : false} onCheckedChange={() => setSelected(all ? [] : tasks.map((task) => task.id))} />
            {content.all}
          </label>
          <ul className="divide-y divide-line">
            {tasks.map((task) => (
              <li key={task.id}>
                <label className="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-surface has-[[data-state=checked]]:bg-primary-subtle">
                  <Checkbox
                    aria-label={content.select(task.name)}
                    checked={selected.includes(task.id)}
                    onCheckedChange={(on) => setSelected(on ? [...selected, task.id] : selected.filter((id) => id !== task.id))}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-small font-medium">{task.name}</span>
                    <span className="block text-caption text-fg-muted">{task.team}</span>
                  </span>
                  {task.done && <Badge variant="success">{content.isDone}</Badge>}
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ActionBar count={selected.length} onClear={() => setSelected([])} position="absolute">
        <Button size="sm" variant="ghost" aria-label={content.done} onClick={() => run("done")}>
          <CheckCircleStrokeIcon aria-hidden="true" />
          <span className="hidden @min-[34rem]:inline">{content.done}</span>
        </Button>
        <Button size="sm" variant="ghost" aria-label={content.archive} onClick={() => run("archive")}>
          <ArchiveStrokeIcon aria-hidden="true" />
          <span className="hidden @min-[34rem]:inline">{content.archive}</span>
        </Button>
        <Button size="sm" variant="ghost" aria-label={content.remove} className="text-danger" onClick={() => run("remove")}>
          <TrashStrokeIcon aria-hidden="true" />
          <span className="hidden @min-[34rem]:inline">{content.remove}</span>
        </Button>
      </ActionBar>
    </div>
  );
}
