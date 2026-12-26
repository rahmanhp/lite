<script lang="ts">
  import { createSortable } from "@dnd-kit/svelte/sortable";
  import type { Snippet } from "svelte";
  import { cn } from "@/lib/cn";
  import { DragHandle } from "../data-utils";
  import type { SortableItem } from "./sortable-list";

  let { item, index, name, children }: { item: SortableItem; index: number; name: string; children: Snippet } = $props();

  const row = createSortable({
    get id() {
      return item.id;
    },
    get index() {
      return index;
    },
    get disabled() {
      return Boolean(item.disabled);
    },
  });
</script>

<li
  {@attach row.attach}
  class={cn(
    "flex min-h-12 items-center gap-2 rounded-md border border-line bg-bg py-1.5 pr-1.5 pl-2",
    row.isDragSource && "relative z-10 border-line-strong shadow-lg",
    item.disabled && "bg-surface",
  )}
>
  <DragHandle
    {@attach row.attachHandle}
    aria-label={name}
    aria-disabled={item.disabled || undefined}
    class={cn(item.disabled && "pointer-events-none opacity-50")}
  />
  {@render children?.()}
</li>
