import { CancelStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { fill } from "@/lib/fill";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { DatePicker } from "./date-picker";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Text } from "./text";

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

export type FilterBuilderProps = Omit<BoxProps, "children"> & {
  /** What people can filter by. */
  fields: readonly FilterField[];
  value: FilterGroup;
  onValueChange: (value: FilterGroup) => void;
  /** How many groups fit in each other: 1 allows no groups in the list. */
  maxDepth?: number;
  labels?: Partial<Omit<typeof LABELS, "operators">> & { operators?: Partial<(typeof LABELS)["operators"]> };
};
const two = (n: number) => String(n).padStart(2, "0");
const dayOf = (date: Date) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

type ChoiceProps = { label: string; value: string; onChange: (value: string) => void; options: readonly { value: string; label: string }[]; placeholder?: string; size?: "sm" | "md" };
const Choice = ({ label, value, onChange, options, placeholder, size }: ChoiceProps) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger size={size} aria-label={label}>
      <SelectValue placeholder={placeholder} />
    </SelectTrigger>
    <SelectContent>
      {options.map((option) => (
        <SelectItem key={option.value} value={option.value}>
          {option.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

/**
 * Conditions that people put together themselves: a field, a rule and a value, joined by "all" or "any". A group holds
 * conditions of its own, for questions such as "open, and from Ayu or Budi".
 */
export function FilterBuilder({ fields, value, onValueChange, maxDepth = 2, labels, ...props }: FilterBuilderProps) {
  const l = { ...LABELS, ...labels, operators: { ...LABELS.operators, ...labels?.operators } };
  const first = fields[0]!;
  const emptyRule = (id: string): FilterRule => ({ id, field: first.id, operator: OPERATORS[first.type][0]!, value: "" });

  const renderRule = (rule: FilterRule, index: number, change: (rule: FilterRule) => void, remove: () => void) => {
    const field = fields.find((one) => one.id === rule.field) ?? first;
    const setValue = (next: string) => change({ ...rule, value: next });
    let input: ReactNode = null;
    if (!NO_VALUE.includes(rule.operator)) {
      if (field.type === "select") input = <Choice label={l.value} value={rule.value} onChange={setValue} options={field.options ?? []} placeholder={l.choose} />;
      else if (field.type === "date") {
        const date = rule.value ? new Date(`${rule.value}T00:00:00`) : undefined;
        input = <DatePicker aria-label={l.value} placeholder={l.choose} value={date} onValueChange={(next: Date | undefined) => setValue(next ? dayOf(next) : "")} />;
      } else input = <Input aria-label={l.value} inputMode={field.type === "number" ? "decimal" : "text"} placeholder={l.value} value={rule.value} onValueChange={setValue} />;
    }
    return (
      <Box key={rule.id} row gap={1} role="group" aria-label={fill(l.condition, { index })}>
        <Box flex gap={2}>
          <Box row gap={2}>
            <Box flex>
              <Choice
                label={l.field}
                value={field.id}
                options={fields.map((one) => ({ value: one.id, label: one.label }))}
                onChange={(id) => {
                  const type = fields.find((one) => one.id === id)?.type ?? "text";
                  change({ ...rule, field: id, operator: OPERATORS[type].includes(rule.operator) ? rule.operator : OPERATORS[type][0]!, value: "" });
                }}
              />
            </Box>
            <Box flex>
              <Choice label={l.operator} value={rule.operator} options={OPERATORS[field.type].map((operator) => ({ value: operator, label: l.operators[operator] }))} onChange={(operator) => change({ ...rule, operator: operator as FilterOperator })} />
            </Box>
          </Box>
          {input}
        </Box>
        <IconButton color="fgMuted" aria-label={fill(l.remove, { index })} onPress={remove}>
          <CancelStrokeIcon />
        </IconButton>
      </Box>
    );
  };

  const renderGroup = (group: FilterGroup, depth: number, change: (group: FilterGroup) => void, remove?: () => void): ReactNode => {
    const setRule = (id: string, next: FilterRule | FilterGroup | null) => change({ ...group, rules: group.rules.flatMap((rule) => (rule.id !== id ? [rule] : next ? [next] : [])) });
    return (
      <Box key={group.id} gap={4} p={3} radius="card" border bg={depth % 2 ? "bg" : "surface"} role="group" aria-label={depth === 1 ? l.builder : l.group}>
        <Box row align="center" gap={2}>
          <Text variant="small" color="fgMuted">
            {l.match}
          </Text>
          <Box w={160}>
            <Choice
              size="sm"
              label={l.match}
              value={group.match}
              options={[
                { value: "all", label: l.all },
                { value: "any", label: l.any },
              ]}
              onChange={(match) => change({ ...group, match: match as FilterGroup["match"] })}
            />
          </Box>
          {remove && (
            <Box flex align="end">
              <IconButton size="sm" color="fgMuted" aria-label={l.removeGroup} onPress={remove}>
                <CancelStrokeIcon />
              </IconButton>
            </Box>
          )}
        </Box>
        {group.rules.length === 0 && (
          <Text variant="small" color="fgMuted">
            {l.empty}
          </Text>
        )}
        {group.rules.map((rule, i) =>
          isGroup(rule)
            ? renderGroup(
                rule,
                depth + 1,
                (next) => setRule(rule.id, next),
                () => setRule(rule.id, null),
              )
            : renderRule(
                rule,
                i + 1,
                (next) => setRule(rule.id, next),
                () => setRule(rule.id, null),
              ),
        )}
        <Box row wrap gap={1}>
          <Button variant="ghost" size="sm" px={2} onPress={() => change({ ...group, rules: [...group.rules, emptyRule(newId(value))] })}>
            <PlusStrokeIcon />
            {l.addCondition}
          </Button>
          {depth < maxDepth && (
            <Button
              variant="ghost"
              size="sm"
              px={2}
              onPress={() => {
                const id = newId(value);
                change({ ...group, rules: [...group.rules, { id, match: "any", rules: [emptyRule(`${id}-1`)] }] });
              }}
            >
              <PlusStrokeIcon />
              {l.addGroup}
            </Button>
          )}
        </Box>
      </Box>
    );
  };
  return <Box {...props}>{renderGroup(value, 1, onValueChange)}</Box>;
}
