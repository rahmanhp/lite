<script lang="ts">
  import { FilterBuilder, type FilterGroup } from "@/components/ui/filter-builder";

  let filters = $state.raw<FilterGroup>({ id: "root", match: "all", rules: [] });
</script>

<FilterBuilder
  fields={[
    { id: "name", label: "Name", type: "text" },
    { id: "status", label: "Status", type: "select", options: [{ value: "open", label: "Open" }] },
  ]}
  value={filters}
  onValueChange={(next) => (filters = next)}
/>
