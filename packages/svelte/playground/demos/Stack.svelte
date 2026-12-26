<script lang="ts">
  import type { Snippet } from "svelte";

  let { class: className = "max-w-120", children }: { children: Snippet; class?: string } = $props();
</script>

<div class={`flex w-full flex-col items-center gap-4 ${className}`}>
  {@render children?.()}
</div>
