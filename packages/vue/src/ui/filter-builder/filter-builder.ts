export const LABELS = {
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

export type FilterBuilderLabels = typeof LABELS;

export type FilterField = {
  id: string;
  label: string;
  type: "text" | "number" | "date" | "select";
  /** The choices of a `select` field. */
  options?: readonly { value: string; label: string }[];
};

export type FilterRule = { id: string; field: string; operator: FilterOperator; value: string };

export type FilterGroup = { id: string; match: "all" | "any"; rules: readonly (FilterRule | FilterGroup)[] };

export const OPERATORS: Record<FilterField["type"], readonly FilterOperator[]> = {
  text: ["contains", "notContains", "is", "isNot", "empty", "notEmpty"],
  number: ["equals", "more", "less", "empty", "notEmpty"],
  date: ["is", "before", "after", "empty", "notEmpty"],
  select: ["is", "isNot", "empty", "notEmpty"],
};

export const NO_VALUE: readonly FilterOperator[] = ["empty", "notEmpty"];

export const isGroup = (rule: FilterRule | FilterGroup): rule is FilterGroup => "rules" in rule;

/** An id that no rule in the tree has yet. */
export function newId(root: FilterGroup) {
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

export function emptyRule(id: string, fields: readonly FilterField[]): FilterRule {
  return { id, field: fields[0]!.id, operator: OPERATORS[fields[0]!.type][0]!, value: "" };
}
