import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";

<FilterChips aria-label="Filter tasks" onClear={clear}>
  <FilterChip pressed={mine} onPressedChange={setMine}>
    My tasks
  </FilterChip>
  <FilterChipMenu label="Status" options={statuses} value={status} onValueChange={setStatus} />
</FilterChips>
