<script lang="ts">
  import Self from "./SearchPageMarked.svelte";

  /** The text with the found words marked. */
  let { text, query }: { text: string; query: string } = $props();

  const at = $derived(text.toLowerCase().indexOf(query.toLowerCase()));
</script>

<!-- No spaces between the parts: they would show in the text. -->
{#if !query || at < 0}{text}{:else}{text.slice(0, at)}<mark class="rounded-xs bg-primary-subtle text-link">
    {text.slice(at, at + query.length)}
  </mark><Self text={text.slice(at + query.length)} {query} />{/if}
