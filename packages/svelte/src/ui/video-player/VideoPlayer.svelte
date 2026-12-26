<script lang="ts">
  import {
    CaptionStrokeIcon,
    FullscreenEnterStrokeIcon,
    FullscreenExitStrokeIcon,
    PauseSolidIcon,
    PlaySolidIcon,
  } from "@liteds/icons-svelte";
  import { onMount, untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { clock } from "../data-utils";
  import { IconButton } from "../icon-button";
  import { SeekBar, SpeedMenu, useMedia, useOnlyOne, VolumeControl } from "../media-controls";
  import { Spinner } from "../spinner";
  import { LABELS, ON_DARK, type VideoPlayerProps } from "./video-player";

  /**
   * A video with controls on top of the picture. They fade while it plays and nothing moves, and come back with the mouse,
   * a tap or a key.
   */
  let { src, title, poster, captions = [], loop, preload = "metadata", labels, class: className, ...rest }: VideoPlayerProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  let pressed = false;
  let box = $state<HTMLDivElement | null>(null);
  let video = $state<HTMLVideoElement | null>(null);
  const media = useMedia(() => video);
  useOnlyOne(
    () => video,
    () => media.playing,
  );
  let awake = $state(true);
  let full = $state(false);
  let captioned = $state(false);
  let started = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wake = () => {
    awake = true;
    clearTimeout(timer);
    timer = setTimeout(() => (awake = false), 2500);
  };
  onMount(() => () => clearTimeout(timer));
  onMount(() => {
    const change = () => (full = document.fullscreenElement === box && box !== null);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  });
  const toggle = () => {
    pressed = !started;
    started = true;
    wake();
    media.toggle();
  };
  // The large play button goes away after the first press: the focus moves on to the one in the bar, or the keys would stop.
  $effect(() => {
    void [started];
    return untrack(() => {
      if (pressed) box?.querySelector<HTMLElement>("[data-play]")?.focus({ preventScroll: true });
      pressed = false;
    });
  });
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (box?.requestFullscreen) box.requestFullscreen().catch(() => undefined);
    // iPhones only let the video itself fill the screen.
    else (video as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null)?.webkitEnterFullscreen?.();
  };
  const toggleCaptions = () => {
    const tracks = Array.from(video?.textTracks ?? []);
    tracks.forEach((track, i) => (track.mode = !captioned && i === 0 ? "showing" : "hidden"));
    captioned = !captioned;
  };
  const onKeyDown = (event: KeyboardEvent) => {
    wake();
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Space and Enter press the button that has the focus.
    const onButton = (event.target as HTMLElement).tagName === "BUTTON" && event.key === " ";
    const keys: Record<string, () => void> = {
      " ": toggle,
      k: toggle,
      ArrowLeft: () => media.skip(-5),
      ArrowRight: () => media.skip(5),
      m: media.toggleMute,
      f: toggleFull,
      ...(captions.length > 0 && { c: toggleCaptions }),
    };
    const run = keys[event.key];
    if (!run || onButton || !box?.contains(event.target as Node)) return;
    event.preventDefault();
    run();
  };
  const hidden = $derived(media.playing && !awake);
</script>

<div
  bind:this={box}
  data-slot="video-player"
  role="group"
  aria-label={title}
  onkeydown={onKeyDown}
  onpointermove={wake}
  onfocusin={wake}
  class={cn(
    "group/video @container relative isolate aspect-16/9 w-full overflow-hidden rounded-lg bg-(--liteds-neutral-950) text-left text-(--liteds-white) [&:fullscreen]:rounded-none",
    hidden && "cursor-none",
    className,
  )}
  {...rest}
>
  <!-- svelte-ignore a11y_media_has_caption -->
  <video bind:this={video} {src} {poster} {preload} {loop} playsinline onclick={toggle} class="size-full object-contain">
    {#each captions as track (track.src)}
      <track kind="captions" src={track.src} srclang={track.language} label={track.label} />
    {/each}
  </video>{#if media.waiting && media.playing}
    <Spinner aria-hidden="true" class="pointer-events-none absolute inset-0 m-auto size-8 text-(--liteds-white)" />
  {/if}{#if !started && !media.failed}
    <button
      type="button"
      aria-label={`${l.play}: ${title}`}
      onclick={toggle}
      class="absolute inset-0 z-10 flex cursor-pointer items-center justify-center -outline-offset-4 focus-visible:outline-(--liteds-white)"
    >
      <span class="flex size-16 items-center justify-center rounded-full bg-material-scrim transition-transform hover:scale-105">
        <PlaySolidIcon aria-hidden="true" class="size-7" />
      </span>
    </button>
  {/if}{#if media.failed}
    <p role="alert" class="absolute inset-0 flex items-center justify-center p-6 text-center text-small">
      {l.error}
    </p>
  {/if}
  <div
    class={cn(
      "absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-(--liteds-neutral-950)/80 to-transparent px-3 pt-10 pb-2 transition-opacity duration-(--duration-slow) focus-within:opacity-100",
      hidden && "pointer-events-none opacity-0",
      !started && "invisible",
    )}
  >
    <SeekBar {media} labels={l} onDark />
    <div class="flex items-center gap-1">
      <IconButton data-play="" size="sm" aria-label={media.playing ? l.pause : l.play} onclick={toggle} class={ON_DARK}>
        {#if media.playing}
          <PauseSolidIcon aria-hidden="true" />
        {:else}
          <PlaySolidIcon aria-hidden="true" />
        {/if}
      </IconButton>
      <VolumeControl {media} labels={l} onDark class={ON_DARK} />
      <span class="mx-1 flex-1 truncate text-caption tabular-nums">
        {clock(media.time)} / {clock(media.duration)}
      </span>
      {#if captions.length > 0}
        <IconButton
          size="sm"
          aria-label={captioned ? l.captionsOff : l.captionsOn}
          onclick={toggleCaptions}
          class={cn(ON_DARK, captioned && "bg-(--liteds-white)/20")}
        >
          <CaptionStrokeIcon aria-hidden="true" />
        </IconButton>
      {/if}
      <!-- A menu outside the player would be behind a video that fills the screen. -->
      {#if !full}
        <SpeedMenu {media} labels={l} class={ON_DARK} />
      {/if}
      <IconButton size="sm" aria-label={full ? l.exitFullscreen : l.fullscreen} onclick={toggleFull} class={ON_DARK}>
        {#if full}
          <FullscreenExitStrokeIcon aria-hidden="true" />
        {:else}
          <FullscreenEnterStrokeIcon aria-hidden="true" />
        {/if}
      </IconButton>
    </div>
  </div>
</div>
