<script lang="ts">
  /** The column behind the active band of a bar-like chart. */
  let { index, count }: { index: number | null; count: number } = $props();
</script>

{#if !(index === null)}
  <div class="absolute inset-y-0 rounded-sm bg-muted" style:left={`${(index / count) * 100}%`} style:width={`${100 / count}%`}></div>
{/if}
