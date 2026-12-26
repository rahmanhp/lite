<script lang="ts">
  import { ArchiveStrokeIcon, CheckCircleStrokeIcon, TrashStrokeIcon } from "@liteds/icons-svelte";
  import { ActionBar } from "@/components/ui/action-bar";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { Checkbox } from "@/components/ui/checkbox";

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

  let tasks = $state.raw(content.tasks);
  let selected = $state.raw<string[]>(["copy", "logos"]);
  let last = $state.raw<{ text: string; tasks: typeof content.tasks } | null>(null);
  const all = $derived(tasks.length > 0 && selected.length === tasks.length);
  const run = (action: Action) => {
    last = { text: content.told[action](selected.length), tasks };
    tasks =
      action === "done"
        ? tasks.map((task) => (selected.includes(task.id) ? { ...task, done: true } : task))
        : tasks.filter((task) => !selected.includes(task.id));
    selected = [];
  };
</script>

<div class="relative w-full max-w-180 pb-16 @container">
  <div class="flex min-h-9 flex-wrap items-center justify-between gap-3">
    <h2 class="text-h5 font-semibold">{content.title}</h2>
    <p role="status" class="flex items-center gap-2 text-small text-fg-muted">
      {last?.text}
      {#if last}
        <Button
          size="sm"
          variant="ghost"
          onclick={() => {
            if (!last) return;
            tasks = last.tasks;
            last = null;
          }}
        >
          {content.undo}
        </Button>
      {/if}
    </p>
  </div>
  {#if tasks.length === 0}
    <p class="mt-3 rounded-lg border border-line px-4 py-10 text-center text-small text-fg-muted">{content.empty}</p>
  {:else}
    <div class="mt-3 rounded-lg border border-line bg-bg">
      <label class="flex cursor-pointer items-center gap-3 border-b border-line px-4 py-3 text-small text-fg-muted">
        <Checkbox
          checked={all ? true : selected.length > 0 ? "indeterminate" : false}
          onCheckedChange={() => (selected = all ? [] : tasks.map((task) => task.id))}
        />
        {content.all}
      </label>
      <ul class="divide-y divide-line">
        {#each tasks as task (task.id)}
          <li>
            <label
              class="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-surface has-[[data-state=checked]]:bg-primary-subtle"
            >
              <Checkbox
                aria-label={content.select(task.name)}
                checked={selected.includes(task.id)}
                onCheckedChange={(on) => (selected = on ? [...selected, task.id] : selected.filter((id) => id !== task.id))}
              />
              <span class="min-w-0 flex-1">
                <span class="block truncate text-small font-medium">{task.name}</span>
                <span class="block text-caption text-fg-muted">{task.team}</span>
              </span>
              {#if task.done}
                <Badge variant="success">
                  {content.isDone}
                </Badge>
              {/if}
            </label>
          </li>
        {/each}
      </ul>
    </div>
  {/if}<ActionBar count={selected.length} onClear={() => (selected = [])} position="absolute">
    <Button size="sm" variant="ghost" aria-label={content.done} onclick={() => run("done")}>
      <CheckCircleStrokeIcon aria-hidden="true" />
      <span class="hidden @min-[34rem]:inline">{content.done}</span>
    </Button>
    <Button size="sm" variant="ghost" aria-label={content.archive} onclick={() => run("archive")}>
      <ArchiveStrokeIcon aria-hidden="true" />
      <span class="hidden @min-[34rem]:inline">{content.archive}</span>
    </Button>
    <Button size="sm" variant="ghost" aria-label={content.remove} class="text-danger" onclick={() => run("remove")}>
      <TrashStrokeIcon aria-hidden="true" />
      <span class="hidden @min-[34rem]:inline">{content.remove}</span>
    </Button>
  </ActionBar>
</div>
