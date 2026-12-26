<script lang="ts">
  import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
  import { fill } from "@/components/ui/input-utils";
  import { inputsDemo as c } from "@/content/inputs-demo";

  let mine = $state(true);
  let late = $state(false);
  let status = $state.raw<string[]>([]);
  const tasks = $derived(
    c.filters.tasks.filter((task) => (!mine || task.mine) && (!late || task.late) && (status.length === 0 || status.includes(task.status))),
  );
  const clear = () => {
    mine = false;
    late = false;
    status = [];
  };
</script>

<div class="flex w-full max-w-120 flex-col gap-3 text-left">
  <FilterChips aria-label={c.filters.label} onClear={mine || late || status.length > 0 ? clear : undefined}>
    <FilterChip bind:pressed={mine}>
      {c.filters.mine}
    </FilterChip>
    <FilterChip bind:pressed={late} count={c.filters.tasks.filter((task) => task.late).length}>
      {c.filters.late}
    </FilterChip>
    <FilterChipMenu bind:value={status} label={c.filters.status} options={c.filters.statuses} />
  </FilterChips>
  <p role="status" class="text-caption text-fg-muted">{fill(c.filters.results, { count: tasks.length })}</p>
  <ul role="list" class="flex min-h-40 flex-col divide-y divide-line rounded-lg border border-line bg-bg px-3">
    {#each tasks as task (task.title)}
      <li class="flex h-10 animate-fade-in items-center text-small text-fg">
        {task.title}
      </li>
    {/each}
  </ul>
</div>
