<script lang="ts">
  import { CheckCircleSolidIcon, CheckStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { Button } from "../button";
  import { checkboxVariants } from "../checkbox";
  import { fill } from "../input-utils";
  import { radioVariants } from "../radio-group";
  import { LABELS, type PollProps } from "./poll";

  /** A question people vote on. After the vote, the answers turn into bars that grow to their share. */
  let {
    question,
    options,
    defaultValue = [],
    onVote,
    multiple = false,
    closed = false,
    note,
    labels,
    class: className,
    value = $bindable(defaultValue),
    ...rest
  }: PollProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  let form = $state<HTMLFormElement | null>(null);
  const setValue = (next: string[]) => {
    value = next;
    onVote?.(next);
  };
  let chosen = $state.raw(untrack(() => value));
  let changing = $state(false);
  let voted = $state(false);
  const results = $derived(closed || (value.length > 0 && !changing));
  const counts = $derived(options.map((option) => option.votes + (value.includes(option.id) ? 1 : 0)));
  const total = $derived(counts.reduce((sum, count) => sum + count, 0));
  const most = $derived(Math.max(...counts));
  // The Vote button goes away once it is pressed: keep the focus on the poll instead of losing it.
  $effect(() => {
    if (voted) form?.focus({ preventScroll: true });
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<form
  bind:this={form}
  data-slot="poll"
  tabindex={-1}
  aria-labelledby={`${id}-question`}
  onsubmit={(event) => {
    event.preventDefault();
    if (chosen.length === 0) return;
    setValue(chosen);
    changing = false;
    voted = true;
  }}
  class={cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4", className)}
  {...rest}
>
  <p id={`${id}-question`} class="text-body font-medium text-fg">{question}</p>
  {#if results}
    <ul role="list" class="flex flex-col gap-1.5">
      {#each options as option, i (option.id)}
        {@const share = total === 0 ? 0 : Math.round((counts[i] / total) * 100)}
        {@const mine = value.includes(option.id)}
        <li class="relative flex min-h-10 items-center gap-2 overflow-hidden rounded-md bg-surface px-3 text-small text-fg">
          <span
            aria-hidden="true"
            style:width={`${share}%`}
            class={cn(
              "absolute inset-y-0 left-0 animate-grow-x rounded-md transition-[width] duration-(--duration-slowest)",
              mine ? "bg-primary-subtle" : "bg-muted",
            )}
          ></span>
          <span class={cn("relative min-w-0 py-2", counts[i] === most && "font-medium")}>{option.label}</span>
          {#if mine}
            <span class="relative flex shrink-0 text-link">
              <CheckCircleSolidIcon aria-hidden="true" class="size-4 animate-spring-in" />
              <span class="sr-only">{l.yours}</span>
            </span>
          {/if}
          <span class={cn("relative ml-auto shrink-0 tabular-nums", counts[i] === most ? "font-medium" : "text-fg-muted")}>{share}%</span>
        </li>
      {/each}
    </ul>
  {:else}
    <div role={multiple ? "group" : "radiogroup"} aria-labelledby={`${id}-question`} class="flex flex-col gap-1.5">
      {#each options as option (option.id)}
        {@const on = chosen.includes(option.id)}
        <label
          class={cn(
            "flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-small text-fg transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
            on ? "border-primary bg-primary-subtle" : "border-line hover:bg-muted",
          )}
        >
          <input
            type={multiple ? "checkbox" : "radio"}
            name={`${id}-option`}
            checked={on}
            onchange={() =>
              (chosen = multiple ? (on ? chosen.filter((other) => other !== option.id) : [...chosen, option.id]) : [option.id])}
            class="sr-only"
          />
          <span aria-hidden="true" data-state={on ? "checked" : "unchecked"} class={multiple ? checkboxVariants() : radioVariants()}>
            {#if on}
              {#if multiple}
                <CheckStrokeIcon />
              {:else}
                <span class="animate-spring-in rounded-full bg-primary-fg"></span>
              {/if}
            {/if}
          </span>
          {option.label}
        </label>
      {/each}
    </div>
  {/if}
  <div class="flex min-h-8 items-center justify-between gap-3">
    <p class="text-caption text-fg-muted">
      {[total === 1 ? l.oneVote : fill(l.votes, { count: total.toLocaleString("en-US") }), closed ? l.closed : note]
        .filter(Boolean)
        .join(" · ")}
    </p>
    {#if !results}
      <Button size="sm" type="submit" disabled={chosen.length === 0}>
        {l.vote}
      </Button>
    {/if}
    {#if results && !closed}
      <Button
        size="sm"
        variant="ghost"
        onclick={() => {
          chosen = value;
          changing = true;
          voted = false;
        }}
      >
        {l.change}
      </Button>
    {/if}
  </div>
</form>
