<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { Button } from "../button";
  import AssistantMark from "./AssistantMark.svelte";
  import { LABELS, type MessageProps } from "./message";

  /**
   * Figma `Web / Message`: one turn. People get a bubble (`muted`, radius xl, 80% wide at most) at the end side; the
   * assistant gets the full width, because replies are long and can hold lists, tables and code.
   */
  let {
    ref = $bindable(null),
    from = "assistant",
    status = "done",
    actions,
    error,
    onRetry,
    mark,
    labels,
    class: className,
    text,
    children,
    ...rest
  }: WithRef<MessageProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const writing = $derived(status === "writing");
</script>

{#if from === "user"}
  <div
    bind:this={ref}
    data-slot="message"
    data-from="user"
    class={cn("flex w-full animate-message-in justify-end motion-reduce:animate-none", className)}
    {...rest}
  >
    <div class="max-w-4/5 rounded-xl bg-muted px-3 py-2 text-small wrap-anywhere whitespace-pre-wrap text-fg">
      <span class="sr-only">{l.user}:{" "}</span>{text}{@render children?.()}
    </div>
  </div>
{:else}
  <!-- Screen readers wait for the whole reply instead of reading it word by word. -->
  <div
    bind:this={ref}
    data-slot="message"
    data-from="assistant"
    data-status={status}
    aria-busy={writing || undefined}
    class={cn("flex w-full animate-message-in gap-3 motion-reduce:animate-none", className)}
    {...rest}
  >
    {#if mark}
      <Render node={mark} />
    {:else}
      <AssistantMark />
    {/if}
    <div class="flex min-w-0 flex-1 flex-col gap-2 pt-1">
      <span class="sr-only">{l.assistant}:{" "}</span>
      {#if text !== undefined || children}
        <div
          class={cn(
            "flex flex-col gap-3 text-small wrap-anywhere text-fg",
            text !== undefined && "whitespace-pre-wrap",
            // The cursor follows the last line: after the text, or at the end of the last block.
            writing &&
              "*:last:after:ml-1.5 *:last:after:inline-block *:last:after:size-2 *:last:after:animate-pulse *:last:after:rounded-full *:last:after:bg-fg *:last:after:content-[''] motion-reduce:*:last:after:animate-none",
          )}
        >
          {#if text !== undefined}
            <p>{text}</p>
          {/if}
          {@render children?.()}
        </div>
      {/if}
      {#if status === "error"}
        <p role="alert" class="text-small text-fg"><Render node={error ?? l.error} /></p>
        {#if onRetry}
          <Button size="sm" variant="secondary" class="w-fit" onclick={onRetry}>
            {l.retry}
          </Button>
        {/if}
      {/if}
      {#if status === "done"}
        <Render node={actions} />
      {/if}
    </div>
  </div>
{/if}
