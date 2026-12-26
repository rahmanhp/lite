<script lang="ts">
  let { value }: { value: unknown } = $props();
</script>

{#if typeof value === "string"}
  <span class="text-success">{JSON.stringify(value)}</span>
{:else}
  {#if typeof value === "number"}
    <span class="text-link">{String(value)}</span>
  {:else}
    {#if typeof value === "boolean"}
      <span class="text-warning">{String(value)}</span>
    {:else}
      <span class="text-fg-muted">{value === undefined ? "undefined" : String(value)}</span>
    {/if}
  {/if}
{/if}
