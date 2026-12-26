<script lang="ts">
  import { CheckStrokeIcon, ListCheckStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import { Button } from "../button";
  import { LABELS, type PlanProps } from "./plan";

  /**
   * What the assistant wants to do, before it does it. Numbered steps on one line, which come in one by one while the
   * plan is written; Start and Edit plan at the end. After Start the card stays as a record, without the buttons.
   */
  let { title, summary, steps, status = "ready", note, onStart, onEdit, labels, class: className, ...rest }: PlanProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  let root = $state<HTMLElement | null>(null);
  let started = false;
  const writing = $derived(status === "writing");
  // Start goes away after the press: keep the focus on the card instead of losing it.
  $effect(() => {
    if (status === "approved" && started) root?.focus({ preventScroll: true });
    started = false;
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<section
  bind:this={root}
  data-slot="plan"
  data-status={status}
  tabindex={-1}
  aria-labelledby={`${id}-title`}
  aria-busy={writing || undefined}
  class={cn("flex w-full flex-col rounded-lg border border-line bg-bg text-left", className)}
  {...rest}
>
  <header class="flex gap-3 p-4 pb-0">
    <span
      aria-hidden="true"
      class={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-md transition-colors [&_svg]:size-4",
        status === "approved" ? "bg-success-subtle text-success" : "bg-primary-subtle text-link",
      )}
    >
      {#if status === "approved"}
        <CheckStrokeIcon class="animate-spring-in" />
      {:else}
        <ListCheckStrokeIcon />
      {/if}
    </span>
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <p id={`${id}-title`} class="flex min-h-8 items-center text-small font-medium text-fg">
        {title}
      </p>
      {#if summary}
        <p class="text-small text-fg-muted"><Render node={summary} /></p>
      {/if}
    </div>
  </header>
  <ol role="list" class="flex flex-col p-4">
    {#each steps as step, i (step.id)}
      <li class="group relative flex animate-message-in gap-3 pb-4 last:pb-0">
        <!-- The line from this number to the next one. -->
        <span aria-hidden="true" class="absolute top-7 bottom-1 left-4 w-px -translate-x-1/2 bg-line group-last:hidden"></span>
        <span
          aria-hidden="true"
          class="mx-1 flex size-6 shrink-0 items-center justify-center rounded-full border border-line bg-bg text-caption font-medium text-fg-muted tabular-nums"
        >
          {i + 1}
        </span>
        <span class="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
          <span class="text-small text-fg">{step.title}</span>
          {#if step.details}
            <span class="text-caption text-fg-muted"><Render node={step.details} /></span>
          {/if}
        </span>
      </li>
    {/each}
    {#if writing}
      <li aria-hidden="true" class="flex items-center gap-3">
        <span class="mx-1 size-6 shrink-0 animate-pulse rounded-full bg-muted"></span>
        <span class="h-3 w-2/5 animate-pulse rounded-full bg-muted"></span>
      </li>
    {/if}
  </ol>
  {#if status === "ready" && (onStart || onEdit)}
    <footer class="flex flex-wrap items-center justify-end gap-2 border-t border-line px-4 py-3">
      {#if note}
        <span class="mr-auto text-caption text-fg-muted"><Render node={note} /></span>
      {/if}
      {#if onEdit}
        <Button size="sm" variant="ghost" onclick={onEdit}>
          {l.edit}
        </Button>
      {/if}
      {#if onStart}
        <Button
          size="sm"
          onclick={() => {
            started = true;
            onStart();
          }}
        >
          {l.start}
        </Button>
      {/if}
    </footer>
  {/if}
  <span role="status" class="sr-only">{l[status]}</span>
</section>
