<script lang="ts">
  import { createSortable } from "@dnd-kit/svelte/sortable";
  import type { Snippet } from "svelte";
  import { cn } from "@/lib/cn";
  import type { RenderNode } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { CARD } from "./kanban";

  let {
    id,
    index,
    column,
    onSelect,
    menu,
    children,
  }: { id: string; index: number; column: string; onSelect?: () => void; menu: RenderNode; children: Snippet } = $props();

  const card = createSortable({
    get id() {
      return id;
    },
    get index() {
      return index;
    },
    get group() {
      return column;
    },
  });
</script>

<li {@attach card.attach} class={cn("relative", card.isDragSource && "opacity-40")}>
  <div
    {@attach card.attachHandle}
    role="button"
    tabindex="0"
    onclick={onSelect}
    onkeydown={(event) => event.key === "Enter" && !card.isDragSource && onSelect?.()}
    class={cn(CARD, "cursor-grab transition-colors select-none hover:border-line-strong")}
  >
    {@render children?.()}
  </div>
  <Render node={menu} />
</li>
