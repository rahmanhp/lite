<script lang="ts">
  import { CollisionPriority } from "@dnd-kit/abstract";
  import { createDroppable } from "@dnd-kit/svelte";
  import type { Snippet } from "svelte";
  import { cn } from "@/lib/cn";

  let { id, label, children }: { id: string; label: string; children: Snippet } = $props();

  // The cards in the column come first; the column itself is for the space around them.
  const column = createDroppable({
    get id() {
      return id;
    },
    collisionPriority: CollisionPriority.Low,
  });
</script>

<section
  {@attach column.attach}
  aria-label={label}
  class={cn("flex w-68 shrink-0 flex-col gap-2 rounded-lg bg-surface p-2 transition-colors", column.isDropTarget && "bg-muted")}
>
  {@render children()}
</section>
