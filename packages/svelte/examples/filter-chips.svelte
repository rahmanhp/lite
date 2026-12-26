<script lang="ts">
  import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
</script>

<FilterChips aria-label="Filter tasks" onClear={clear}>
  <FilterChip bind:pressed={mine}>My tasks</FilterChip>
  <FilterChipMenu bind:value={status} label="Status" options={statuses} />
</FilterChips>
