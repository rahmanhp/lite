<script lang="ts">
  import {
    ArrowClockwiseStrokeIcon,
    ArrowCounterClockwiseStrokeIcon,
    MusicNoteStrokeIcon,
    PauseSolidIcon,
    PlaySolidIcon,
  } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { clock } from "../data-utils";
  import { IconButton } from "../icon-button";
  import { fill } from "../input-utils";
  import { MEDIA_LABELS, SeekBar, SpeedMenu, useMedia, useOnlyOne, VolumeControl } from "../media-controls";
  import { type AudioPlayerProps, SKIP } from "./audio-player";

  /** Plays a sound file: an episode, a song or a voice message. Starting one stops the others on the page. */
  let {
    ref = $bindable(null),
    src,
    title,
    artist,
    cover,
    peaks,
    size = "default",
    preload = "metadata",
    labels,
    class: className,
    ...rest
  }: WithRef<AudioPlayerProps, "div"> = $props();

  const l = $derived({ ...MEDIA_LABELS, ...labels });
  let audio = $state<HTMLAudioElement | null>(null);
  const media = useMedia(() => audio);
  useOnlyOne(
    () => audio,
    () => media.playing,
  );
  const compact = $derived(size === "compact");
</script>

{#snippet play()}
  <IconButton
    variant="primary"
    size={compact ? "md" : "lg"}
    aria-label={media.playing ? l.pause : l.play}
    disabled={media.failed}
    onclick={media.toggle}
    class="rounded-full"
  >
    {#if media.playing}
      <PauseSolidIcon aria-hidden="true" />
    {:else}
      <PlaySolidIcon aria-hidden="true" />
    {/if}
  </IconButton>
{/snippet}

{#snippet time(value: number)}
  <span class="shrink-0 text-caption text-fg-muted tabular-nums">{clock(value)}</span>
{/snippet}

<div
  bind:this={ref}
  data-slot="audio-player"
  role="group"
  aria-label={title}
  class={cn("@container w-full rounded-lg border border-line bg-bg text-left", compact ? "p-2 pr-3" : "p-4", className)}
  {...rest}
>
  <audio bind:this={audio} {src} {preload}></audio>{#if compact}
    <div class="flex items-center gap-3">
      {@render play()}
      <SeekBar {media} labels={l} {peaks} class={peaks && "h-8"} />
      {@render time(media.time > 0 ? media.time : media.duration)}
    </div>
  {:else}
    <div class="flex flex-col gap-3">
      <div class="flex items-center gap-3">
        <span
          class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary-subtle text-link [&_img]:size-full [&_img]:object-cover [&>svg]:size-5"
        >
          {#if cover}
            <Render node={cover} />
          {:else}
            <MusicNoteStrokeIcon aria-hidden="true" />
          {/if}
        </span>
        <span class="flex min-w-0 flex-1 flex-col">
          <span class="truncate text-small font-semibold text-fg">{title}</span>
          {#if artist}
            <span class="truncate text-caption text-fg-muted">{artist}</span>
          {/if}
        </span>
      </div>
      <div class="flex items-center gap-3">
        {@render time(media.time)}
        <SeekBar {media} labels={l} {peaks} />
        {@render time(media.duration)}
      </div>
      <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <VolumeControl {media} labels={l} />
        <div class="flex items-center gap-2">
          <IconButton aria-label={fill(l.back, { seconds: SKIP })} onclick={() => media.skip(-SKIP)}>
            <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
          </IconButton>
          {@render play()}
          <IconButton aria-label={fill(l.forward, { seconds: SKIP })} onclick={() => media.skip(SKIP)}>
            <ArrowClockwiseStrokeIcon aria-hidden="true" />
          </IconButton>
        </div>
        <SpeedMenu {media} labels={l} class="justify-self-end" />
      </div>
    </div>
  {/if}{#if media.failed}
    <p role="alert" class="mt-2 text-caption text-danger">{l.error}</p>
  {/if}
</div>
