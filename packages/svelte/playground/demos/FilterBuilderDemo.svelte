<script lang="ts">
  import { untrack } from "svelte";
  import { FilterBuilder, type FilterGroup } from "@/components/ui/filter-builder";
  import { navigationDemo as c } from "@/content/navigation-demo";

  let { simple = false }: { simple?: boolean } = $props();

  const start: FilterGroup = $derived(simple ? { id: "root", match: "all", rules: [] } : c.filters.value);
  let value = $state.raw(untrack(() => start));
</script>

<FilterBuilder class="max-w-170" fields={c.filters.fields} {value} onValueChange={(next) => (value = next)} maxDepth={simple ? 1 : 2} />
