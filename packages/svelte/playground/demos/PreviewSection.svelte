<script lang="ts">
  import type { Snippet } from "svelte";

  /** One component on the preview page: a heading with an anchor and its examples. */
  let { id, title, children }: { id: string; title: string; children: Snippet } = $props();
</script>

<section {id} aria-labelledby={`${id}-title`} class="flex scroll-mt-8 flex-col gap-6 border-t border-line pt-10">
  <h2 id={`${id}-title`} class="text-h4">{title}</h2>
  {@render children?.()}
</section>
