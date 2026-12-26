<script lang="ts">
  import { CancelStrokeIcon, PlusStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Button } from "../button";
  import { IconButton } from "../icon-button";
  import { Input } from "../input";
  import { fill } from "../input-utils";
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select";
  import {
    type FilterBuilderProps,
    type FilterGroup,
    type FilterOperator,
    type FilterRule,
    isGroup,
    LABELS,
    newId,
    NO_VALUE,
    OPERATORS,
  } from "./filter-builder";

  /**
   * Conditions that people put together themselves: a field, a rule and a value, joined by "all" or "any". A group holds
   * conditions of its own, for questions such as "open, and from Ayu or Budi".
   */
  let {
    ref = $bindable(null),
    fields,
    onValueChange,
    maxDepth = 2,
    labels,
    class: className,
    value = $bindable(),
    ...rest
  }: WithRef<FilterBuilderProps, "div"> = $props();

  const setValue = (next: FilterGroup) => {
    value = next;
    onValueChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels, operators: { ...LABELS.operators, ...labels?.operators } });
  const emptyRule = (id: string): FilterRule => ({ id, field: fields[0].id, operator: OPERATORS[fields[0].type][0], value: "" });
</script>

{#snippet renderRule(rule: FilterRule, index: number, change: (rule: FilterRule) => void, remove: () => void)}
  {@const field = fields.find((one) => one.id === rule.field) ?? fields[0]}
  <div
    role="group"
    aria-label={fill(l.condition, { index })}
    class="grid animate-message-in grid-cols-[1fr_auto] items-center gap-2 @min-[34rem]:grid-cols-[minmax(0,10rem)_minmax(0,10rem)_minmax(0,1fr)_auto]"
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
        {#each fields as one (one.id)}
          <SelectItem value={one.id}>
            {one.label}
          </SelectItem>
        {/each}
      </SelectContent>
    </Select>
    <div class="@max-[34rem]:col-start-1">
      <Select value={rule.operator} onValueChange={(operator) => change({ ...rule, operator: operator as FilterOperator })}>
        <SelectTrigger aria-label={l.operator}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {#each OPERATORS[field.type] as operator (operator)}
            <SelectItem value={operator}>
              {l.operators[operator]}
            </SelectItem>
          {/each}
        </SelectContent>
      </Select>
    </div>
    <div class="min-w-0 empty:hidden @max-[34rem]:col-start-1 @min-[34rem]:empty:block">
      {#if !NO_VALUE.includes(rule.operator)}
        {#if field.type === "select"}
          <Select value={rule.value} onValueChange={(next) => change({ ...rule, value: next })}>
            <SelectTrigger aria-label={l.value}>
              <SelectValue placeholder={l.choose} />
            </SelectTrigger>
            <SelectContent>
              {#each field.options as option (option.value)}
                <SelectItem value={option.value}>
                  {option.label}
                </SelectItem>
              {/each}
            </SelectContent>
          </Select>
        {:else}
          <Input
            aria-label={l.value}
            type={field.type}
            value={rule.value}
            placeholder={field.type === "text" ? l.value : undefined}
            oninput={(event) => change({ ...rule, value: event.currentTarget.value })}
          />
        {/if}
      {/if}
    </div>
    <IconButton
      aria-label={fill(l.remove, { index })}
      onclick={remove}
      class="text-fg-muted @max-[34rem]:col-start-2 @max-[34rem]:row-start-1"
    >
      <CancelStrokeIcon aria-hidden="true" />
    </IconButton>
  </div>
{/snippet}

{#snippet renderGroup(group: FilterGroup, depth: number, change: (group: FilterGroup) => void, remove?: () => void)}
  {@const setRule = (id: string, next: FilterRule | FilterGroup | null) =>
    change({ ...group, rules: group.rules.flatMap((rule) => (rule.id !== id ? [rule] : next ? [next] : [])) })}
  <div
    role="group"
    aria-label={depth === 1 ? l.builder : l.group}
    class={cn("flex flex-col gap-3 rounded-lg border border-line p-3", depth % 2 ? "bg-bg" : "animate-message-in bg-surface")}
  >
    <div class="flex items-center gap-2 text-small text-fg-muted">
      <span aria-hidden="true">{l.match}</span>
      <Select value={group.match} onValueChange={(match) => change({ ...group, match: match as FilterGroup["match"] })}>
        <SelectTrigger size="sm" aria-label={l.match} class="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">
            {l.all}
          </SelectItem>
          <SelectItem value="any">
            {l.any}
          </SelectItem>
        </SelectContent>
      </Select>
      {#if remove}
        <IconButton size="sm" aria-label={l.removeGroup} onclick={remove} class="ml-auto">
          <CancelStrokeIcon aria-hidden="true" />
        </IconButton>
      {/if}
    </div>
    {#if group.rules.length === 0}
      <p class="text-small text-fg-muted">{l.empty}</p>
    {/if}
    {#each group.rules as rule, i}
      {#if isGroup(rule)}
        {@render renderGroup(
          rule,
          depth + 1,
          (next) => setRule(rule.id, next),
          () => setRule(rule.id, null),
        )}
      {:else}
        {@render renderRule(
          rule,
          i + 1,
          (next) => setRule(rule.id, next),
          () => setRule(rule.id, null),
        )}
      {/if}
    {/each}
    <div class="flex flex-wrap gap-1">
      <Button variant="ghost" size="sm" onclick={() => change({ ...group, rules: [...group.rules, emptyRule(newId(value))] })}>
        <PlusStrokeIcon aria-hidden="true" />
        {l.addCondition}
      </Button>
      {#if depth < maxDepth}
        <Button
          variant="ghost"
          size="sm"
          onclick={() => {
            const id = newId(value);
            change({ ...group, rules: [...group.rules, { id, match: "any", rules: [emptyRule(`${id}-1`)] }] });
          }}
        >
          <PlusStrokeIcon aria-hidden="true" />
          {l.addGroup}
        </Button>
      {/if}
    </div>
  </div>
{/snippet}

<div bind:this={ref} data-slot="filter-builder" class={cn("@container w-full text-left", className)} {...rest}>
  {@render renderGroup(value, 1, setValue)}
</div>
