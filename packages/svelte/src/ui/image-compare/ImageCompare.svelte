<script lang="ts">
  import { CaretLeftRightStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { fill } from "../input-utils";
  import { type ImageCompareProps, LABELS, LAYER, TAG } from "./image-compare";

  /** Two versions of one picture on top of each other, with a line people drag to see more of one or the other. */
  let {
    ref = $bindable(null),
    before,
    after,
    defaultPosition = 50,
    tags = true,
    labels,
    class: className,
    ...rest
  }: WithRef<ImageCompareProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let at = $state(untrack(() => defaultPosition));
</script>

<div
  bind:this={ref}
  data-slot="image-compare"
  class={cn(
    "relative aspect-16/9 w-full overflow-hidden rounded-lg bg-muted select-none has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
    className,
  )}
  {...rest}
>
  <div class={LAYER}><Render node={after} /></div>
  <div class={LAYER} style:clip-path={`inset(0 ${100 - at}% 0 0)`}><Render node={before} /></div>
  {#if tags}
    <div aria-hidden="true">
      <span class={cn(TAG, "left-3", at < 15 && "opacity-0")}>{l.before}</span><span class={cn(TAG, "right-3", at > 85 && "opacity-0")}>
        {l.after}
      </span>
    </div>
  {/if}<span aria-hidden="true" class="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-(--liteds-white) shadow-md" style:left={`${at}%`}>
    <span
      class="absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full bg-(--liteds-white) text-(--liteds-neutral-900) shadow-md"
    >
      <CaretLeftRightStrokeIcon class="size-4.5" />
    </span>
  </span><!-- A native slider over the whole picture: mouse, touch and keys work, and a finger can still scroll the page. --><input
    bind:value={() => at, (next) => (at = Number(next))}
    type="range"
    min={0}
    max={100}
    step={1}
    aria-label={l.slider}
    aria-valuetext={fill(l.value, { value: at, before: l.before })}
    class="absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:size-0 [&::-webkit-slider-thumb]:size-px [&::-webkit-slider-thumb]:appearance-none"
  />
</div>
