<script lang="ts">
  import { Spring } from "svelte/motion";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { useAudioLevel } from "../audio-level";
  import { useCalm } from "../effect-utils";
  import { CLOUDS, LABELS, SIZES, TURN, type VoiceOrbProps } from "./voice-orb";

  /**
   * The face of a voice conversation: a ball of slowly turning color. It breathes when it is ready, swells with the voice
   * while it listens or speaks, and turns fast while it thinks. With reduced motion it stands still and only the words
   * change.
   */
  let {
    ref = $bindable(null),
    status = "idle",
    size = "md",
    stream,
    level = 0,
    showLabel = false,
    labels,
    class: className,
    ...rest
  }: WithRef<VoiceOrbProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const calm = useCalm();
  const still = $derived(calm.current);
  const loud = new Spring(0, { stiffness: 0.15, damping: 0.6 });
  const active = $derived(status === "listening" || status === "speaking");
  useAudioLevel(
    () => (active && !still ? stream : null),
    (value) => {
      loud.target = value;
    },
  );
  $effect(() => {
    if (!stream) loud.target = active && !still ? level : 0;
  });
  const between = (from: number, to: number) => from + (to - from) * loud.current;

  /** Turns for as long as it is there. A new state only changes the speed, so the color goes on from where it is. */
  const turn = (speed: number) => (element: HTMLElement) => {
    if (still) return;
    const spin = element.animate({ rotate: ["0deg", speed > 0 ? "360deg" : "-360deg"] }, { duration: 1000, iterations: Infinity });
    $effect(() => {
      spin.playbackRate = Math.abs(speed) / TURN[status];
    });
    return () => spin.cancel();
  };
  const breathe = (element: HTMLElement) => {
    if (still || status !== "idle") return;
    const breath = element.animate({ scale: [1, 1.04, 1] }, { duration: 4000, iterations: Infinity, easing: "ease-in-out" });
    return () => breath.cancel();
  };
</script>

<div bind:this={ref} data-slot="voice-orb" data-status={status} class={cn("inline-flex flex-col items-center gap-5", className)} {...rest}>
  <span aria-hidden="true" class={cn("relative m-[12%] flex shrink-0", SIZES[size])}>
    <span style:scale={between(1, 1.5)} style:opacity={between(0.12, 0.32)} class="absolute inset-0 rounded-full bg-primary"></span>
    <span
      {@attach breathe}
      style:scale={!still && status === "thinking" ? 0.92 : 1}
      class="relative size-full transition-[scale] duration-(--duration-spring-snappy) ease-spring-snappy"
    >
      <span style:scale={between(1, 1.14)} class="relative block size-full overflow-hidden rounded-full bg-(--liteds-blue-500) shadow-lg">
        {#each CLOUDS as [color, place, speed] (color)}
          <span {@attach turn(speed)} class="absolute inset-0">
            <span
              class={cn(
                "absolute rounded-full opacity-90 blur-[0.75rem]",
                size === "lg" && "blur-[1.25rem]",
                size === "sm" && "blur-[0.375rem]",
                color,
                place,
              )}
            ></span>
          </span>
        {/each}
        <!-- Light from above, and a soft edge. -->
        <span
          class="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_22%,rgb(255_255_255/0.55),transparent_45%)] shadow-[inset_0_-0.5rem_1.25rem_rgb(255_255_255/0.25)]"
        ></span>
      </span>
    </span>
  </span>
  <span role="status" class={cn("text-small font-medium text-fg-muted", !showLabel && "sr-only")}>{l[status]}</span>
</div>
