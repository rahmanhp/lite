import { Component, computed, input, model, numberAttribute, output } from "@angular/core";
import { cancelStrokeIcon, plusStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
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

type FilterBuilderLabels = typeof LABELS;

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

function emptyRule(id: string, fields: readonly FilterField[]): FilterRule {
  return { id, field: fields[0].id, operator: OPERATORS[fields[0].type][0], value: "" };
}

@Component({
  selector: "[liteFilterBuilderRule]",
  imports: [Icon, IconButton, Input, Portal, Select, SelectContent, SelectItem, SelectTrigger, SelectValue],
  host: {
    role: "group",
    "[attr.aria-label]": "ariaLabel() ?? fill(l().condition, { index: index() })",
    class:
      "grid animate-message-in grid-cols-[1fr_auto] items-center gap-2 @min-[34rem]:grid-cols-[minmax(0,10rem)_minmax(0,10rem)_minmax(0,1fr)_auto]",
  },
  template: `
    <ng-container liteSelect [value]="field().id" (valueChange)="setField($any($event))">
      <button liteSelectTrigger [aria-label]="l().field">
        <span liteSelectValue></span>
      </button>
      <div *litePortal liteSelectContent>
        @for (one of fields(); track one.id) {
          <div liteSelectItem [value]="one.id">{{ one.label }}</div>
        }
      </div>
    </ng-container>
    <div class="@max-[34rem]:col-start-1">
      <ng-container liteSelect [value]="rule().operator" (valueChange)="changed.emit({ ...rule(), operator: $any($event) })">
        <button liteSelectTrigger [aria-label]="l().operator">
          <span liteSelectValue></span>
        </button>
        <div *litePortal liteSelectContent>
          @for (operator of OPERATORS[field().type]; track operator) {
            <div liteSelectItem [value]="operator">{{ l().operators[operator] }}</div>
          }
        </div>
      </ng-container>
    </div>
    <div class="min-w-0 empty:hidden @max-[34rem]:col-start-1 @min-[34rem]:empty:block">
      @if (!NO_VALUE.includes(rule().operator)) {
        @if (field().type === "select") {
          <ng-container liteSelect [value]="rule().value" (valueChange)="changed.emit({ ...rule(), value: $any($event) })">
            <button liteSelectTrigger [aria-label]="l().value">
              <span liteSelectValue [placeholder]="l().choose"></span>
            </button>
            <div *litePortal liteSelectContent>
              @for (option of field().options; track option.value) {
                <div liteSelectItem [value]="option.value">{{ option.label }}</div>
              }
            </div>
          </ng-container>
        } @else {
          <input
            liteInput
            [aria-label]="l().value"
            [type]="field().type"
            [value]="rule().value"
            [attr.placeholder]="field().type === 'text' ? l().value : undefined"
            (valueChange)="changed.emit({ ...rule(), value: String($event) })"
          />
        }
      }
    </div>
    <button
      liteIconButton
      [aria-label]="fill(l().remove, { index: index() })"
      class="text-fg-muted @max-[34rem]:col-start-2 @max-[34rem]:row-start-1"
      (click)="remove.emit()"
    >
      <svg [liteIcon]="cancelStrokeIcon"></svg>
    </button>
  `,
})
class Rule {
  readonly rule = input.required<FilterRule>();
  readonly index = input.required<number>();
  readonly fields = input.required<readonly FilterField[]>();
  readonly l = input.required<FilterBuilderLabels>();
  readonly changed = output<FilterRule>();
  readonly remove = output<void>();
  protected readonly field = computed(() => this.fields().find((one) => one.id === this.rule().field) ?? this.fields()[0]);
  protected setField(id: string) {
    const type = this.fields().find((one) => one.id === id)?.type ?? "text";
    const operator = OPERATORS[type].includes(this.rule().operator) ? this.rule().operator : OPERATORS[type][0];
    this.changed.emit({ ...this.rule(), field: id, operator, value: "" });
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  protected readonly fill = fill;
  protected readonly OPERATORS = OPERATORS;
  protected readonly NO_VALUE = NO_VALUE;
  protected readonly String = String;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
}

/** One group of conditions; the groups inside it are drawn by this same file. */
@Component({
  selector: "[liteFilterBuilderGroup]",
  imports: [Button, Icon, IconButton, Portal, Rule, Select, SelectContent, SelectItem, SelectTrigger, SelectValue],
  host: { role: "group", "[attr.aria-label]": "ariaLabel() ?? (depth() === 1 ? l().builder : l().group)", "[class]": "classes()" },
  template: `
    <div class="flex items-center gap-2 text-small text-fg-muted">
      <span aria-hidden="true">{{ l().match }}</span>
      <ng-container liteSelect [value]="group().match" (valueChange)="changed.emit({ ...group(), match: $any($event) })">
        <button liteSelectTrigger size="sm" [aria-label]="l().match" class="w-36">
          <span liteSelectValue></span>
        </button>
        <div *litePortal liteSelectContent>
          <div liteSelectItem value="all">{{ l().all }}</div>
          <div liteSelectItem value="any">{{ l().any }}</div>
        </div>
      </ng-container>
      @if (depth() > 1) {
        <button liteIconButton size="sm" [aria-label]="l().removeGroup" class="ml-auto" (click)="remove.emit()">
          <svg [liteIcon]="cancelStrokeIcon"></svg>
        </button>
      }
    </div>
    @if (group().rules.length === 0) {
      <p class="text-small text-fg-muted">{{ l().empty }}</p>
    }
    @for (rule of group().rules; track rule.id; let i = $index) {
      @if (isGroup(rule)) {
        <div
          liteFilterBuilderGroup
          [group]="rule"
          [root]="root()"
          [depth]="depth() + 1"
          [fields]="fields()"
          [maxDepth]="maxDepth()"
          [l]="l()"
          (changed)="setRule(rule.id, $event)"
          (remove)="setRule(rule.id, null)"
        ></div>
      } @else {
        <div
          liteFilterBuilderRule
          [rule]="rule"
          [index]="i + 1"
          [fields]="fields()"
          [l]="l()"
          (changed)="setRule(rule.id, $event)"
          (remove)="setRule(rule.id, null)"
        ></div>
      }
    }
    <div class="flex flex-wrap gap-1">
      <button liteButton variant="ghost" size="sm" (click)="addRule()">
        <svg [liteIcon]="plusStrokeIcon"></svg>{{ l().addCondition }}
      </button>
      @if (depth() < maxDepth()) {
        <button liteButton variant="ghost" size="sm" (click)="addGroup()"><svg [liteIcon]="plusStrokeIcon"></svg>{{ l().addGroup }}</button>
      }
    </div>
  `,
})
class Group {
  readonly group = input.required<FilterGroup>();
  /** The whole tree, so that new ids stay unique. */
  readonly root = input.required<FilterGroup>();
  readonly depth = input.required<number>();
  readonly fields = input.required<readonly FilterField[]>();
  readonly maxDepth = input.required<number>();
  readonly l = input.required<FilterBuilderLabels>();
  readonly changed = output<FilterGroup>();
  readonly remove = output<void>();
  protected setRule(id: string, next: FilterRule | FilterGroup | null) {
    this.changed.emit({ ...this.group(), rules: this.group().rules.flatMap((rule) => (rule.id !== id ? [rule] : next ? [next] : [])) });
  }
  protected addRule() {
    this.changed.emit({ ...this.group(), rules: [...this.group().rules, emptyRule(newId(this.root()), this.fields())] });
  }
  protected addGroup() {
    const id = newId(this.root());
    this.changed.emit({
      ...this.group(),
      rules: [...this.group().rules, { id, match: "any", rules: [emptyRule(`${id}-1`, this.fields())] }],
    });
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  protected readonly classes = computed(() =>
    cn("flex flex-col gap-3 rounded-lg border border-line p-3", this.depth() % 2 ? "bg-bg" : "animate-message-in bg-surface"),
  );
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  protected readonly isGroup = isGroup;
  protected readonly plusStrokeIcon = plusStrokeIcon;
}

/**
 * Conditions that people put together themselves: a field, a rule and a value, joined by "all" or "any". A group holds
 * conditions of its own, for questions such as "open, and from Ayu or Budi".
 */
@Component({
  selector: "[liteFilterBuilder]",
  imports: [Group],
  host: { "data-slot": "filter-builder", "[class]": "classes()" },
  template: `
    <div
      liteFilterBuilderGroup
      [group]="value()"
      [root]="value()"
      [depth]="1"
      [fields]="fields()"
      [maxDepth]="maxDepth()"
      [l]="l()"
      (changed)="value.set($event)"
    ></div>
  `,
})
export class FilterBuilder {
  /** What people can filter by. */
  readonly fields = input.required<readonly FilterField[]>();
  readonly value = model.required<FilterGroup>();
  /** How many groups fit in each other: 1 allows no groups in the list. */
  readonly maxDepth = input(2, { transform: numberAttribute });
  readonly labels = input<Partial<Omit<typeof LABELS, "operators">> & { operators?: Partial<(typeof LABELS)["operators"]> }>();
  protected readonly l = computed(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, operators: { ...LABELS.operators, ...labels?.operators } };
  });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("@container w-full text-left", this.userClass()));
}
