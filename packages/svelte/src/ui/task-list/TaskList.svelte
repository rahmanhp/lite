<script lang="ts">
  import { ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { Collapsible as CollapsiblePrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import { StatusMark } from "../status-mark";
  import { LABELS, type TaskListProps } from "./task-list";

  /**
   * The work of an agent as a checklist that updates while it runs. The header holds the count and a thin bar, and
   * closes the list to one line with the task that runs now. A finished task gets a drawn check and a line through it.
   */
  let { title, tasks, defaultOpen = true, open = $bindable(), labels, class: className, ...rest }: TaskListProps = $props();
  // Not the fallback of `$bindable`: that one throws when an empty value is bound.
  untrack(() => {
    if (open === undefined && defaultOpen !== undefined) open = defaultOpen;
  });

  const l = $derived({ ...LABELS, ...labels });
  const done = $derived(tasks.filter((task) => task.status === "done" || task.status === "skipped").length);
  const now = $derived(tasks.find((task) => task.status === "running") ?? tasks.find((task) => task.status === "waiting"));
  const failed = $derived(tasks.some((task) => task.status === "error"));
</script>

<CollapsiblePrimitive.Root
  data-slot="task-list"
  bind:open
  class={cn("group/tasks w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
  {...rest as object}
>
  <CollapsiblePrimitive.Trigger
    class="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2"
  >
    <span class="shrink-0 text-small font-medium text-fg">{title ?? l.title}</span>
    <span class="min-w-0 flex-1 truncate text-caption text-fg-muted">
      <span class="animate-fade-in group-data-[state=open]/tasks:hidden">{now?.title}</span>
    </span>
    <span aria-hidden="true" class="shrink-0 text-caption text-fg-muted tabular-nums">{l.count(done, tasks.length)}</span>
    <span class="sr-only">{l.progress(done, tasks.length)}</span>
    <ChevronDownStrokeIcon
      aria-hidden="true"
      class="size-4 shrink-0 text-fg-muted transition-transform duration-(--duration-slow) group-data-[state=open]/tasks:rotate-180"
    />
  </CollapsiblePrimitive.Trigger>
  <span aria-hidden="true" class="block h-0.5 bg-line">
    <span
      class={cn(
        "block h-full transition-[width,background-color] duration-(--duration-slower)",
        failed ? "bg-danger" : done === tasks.length ? "bg-success" : "bg-primary",
      )}
      style:width={`${tasks.length ? (done / tasks.length) * 100 : 0}%`}
    ></span>
  </span>
  <CollapsiblePrimitive.Content class="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in">
    <ul role="list" class="flex flex-col p-2">
      {#each tasks as { id, title: name, status = "pending", details } (id)}
        <li
          data-status={status}
          class={cn("flex animate-message-in gap-3 rounded-md px-2 py-1.5 transition-colors", status === "running" && "bg-surface")}
        >
          <StatusMark {status} label={l.status[status]} />
          <span class="flex min-w-0 flex-1 flex-col gap-0.5">
            <span
              class={cn(
                "w-fit bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat text-small transition-[background-size,color] duration-(--duration-slower)",
                // The line is a background, so it can be drawn from left to right, also over two lines of text.
                "[background-position:0_55%]",
                status === "done" ? "bg-size-[100%_1px] text-fg-muted" : "bg-size-[0%_1px]",
                status === "running" ? "font-medium text-fg" : status !== "done" && "text-fg",
                status === "skipped" && "text-fg-muted",
              )}
            >
              {name}
            </span>
            {#if details}
              <span class={cn("text-caption", status === "error" ? "text-danger" : "text-fg-muted")}><Render node={details} /></span>
            {/if}
          </span>
        </li>
      {/each}
    </ul>
  </CollapsiblePrimitive.Content>
  <!-- One short line per change, instead of the whole list. -->
  <span role="status" class="sr-only">{l.progress(done, tasks.length)}</span>
</CollapsiblePrimitive.Root>
