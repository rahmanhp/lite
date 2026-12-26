<script lang="ts">
  import type { Snippet } from "svelte";

  /** A labeled row of examples (a variant, a size or a state). */
  let { label, children }: { label: string; children: Snippet } = $props();
</script>

<div class="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
  <p class="w-28 shrink-0 text-caption text-fg-muted">{label}</p>
  <div class="flex flex-wrap items-center gap-3">
    {@render children?.()}
  </div>
</div>
