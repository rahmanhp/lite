<script lang="ts">
  import { ArrowClockwiseStrokeIcon, CheckStrokeIcon, CopyStrokeIcon, ThumbDownStrokeIcon, ThumbUpStrokeIcon } from "@liteds/icons-svelte";
  import { Toolbar } from "bits-ui";
  import { cn } from "@/lib/cn";
  import { TooltipProvider } from "../tooltip";
  import Action from "./Action.svelte";
  import { LABELS, type MessageActionsProps, type MessageRating } from "./message-actions";

  /**
   * Figma `Web / Message Actions`: copy, rate or retry a reply. 32px ghost buttons in a toolbar: Tab reaches the row
   * once and the arrow keys move inside it. The chosen rating is `link` on `primary-subtle`.
   */
  let {
    text,
    onRatingChange,
    onRetry,
    labels,
    class: className,
    rating = $bindable(null),
    children,
    ...rest
  }: MessageActionsProps = $props();

  const setRating = (next: MessageRating) => {
    rating = next;
    onRatingChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  let copied = $state(false);
  $effect(() => {
    if (!copied) return;
    const timer = setTimeout(() => (copied = false), 2000);
    return () => clearTimeout(timer);
  });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text ?? "");
      copied = true;
    } catch {
      // The browser refused the clipboard: say nothing rather than a false "Copied".
    }
  };
  const chosen = "bg-primary-subtle text-link hover:bg-primary-subtle hover:text-link";
</script>

<TooltipProvider>
  <Toolbar.Root data-slot="message-actions" aria-label={l.actions} class={cn("flex w-fit items-center gap-0.5", className)} {...rest}>
    {#if text !== undefined}
      <Action label={copied ? l.copied : l.copy} hold={copied} onclick={copy} class={cn(copied && "text-success hover:text-success")}>
        {#if copied}
          <CheckStrokeIcon />
        {:else}
          <CopyStrokeIcon />
        {/if}
      </Action>
    {/if}
    {#if onRatingChange}
      <Action
        label={l.good}
        aria-pressed={rating === "good"}
        onclick={() => setRating(rating === "good" ? null : "good")}
        class={cn(rating === "good" && chosen)}
      >
        <ThumbUpStrokeIcon />
      </Action>
      <Action
        label={l.bad}
        aria-pressed={rating === "bad"}
        onclick={() => setRating(rating === "bad" ? null : "bad")}
        class={cn(rating === "bad" && chosen)}
      >
        <ThumbDownStrokeIcon />
      </Action>
    {/if}
    {#if onRetry}
      <Action label={l.retry} onclick={onRetry}>
        <ArrowClockwiseStrokeIcon />
      </Action>
    {/if}
    {@render children?.()}
    <span role="status" class="sr-only">{copied ? l.copied : ""}</span>
  </Toolbar.Root>
</TooltipProvider>
