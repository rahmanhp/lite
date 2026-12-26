<script lang="ts">
  import { cn } from "@/lib/cn";
  import { Button } from "../button";
  import { type ApprovalProps, LABELS, TILES } from "./approval";

  /**
   * Figma `Web / Approval`: a yes or no before the assistant does something that matters. The card stays in the
   * conversation and never takes the focus when it appears; after the answer it says what was chosen.
   */
  let {
    title,
    details,
    status = "waiting",
    result,
    onAllow,
    onDeny,
    allowAlways = true,
    labels,
    class: className,
    ...rest
  }: ApprovalProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  let card = $state<HTMLDivElement | null>(null);
  let answered = false;
  const waiting = $derived(status === "waiting");
  // The buttons go away after an answer: keep the focus on the card instead of losing it.
  $effect(() => {
    if (!waiting && answered) card?.focus({ preventScroll: true });
    answered = false;
  });
  const answer = (run?: () => void) => () => {
    answered = true;
    run?.();
  };
  const [tile, Icon] = $derived(TILES[status]);
  const line = $derived(waiting ? details : (result ?? l[status === "denied" ? "denied" : "approved"]));
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  bind:this={card}
  data-slot="approval"
  data-status={status}
  role="group"
  tabindex={-1}
  aria-labelledby={`${id}-title`}
  aria-describedby={line ? `${id}-details` : undefined}
  class={cn("flex w-full flex-col gap-3 rounded-lg border border-line bg-bg p-4", className)}
  {...rest}
>
  <div class={cn("flex gap-3", waiting ? "items-start" : "items-center")}>
    <span
      aria-hidden="true"
      class={cn("flex size-8 shrink-0 items-center justify-center rounded-md transition-colors [&_svg]:size-4", tile)}
    >
      <Icon />
    </span>
    <div aria-live="polite" class="flex min-w-0 flex-1 flex-col gap-0.5">
      <p id={`${id}-title`} class="text-small font-medium text-fg">{title}</p>
      {#if line}
        <p id={`${id}-details`} class="text-caption text-fg-muted">{line}</p>
      {/if}
    </div>
  </div>
  {#if waiting}
    <div class="flex flex-wrap justify-end gap-2">
      <Button size="sm" variant="ghost" onclick={answer(onDeny)}>
        {l.deny}
      </Button>
      {#if allowAlways}
        <Button size="sm" variant="secondary" onclick={answer(() => onAllow?.("always"))}>
          {l.always}
        </Button>
      {/if}
      <Button size="sm" onclick={answer(() => onAllow?.("once"))}>
        {l.once}
      </Button>
    </div>
  {/if}
</div>
