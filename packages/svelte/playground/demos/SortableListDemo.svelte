<script lang="ts">
  import { SortableList } from "@/components/ui/sortable-list";
  import { dataDemo as c } from "@/content/data-demo";

  let { plain = false }: { plain?: boolean } = $props();
</script>

{#if plain}
  <SortableList aria-label={c.sortable.plainLabel} defaultItems={[...c.sortable.plain]} moveButtons={false} class="max-w-80" />
{:else}
  <SortableList aria-label={c.sortable.label} defaultItems={[...c.sortable.items]} class="max-w-104" />
{/if}
