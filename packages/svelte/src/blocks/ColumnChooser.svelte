<script lang="ts">
  import { ColumnsStrokeIcon } from "@liteds/icons-svelte";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { Checkbox } from "@/components/ui/checkbox";
  import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
  import { SortableList } from "@/components/ui/sortable-list";
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
  import { cn } from "@/lib/cn";

  /** Example content: replace it with your own. */
  const content = {
    title: "Projects",
    button: "Columns",
    shown: (count: number, total: number) => `${count} of ${total} shown`,
    hint: "Tick what you want to see and drag it into your order.",
    reset: "Reset",
    /** The first column names the row, so it always stays. */
    first: { id: "name", label: "Project" },
    columns: [
      { id: "owner", label: "Owner" },
      { id: "state", label: "State" },
      { id: "due", label: "Due" },
      { id: "budget", label: "Budget", number: true },
      { id: "updated", label: "Last change" },
    ],
    start: ["owner", "state", "due"],
    rows: [
      { name: "Website refresh", owner: "Dina Kusuma", state: "On track", due: "16 Jan", budget: "$18,000", updated: "Today" },
      { name: "Spring campaign", owner: "Bima Surya", state: "At risk", due: "2 Mar", budget: "$9,500", updated: "Yesterday" },
      { name: "New billing", owner: "Nadia Lestari", state: "On track", due: "30 Mar", budget: "$32,000", updated: "Monday" },
      { name: "Help center", owner: "Raka Putra", state: "Paused", due: "None", budget: "$4,200", updated: "3 Dec" },
    ] as Record<string, string>[],
  };

  /** A table that shows only what people need: they pick the columns and put them in their own order. */

  let columns = $state.raw(content.columns);
  let shown = $state.raw(content.start);
  const visible = $derived(columns.filter((column) => shown.includes(column.id)));
</script>

<div class="flex w-full max-w-240 flex-col gap-4">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <Popover>
      <PopoverTrigger>
        {#snippet child({ props })}
          <Button {...props} size="sm" variant="secondary">
            <ColumnsStrokeIcon aria-hidden="true" />
            {content.button}
            <Badge variant="secondary">
              {visible.length + 1}
            </Badge>
          </Button>
        {/snippet}
      </PopoverTrigger>
      <PopoverContent align="end" aria-label={content.button} class="flex w-80 flex-col gap-3">
        <p class="text-caption text-fg-muted">{content.hint}</p>
        <SortableList bind:items={columns} aria-label={content.button}>
          {#snippet renderItem(column)}
            <label class="flex cursor-pointer items-center gap-2.5 text-small">
              <Checkbox
                checked={shown.includes(column.id)}
                onCheckedChange={(on) => (shown = on ? [...shown, column.id] : shown.filter((id) => id !== column.id))}
              />
              {column.label}
            </label>
          {/snippet}
        </SortableList>
        <div class="flex items-center justify-between gap-2">
          <span role="status" class="text-caption text-fg-muted">{content.shown(visible.length + 1, columns.length + 1)}</span>
          <Button
            size="sm"
            variant="ghost"
            onclick={() => {
              columns = content.columns;
              shown = content.start;
            }}
          >
            {content.reset}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div role="region" aria-label={content.title} tabindex={0} class="overflow-x-auto rounded-md border border-line">
    <Table containerClassName="overflow-visible border-0">
      <TableHeader>
        <TableRow>
          <TableHead>
            {content.first.label}
          </TableHead>
          {#each visible as column (column.id)}
            <TableHead class={cn(column.number && "text-right")}>
              {column.label}
            </TableHead>
          {/each}
        </TableRow>
      </TableHeader>
      <TableBody>
        {#each content.rows as row (row.name)}
          <TableRow>
            <TableCell class="font-medium whitespace-nowrap">
              {row.name}
            </TableCell>
            {#each visible as column (column.id)}
              <TableCell class={cn("whitespace-nowrap text-fg-muted", column.number && "text-right tabular-nums")}>
                {row[column.id]}
              </TableCell>
            {/each}
          </TableRow>
        {/each}
      </TableBody>
    </Table>
  </div>
</div>
