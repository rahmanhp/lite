<script lang="ts">
  import type { Snippet } from "svelte";

  let { label, children }: { label: string; children: Snippet } = $props();
</script>

<span
  role="img"
  aria-label={label}
  class="flex size-11 items-center justify-center rounded-full border border-line bg-bg text-fg shadow-sm [&_svg]:size-5"
>
  {@render children?.()}
</span>
