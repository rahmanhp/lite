<script lang="ts">
  import { ArrowDownStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Button } from "../button";
  import { calm, formatTime, LABELS, TONES, type TranscriptProps } from "./transcript";
  import Words from "./Words.svelte";

  /**
   * What was said, by whom and when. With a recording, it lights up the words as they play, scrolls along, and plays from
   * any line. Live, new lines come in at the end and words that can still change are muted.
   */
  let { ref = $bindable(null), segments, time, onSeek, labels, class: className, ...rest }: WithRef<TranscriptProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let view = $state<HTMLDivElement | null>(null);
  let following = $state(true);
  const live = $derived(time === undefined);
  const speakers = $derived([...new Set(segments.map((segment) => segment.speaker))]);
  const now = $derived(
    live ? segments[segments.length - 1] : (segments.findLast((segment) => segment.start <= (time ?? 0)) ?? segments[0]),
  );
  const length = $derived(now?.text.length);
  const scroll = (id: string | undefined) => {
    const el = view;
    const row = id === undefined ? null : el?.querySelector<HTMLElement>(`[data-segment="${CSS.escape(id)}"]`);
    if (!el || !row) return;
    const top = live ? el.scrollHeight : row.offsetTop - (el.clientHeight - row.offsetHeight) / 2;
    el.scrollTo?.({ top, behavior: calm() ? "auto" : "smooth" });
  };
  const id = $derived(now?.id);
  $effect(() => {
    void [id, length, following];
    return untrack(() => {
      if (following) scroll(id);
      // `length`: a live line grows while people talk.
      // eslint-disable-next-line react-hooks/exhaustive-deps -- scroll only reads refs
    });
  });
</script>

<div
  bind:this={ref}
  data-slot="transcript"
  class={cn("relative flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
  {...rest}
>
  <!-- Only a scroll by the reader stops following, not the one this component starts. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    bind:this={view}
    role={live ? "log" : "region"}
    aria-label={l.transcript}
    tabindex={0}
    onwheel={() => (following = false)}
    ontouchmove={() => (following = false)}
    onkeydown={(event) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) following = false;
    }}
    class="relative max-h-90 min-h-0 flex-1 overflow-y-auto p-2 focus-visible:-outline-offset-2"
  >
    {#each segments as segment, i (segment.id)}
      {@const first = segments[i - 1]?.speaker !== segment.speaker}
      {@const playing = !live && segment.id === id}
      {#snippet text()}
        <span class={cn("text-small", segment.interim || (!live && segment.start > (time ?? 0)) ? "text-fg-muted" : "text-fg")}>
          {#if playing}
            <Words {segment} time={time ?? 0} />
          {:else}
            {segment.text}
          {/if}{#if segment.interim}
            <span aria-hidden="true" class="ml-1 inline-block h-3.5 w-0.5 animate-blink bg-link align-middle"></span>
          {/if}
        </span>
      {/snippet}
      {@const row = "flex w-full gap-3 rounded-md px-2 py-1.5 text-left transition-colors"}
      {#snippet content()}
        <span class="flex min-w-0 flex-1 flex-col">
          {@render text()}
        </span>
        <span class="shrink-0 pt-0.5 text-caption text-fg-muted tabular-nums">{formatTime(segment.start)}</span>
      {/snippet}
      <div
        data-segment={segment.id}
        data-playing={playing || undefined}
        class={cn("flex animate-message-in gap-2", first && i > 0 && "mt-3")}
      >
        <span
          aria-hidden="true"
          class={cn(
            "mt-1 flex size-7 shrink-0 items-center justify-center rounded-full text-caption font-medium",
            first ? TONES[speakers.indexOf(segment.speaker) % TONES.length] : "h-0",
          )}
        >
          {#if first}
            {segment.speaker.charAt(0).toUpperCase()}
          {/if}
        </span>
        <div class="min-w-0 flex-1">
          {#if first}
            <p class="px-2 pt-1 text-caption font-medium text-fg">{segment.speaker}</p>
          {/if}
          {#if onSeek}
            <button
              type="button"
              aria-current={playing || undefined}
              title={l.play(formatTime(segment.start))}
              onclick={() => {
                onSeek(segment.start);
                following = true;
              }}
              class={cn(row, "cursor-pointer hover:bg-surface focus-visible:-outline-offset-2", playing && "bg-surface")}
            >
              {@render content()}
            </button>
          {:else}
            <div class={cn(row, playing && "bg-surface")}>{@render content()}</div>
          {/if}
        </div>
      </div>
    {/each}
  </div>
  {#if !following}
    <Button
      size="sm"
      variant="secondary"
      onclick={() => {
        following = true;
        view?.focus({ preventScroll: true });
      }}
      class="absolute bottom-3 left-1/2 -translate-x-1/2 animate-spring-in rounded-full shadow-md"
    >
      <ArrowDownStrokeIcon aria-hidden="true" />
      {l.follow}
    </Button>
  {/if}
</div>
