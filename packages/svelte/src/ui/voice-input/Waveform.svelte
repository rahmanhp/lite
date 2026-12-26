<script lang="ts">
  import { onMount } from "svelte";
  import { useAudioLevel } from "../audio-level";
  import { BARS, STEP } from "./voice-input";

  /** The last seconds of the voice as bars, newest on the right. Drawn outside the page state, one style change per bar. */
  let { stream, level }: { stream?: MediaStream | null; level?: number } = $props();

  let root = $state<HTMLSpanElement | null>(null);
  let now = 0;
  useAudioLevel(
    () => stream,
    (value) => {
      now = value;
    },
  );
  $effect(() => {
    if (level !== undefined) now = level;
  });
  onMount(() => {
    const levels = new Array<number>(BARS).fill(0);
    const timer = setInterval(() => {
      levels.shift();
      levels.push(now);
      const bars = root?.children;
      if (bars) levels.forEach((value, i) => ((bars[i] as HTMLElement).style.transform = `scaleY(${Math.max(0.1, value)})`));
    }, STEP);
    return () => clearInterval(timer);
  });
</script>

<span bind:this={root} aria-hidden="true" class="flex h-7 min-w-0 flex-1 items-center justify-end gap-0.5 overflow-hidden">
  {#each { length: BARS }, i}
    <span
      class="h-full w-0.5 shrink-0 rounded-full bg-link transition-transform duration-(--duration-fast)"
      style:transform="scaleY(0.1)"
      style:opacity={0.3 + (0.7 * i) / BARS}
    ></span>
  {/each}
</span>
