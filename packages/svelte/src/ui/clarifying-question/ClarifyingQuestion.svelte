<script lang="ts">
  import { CheckStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { Button } from "../button";
  import { type ClarifyingQuestionProps, LABELS } from "./clarifying-question";

  /**
   * Figma `Web / Clarifying Question`: a question with ready answers, as radio buttons or checkboxes in 36px rows. The
   * number keys pick an answer while the group has focus and Enter sends it; then only the answer stays.
   */
  let {
    question,
    answers,
    multiple = false,
    answer,
    onSend,
    onSkip,
    labels,
    class: className,
    ...rest
  }: ClarifyingQuestionProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  let form = $state<HTMLFormElement | null>(null);
  let chosen = $state.raw<string[]>([]);
  let given = $state.raw<string[] | null>(null);
  const final = $derived(answer ?? given);
  const done = $derived(final !== null);
  // The answers go away once one is sent: keep the focus on the card instead of losing it.
  $effect(() => {
    if (given) form?.focus({ preventScroll: true });
  });
  const pick = (value: string) =>
    (chosen = ((now) => {
      if (!multiple) return [value];
      return now.includes(value) ? now.filter((v) => v !== value) : answers.filter((v) => v === value || now.includes(v));
    })(chosen));
  const send = () => {
    if (done || chosen.length === 0) return;
    given = chosen;
    onSend?.(chosen);
  };
  const onKeyDown = (event: KeyboardEvent & { currentTarget: HTMLElement }) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Enter") {
      event.preventDefault();
      send();
      return;
    }
    const index = Number(event.key) - 1;
    if (!/^[1-9]$/.test(event.key) || index >= answers.length) return;
    event.preventDefault();
    pick(answers[index]);
    event.currentTarget.querySelectorAll("input")[index]?.focus();
  };
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<form
  bind:this={form}
  data-slot="clarifying-question"
  tabindex={-1}
  aria-labelledby={`${id}-question`}
  onsubmit={(event) => {
    event.preventDefault();
    send();
  }}
  class={cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4", className)}
  {...rest}
>
  <p id={`${id}-question`} class="text-small font-medium text-fg">{question}</p>
  {#if final}
    <p class="flex items-center gap-2 text-small text-fg-muted">
      {#if final.length > 0}
        <CheckStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-success" />
      {/if}
      {final.length > 0 ? final.join(", ") : l.skipped}
    </p>
  {:else}
    <div role={multiple ? "group" : "radiogroup"} aria-labelledby={`${id}-question`} onkeydown={onKeyDown} class="flex flex-col gap-1.5">
      {#each answers as text, i (text)}
        {@const on = chosen.includes(text)}
        <label
          class={cn(
            "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md border px-2.5 py-1.5 text-small text-fg transition-colors duration-(--duration-fast) has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
            on ? "border-primary bg-primary-subtle" : "border-line hover:bg-muted",
          )}
        >
          <input
            type={multiple ? "checkbox" : "radio"}
            name={`${id}-answer`}
            value={text}
            checked={on}
            onchange={() => pick(text)}
            class="sr-only"
          />
          <span
            aria-hidden="true"
            class={cn(
              "flex size-4.5 shrink-0 items-center justify-center rounded-sm text-caption text-fg-muted tabular-nums",
              on ? "bg-bg" : "bg-muted",
            )}
          >
            {i + 1}
          </span>
          <span class="min-w-0 flex-1">
            {text}
          </span>
          {#if on}
            <CheckStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-link" />
          {/if}
        </label>
      {/each}
    </div>
    <div class={cn("flex gap-2", onSkip ? "justify-between" : "justify-end")}>
      {#if onSkip}
        <Button
          size="sm"
          variant="ghost"
          onclick={() => {
            given = [];
            onSkip();
          }}
        >
          {l.skip}
        </Button>
      {/if}
      <Button size="sm" type="submit" disabled={chosen.length === 0}>
        {l.send}
      </Button>
    </div>
  {/if}
</form>
