/** @jsxImportSource preact */
import { filterStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import type { FilterField, FilterGroup, FilterRule } from "@/components/ui/filter-builder/filter-builder";
import { FilterBuilder } from "@/components/ui/filter-builder/preact";
import { Input } from "@/components/ui/input/preact";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover/preact";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table/preact";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group/preact";
import { createIcon } from "@/lib/icon";

const FilterStrokeIcon = createIcon(filterStrokeIcon);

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
export function SavedViews() {
  const [views, setViews] = useState(VIEWS);
  const [view, setView] = useState("trials");
  const [filter, setFilter] = useState(VIEWS[1].filter);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const changed = views.find((one) => one.id === view)?.filter !== filter;
  const rows = ROWS.filter((row) => fits(row, filter));
  return (
    <div className="flex w-full max-w-240 flex-col gap-4 @container">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p role="status" className="text-small text-fg-muted">
          {content.count(rows.length)}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          type="single"
          size="sm"
          aria-label={content.views}
          value={view}
          onValueChange={(id) => {
            const next = views.find((one) => one.id === id) ?? views.find((one) => one.id === view);
            if (!next) return;
            setView(next.id);
            setFilter(next.filter);
          }}
          className="max-w-full overflow-x-auto"
        >
          {views.map((one) => (
            <ToggleGroupItem key={one.id} value={one.id} className="shrink-0">
              {one.name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Popover>
          <PopoverTrigger asChild>
            <Button size="sm" variant="secondary">
              <FilterStrokeIcon aria-hidden="true" />
              {content.filter}
              {filter.rules.length > 0 && <Badge variant="secondary">{filter.rules.length}</Badge>}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" aria-label={content.filter} className="max-h-100 w-[min(36rem,calc(100vw-2rem))] overflow-y-auto">
            <FilterBuilder fields={FIELDS} value={filter} onValueChange={setFilter} maxDepth={1} />
          </PopoverContent>
        </Popover>
        {changed && (
          <Popover open={saving} onOpenChange={setSaving}>
            <PopoverTrigger asChild>
              <Button size="sm" variant="ghost">
                {content.save}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" aria-label={content.save}>
              <form
                className="flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!name.trim()) return;
                  const id = `view-${views.length}`;
                  setViews([...views, { id, name: name.trim(), filter }]);
                  setView(id);
                  setName("");
                  setSaving(false);
                }}
              >
                <Input aria-label={content.name} placeholder={content.placeholder} value={name} onChange={(event) => setName(event.currentTarget.value)} className="min-w-0 flex-1" />
                <Button type="submit">{content.confirm}</Button>
              </form>
            </PopoverContent>
          </Popover>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="rounded-lg border border-line px-4 py-10 text-center text-small text-fg-muted">{content.empty}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{content.columns.name}</TableHead>
              <TableHead className="hidden @min-[34rem]:table-cell">{content.columns.plan}</TableHead>
              <TableHead className="text-right">{content.columns.seats}</TableHead>
              <TableHead>{content.columns.state}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.name}>
                <TableCell className="font-medium">{row.name}</TableCell>
                <TableCell className="hidden text-fg-muted @min-[34rem]:table-cell">{row.plan}</TableCell>
                <TableCell className="text-right tabular-nums">{row.seats}</TableCell>
                <TableCell>
                  <Badge variant={TONES[row.state]}>{content.states[row.state]}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
