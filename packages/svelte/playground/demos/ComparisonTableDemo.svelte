<script lang="ts">
  import { Button } from "@/components/ui/button";
  import { ComparisonTable } from "@/components/ui/comparison-table";
  import { dataDemo as c } from "@/content/data-demo";
</script>

{#snippet action(column: any)}
  <Button size="sm" variant={column.id === "team" ? "primary" : "secondary"} aria-label={`${c.plans.choose} ${column.name}`} class="w-full">
    {c.plans.choose}
  </Button>
{/snippet}

<ComparisonTable
  caption={c.plans.caption}
  columns={c.plans.columns.map((column) => ({
    ...column,
    badge: column.id === "team" ? c.plans.popular : undefined,
    action: [action, column] as const,
  }))}
  groups={c.plans.groups.map((group) => ({ ...group, rows: [...group.rows] }))}
/>
