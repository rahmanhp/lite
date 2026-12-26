<script lang="ts">
  import { FilterStrokeIcon } from "@liteds/icons-svelte";
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { FilterBuilder, type FilterField, type FilterGroup, type FilterRule } from "@/components/ui/filter-builder";
  import { Input } from "@/components/ui/input";
  import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
  import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

  /** Example content: replace it with your own. */
  const content = {
    title: "Customers",
    views: "Saved views",
    filter: "Filter",
    save: "Save as view",
    name: "Name of the view",
    placeholder: "Big teams",
    confirm: "Save",
    count: (count: number) => (count === 1 ? "1 customer" : `${count} customers`),
    empty: "No customer fits these filters.",
    columns: { name: "Customer", plan: "Plan", seats: "Seats", state: "State" },
    states: { active: "Active", trial: "Trial", late: "Payment late" },
  } as const;

  type State = keyof typeof content.states;

  const ROWS: { name: string; plan: string; seats: number; state: State }[] = [
    { name: "Northwind Studio", plan: "Business", seats: 48, state: "active" },
    { name: "Kopi Pagi", plan: "Team", seats: 9, state: "late" },
    { name: "Harbor Labs", plan: "Business", seats: 31, state: "trial" },
    { name: "Batik Muda", plan: "Team", seats: 14, state: "active" },
    { name: "Lumen Press", plan: "Starter", seats: 3, state: "trial" },
    { name: "Riverbank School", plan: "Business", seats: 120, state: "active" },
  ];

  const TONES = { active: "success", trial: "secondary", late: "danger" } as const;

  const options = (values: string[]) => values.map((value) => ({ value, label: value }));

  const FIELDS: FilterField[] = [
    { id: "name", label: "Customer", type: "text" },
    { id: "plan", label: "Plan", type: "select", options: options(["Starter", "Team", "Business"]) },
    { id: "seats", label: "Seats", type: "number" },
    { id: "state", label: "State", type: "select", options: Object.entries(content.states).map(([value, label]) => ({ value, label })) },
  ];

  type View = { id: string; name: string; filter: FilterGroup };

  const none: FilterGroup = { id: "root", match: "all", rules: [] };

  const VIEWS: View[] = [
    { id: "all", name: "All", filter: none },
    { id: "trials", name: "Trials", filter: { ...none, rules: [{ id: "a", field: "state", operator: "is", value: "trial" }] } },
    { id: "large", name: "Large teams", filter: { ...none, rules: [{ id: "a", field: "seats", operator: "more", value: "30" }] } },
  ];

  const fits = (row: (typeof ROWS)[number], rule: FilterRule | FilterGroup): boolean => {
    if ("rules" in rule) {
      if (rule.rules.length === 0) return true;
      return rule.match === "all" ? rule.rules.every((one) => fits(row, one)) : rule.rules.some((one) => fits(row, one));
    }
    const text = String(row[rule.field as keyof typeof row]).toLowerCase();
    const value = rule.value.trim().toLowerCase();
    if (rule.operator === "empty") return text === "";
    if (rule.operator === "notEmpty") return text !== "";
    // A rule without a value is not finished yet, so it hides nothing.
    if (!value) return true;
    switch (rule.operator) {
      case "contains":
        return text.includes(value);
      case "notContains":
        return !text.includes(value);
      case "isNot":
        return text !== value;
      case "more":
        return Number(text) > Number(value);
      case "less":
        return Number(text) < Number(value);
      default:
        return text === value;
    }
  };

  /** A table with views to come back to: each one is a set of filters with a name, and people save their own. */

  let views = $state.raw(VIEWS);
  let view = $state("trials");
  let filter = $state.raw(VIEWS[1].filter);
  let saving = $state(false);
  let name = $state("");
  const changed = $derived(views.find((one) => one.id === view)?.filter !== filter);
  const rows = $derived(ROWS.filter((row) => fits(row, filter)));
</script>

<div class="flex w-full max-w-240 flex-col gap-4 @container">
  <div class="flex flex-wrap items-baseline justify-between gap-x-3">
    <h2 class="text-h4 font-semibold">{content.title}</h2>
    <p role="status" class="text-small text-fg-muted">{content.count(rows.length)}</p>
  </div>
  <div class="flex flex-wrap items-center gap-2">
    <ToggleGroup
      type="single"
      size="sm"
      aria-label={content.views}
      value={view}
      onValueChange={(id) => {
        const next = views.find((one) => one.id === id) ?? views.find((one) => one.id === view);
        if (!next) return;
        view = next.id;
        filter = next.filter;
      }}
      class="max-w-full overflow-x-auto"
    >
      {#each views as one (one.id)}
        <ToggleGroupItem value={one.id} class="shrink-0">
          {one.name}
        </ToggleGroupItem>
      {/each}
    </ToggleGroup>
    <Popover>
      <PopoverTrigger>
        {#snippet child({ props })}
          <Button {...props} size="sm" variant="secondary">
            <FilterStrokeIcon aria-hidden="true" />
            {content.filter}
            {#if filter.rules.length > 0}
              <Badge variant="secondary">
                {filter.rules.length}
              </Badge>
            {/if}
          </Button>
        {/snippet}
      </PopoverTrigger>
      <PopoverContent align="start" aria-label={content.filter} class="max-h-100 w-[min(36rem,calc(100vw-2rem))] overflow-y-auto">
        <FilterBuilder fields={FIELDS} value={filter} onValueChange={(next) => (filter = next)} maxDepth={1} />
      </PopoverContent>
    </Popover>
    {#if changed}
      <Popover bind:open={saving}>
        <PopoverTrigger>
          {#snippet child({ props })}
            <Button {...props} size="sm" variant="ghost">
              {content.save}
            </Button>
          {/snippet}
        </PopoverTrigger>
        <PopoverContent align="start" aria-label={content.save}>
          <form
            class="flex gap-2"
            onsubmit={(event) => {
              event.preventDefault();
              if (!name.trim()) return;
              const id = `view-${views.length}`;
              views = [...views, { id, name: name.trim(), filter }];
              view = id;
              name = "";
              saving = false;
            }}
          >
            <Input
              aria-label={content.name}
              placeholder={content.placeholder}
              value={name}
              oninput={(event) => (name = event.currentTarget.value)}
              class="min-w-0 flex-1"
            />
            <Button type="submit">
              {content.confirm}
            </Button>
          </form>
        </PopoverContent>
      </Popover>
    {/if}
  </div>
  {#if rows.length === 0}
    <p class="rounded-lg border border-line px-4 py-10 text-center text-small text-fg-muted">{content.empty}</p>
  {:else}
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>
            {content.columns.name}
          </TableHead>
          <TableHead class="hidden @min-[34rem]:table-cell">
            {content.columns.plan}
          </TableHead>
          <TableHead class="text-right">
            {content.columns.seats}
          </TableHead>
          <TableHead>
            {content.columns.state}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {#each rows as row (row.name)}
          <TableRow>
            <TableCell class="font-medium">
              {row.name}
            </TableCell>
            <TableCell class="hidden text-fg-muted @min-[34rem]:table-cell">
              {row.plan}
            </TableCell>
            <TableCell class="text-right tabular-nums">
              {row.seats}
            </TableCell>
            <TableCell>
              <Badge variant={TONES[row.state]}>
                {content.states[row.state]}
              </Badge>
            </TableCell>
          </TableRow>
        {/each}
      </TableBody>
    </Table>
  {/if}
</div>
