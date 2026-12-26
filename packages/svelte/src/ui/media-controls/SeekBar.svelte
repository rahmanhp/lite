<script lang="ts">
  import { cn } from "@/lib/cn";
  import { clock } from "../data-utils";
  import { fill } from "../input-utils";
  import type { Media } from "./media.svelte";
  import type { MediaLabels } from "./media-controls";

  /** Where the media is, as a native slider on top of a bar, or of the shape of the sound. */
  let {
    media,
    labels,
    peaks,
    onDark = false,
    class: className,
  }: { media: Media; labels: MediaLabels; peaks?: number[]; onDark?: boolean; class?: string } = $props();

  const { time, duration, buffered } = $derived(media);
  const share = $derived(duration ? time / duration : 0);
  const played = $derived(onDark ? "bg-(--liteds-white)" : "bg-primary");
</script>

<div
  class={cn(
    "group/seek relative flex min-w-0 flex-1 items-center rounded-sm has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2",
    onDark ? "has-[input:focus-visible]:outline-(--liteds-white)" : "has-[input:focus-visible]:outline-ring",
    peaks ? "h-10" : "h-5",
    className,
  )}
>
  {#if peaks}
    <span aria-hidden="true" class="flex size-full items-center gap-px">
      {#each peaks as peak, i}
        <span
          class={cn("min-w-px flex-1 rounded-full transition-colors", (i + 0.5) / peaks.length <= share ? played : "bg-line-strong")}
          style:height={`${Math.max(8, peak * 100)}%`}
        ></span>
      {/each}
    </span>
  {:else}
    <span
      aria-hidden="true"
      class={cn(
        "relative h-1 w-full overflow-hidden rounded-full transition-[height] group-hover/seek:h-1.5",
        onDark ? "bg-(--liteds-white)/30" : "bg-muted",
      )}
    >
      <span
        class={cn("absolute inset-y-0 left-0", onDark ? "bg-(--liteds-white)/40" : "bg-line-strong")}
        style:width={`${duration ? (buffered / duration) * 100 : 0}%`}
      ></span><span class={cn("absolute inset-y-0 left-0 rounded-full", played)} style:width={`${share * 100}%`}></span>
    </span>
    <span
      aria-hidden="true"
      class={cn(
        "absolute size-3 -translate-x-1/2 rounded-full opacity-0 shadow-sm transition-opacity group-hover/seek:opacity-100 group-has-[input:focus-visible]/seek:opacity-100",
        played,
      )}
      style:left={`${share * 100}%`}
    ></span>
  {/if}
  <!-- A step of the browser would be a hundredth of the file: five seconds is easier to follow. -->
  <input
    bind:value={() => Math.min(time, duration || 1), (next) => media.seek(Number(next))}
    type="range"
    min={0}
    max={duration || 1}
    step="any"
    disabled={!duration}
    aria-label={labels.seek}
    aria-valuetext={fill(labels.position, { at: clock(time), total: clock(duration) })}
    onkeydown={(event) => {
      const move = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -30, PageUp: 30 }[event.key];
      if (move === undefined) return;
      event.preventDefault();
      event.stopPropagation();
      media.skip(move);
    }}
    class="absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-default"
  />
</div>
