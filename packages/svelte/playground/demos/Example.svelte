<script lang="ts">
  import type { Snippet } from "svelte";

  /** A labeled example over the whole width: these components are too big for a row with a label beside it. */
  let { label, children }: { label: string; children: Snippet } = $props();
</script>

<div class="flex flex-col gap-3">
  <p class="text-caption text-fg-muted">{label}</p>
  <div class="flex w-full max-w-200 flex-col items-start">
    {@render children?.()}
  </div>
</div>
