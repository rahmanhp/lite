"use client";

import { CancelStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { fill } from "./input-utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

const LABELS = {
  builder: "Filters",
  group: "Group of conditions",
  condition: "Condition {index}",
  match: "Match",
  all: "all of these",
  any: "any of these",
  field: "Field",
  operator: "Rule",
  value: "Value",
  choose: "Choose",
  addCondition: "Add condition",
  addGroup: "Add group",
  remove: "Remove condition {index}",
  removeGroup: "Remove group",
  empty: "No conditions yet, so everything shows.",
  operators: {
    contains: "contains",
    notContains: "does not contain",
    is: "is",
    isNot: "is not",
    equals: "=",
    more: "is more than",
    less: "is less than",
    before: "is before",
    after: "is after",
    empty: "is empty",
    notEmpty: "is not empty",
  },
};

export type FilterOperator = keyof (typeof LABELS)["operators"];

export type FilterField = {
  id: string;
  label: string;
  type: "text" | "number" | "date" | "select";
  /** The choices of a `select` field. */
  options?: readonly { value: string; label: string }[];
};
export type FilterRule = { id: string; field: string; operator: FilterOperator; value: string };
export type FilterGroup = { id: string; match: "all" | "any"; rules: readonly (FilterRule | FilterGroup)[] };

const OPERATORS: Record<FilterField["type"], readonly FilterOperator[]> = {
  text: ["contains", "notContains", "is", "isNot", "empty", "notEmpty"],
  number: ["equals", "more", "less", "empty", "notEmpty"],
  date: ["is", "before", "after", "empty", "notEmpty"],
  select: ["is", "isNot", "empty", "notEmpty"],
};
const NO_VALUE: readonly FilterOperator[] = ["empty", "notEmpty"];

const isGroup = (rule: FilterRule | FilterGroup): rule is FilterGroup => "rules" in rule;

/** An id that no rule in the tree has yet. */
function newId(root: FilterGroup) {
  const ids = new Set<string>();
  const walk = (group: FilterGroup) => {
    ids.add(group.id);
    group.rules.forEach((rule) => (isGroup(rule) ? walk(rule) : ids.add(rule.id)));
  };
  walk(root);
  let n = ids.size;
  while (ids.has(`rule-${n}`)) n += 1;
  return `rule-${n}`;
}

export type FilterBuilderProps = Omit<ComponentProps<"div">, "children" | "onChange"> & {
  /** What people can filter by. */
  fields: readonly FilterField[];
  value: FilterGroup;
  onValueChange: (value: FilterGroup) => void;
  /** How many groups fit in each other: 1 allows no groups in the list. */
  maxDepth?: number;
  labels?: Partial<Omit<typeof LABELS, "operators">> & { operators?: Partial<(typeof LABELS)["operators"]> };
};

/**
 * Conditions that people put together themselves: a field, a rule and a value, joined by "all" or "any". A group holds
 * conditions of its own, for questions such as "open, and from Ayu or Budi".
 */
export function FilterBuilder({ fields, value, onValueChange, maxDepth = 2, labels, className, ...props }: FilterBuilderProps) {
  const l = { ...LABELS, ...labels, operators: { ...LABELS.operators, ...labels?.operators } };

  const emptyRule = (id: string): FilterRule => ({ id, field: fields[0].id, operator: OPERATORS[fields[0].type][0], value: "" });

  const renderRule = (rule: FilterRule, index: number, change: (rule: FilterRule) => void, remove: () => void) => {
    const field = fields.find((one) => one.id === rule.field) ?? fields[0];
    return (
      <div
        key={rule.id}
        role="group"
        aria-label={fill(l.condition, { index })}
        className="grid animate-message-in grid-cols-[1fr_auto] items-center gap-2 @min-[34rem]:grid-cols-[minmax(0,10rem)_minmax(0,10rem)_minmax(0,1fr)_auto]"
      >
        <Select
          value={field.id}
          onValueChange={(id) => {
            const type = fields.find((one) => one.id === id)?.type ?? "text";
            change({
              ...rule,
              field: id,
              operator: OPERATORS[type].includes(rule.operator) ? rule.operator : OPERATORS[type][0],
              value: "",
            });
          }}
        >
          <SelectTrigger aria-label={l.field}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {fields.map((one) => (
              <SelectItem key={one.id} value={one.id}>
                {one.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="@max-[34rem]:col-start-1">
          <Select value={rule.operator} onValueChange={(operator) => change({ ...rule, operator: operator as FilterOperator })}>
            <SelectTrigger aria-label={l.operator}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {OPERATORS[field.type].map((operator) => (
                <SelectItem key={operator} value={operator}>
                  {l.operators[operator]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-0 empty:hidden @max-[34rem]:col-start-1 @min-[34rem]:empty:block">
          {NO_VALUE.includes(rule.operator) ? null : field.type === "select" ? (
            <Select value={rule.value} onValueChange={(next) => change({ ...rule, value: next })}>
              <SelectTrigger aria-label={l.value}>
                <SelectValue placeholder={l.choose} />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input
              aria-label={l.value}
              type={field.type}
              value={rule.value}
              placeholder={field.type === "text" ? l.value : undefined}
              onChange={(event) => change({ ...rule, value: event.target.value })}
            />
          )}
        </div>
        <IconButton
          aria-label={fill(l.remove, { index })}
          onClick={remove}
          className="text-fg-muted @max-[34rem]:col-start-2 @max-[34rem]:row-start-1"
        >
          <CancelStrokeIcon aria-hidden="true" />
        </IconButton>
      </div>
    );
  };

  const renderGroup = (group: FilterGroup, depth: number, change: (group: FilterGroup) => void, remove?: () => void) => {
    const setRule = (id: string, next: FilterRule | FilterGroup | null) =>
      change({ ...group, rules: group.rules.flatMap((rule) => (rule.id !== id ? [rule] : next ? [next] : [])) });
    return (
      <div
        key={group.id}
        role="group"
        aria-label={depth === 1 ? l.builder : l.group}
        className={cn("flex flex-col gap-3 rounded-lg border border-line p-3", depth % 2 ? "bg-bg" : "animate-message-in bg-surface")}
      >
        <div className="flex items-center gap-2 text-small text-fg-muted">
          <span aria-hidden="true">{l.match}</span>
          <Select value={group.match} onValueChange={(match) => change({ ...group, match: match as FilterGroup["match"] })}>
            <SelectTrigger size="sm" aria-label={l.match} className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{l.all}</SelectItem>
              <SelectItem value="any">{l.any}</SelectItem>
            </SelectContent>
          </Select>
          {remove && (
            <IconButton size="sm" aria-label={l.removeGroup} onClick={remove} className="ml-auto">
              <CancelStrokeIcon aria-hidden="true" />
            </IconButton>
          )}
        </div>
        {group.rules.length === 0 && <p className="text-small text-fg-muted">{l.empty}</p>}
        {group.rules.map((rule, i) =>
          isGroup(rule)
            ? renderGroup(rule, depth + 1, (next) => setRule(rule.id, next), () => setRule(rule.id, null))
            : renderRule(rule, i + 1, (next) => setRule(rule.id, next), () => setRule(rule.id, null)),
        )}
        <div className="flex flex-wrap gap-1">
          <Button variant="ghost" size="sm" onClick={() => change({ ...group, rules: [...group.rules, emptyRule(newId(value))] })}>
            <PlusStrokeIcon aria-hidden="true" />
            {l.addCondition}
          </Button>
          {depth < maxDepth && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const id = newId(value);
                change({ ...group, rules: [...group.rules, { id, match: "any", rules: [emptyRule(`${id}-1`)] }] });
              }}
            >
              <PlusStrokeIcon aria-hidden="true" />
              {l.addGroup}
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div data-slot="filter-builder" className={cn("@container w-full text-left", className)} {...props}>
      {renderGroup(value, 1, onValueChange)}
    </div>
  );
}
