<script lang="ts">
  import { CheckStrokeIcon, EyedropperStrokeIcon } from "@liteds/icons-svelte";
  import { Slider as SliderPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { css } from "@/lib/css";
  import type { WithRef } from "@/lib/node";
  import { IconButton } from "../icon-button";
  import { Input } from "../input";
  import { fill } from "../input-utils";
  import { canPick, type ColorPanelProps, type EyeDropperWindow, type Hsv, LABELS, readHex, toHex, toHsv } from "./color-picker";

  /** The panel of Color Picker, to use on its own in a sidebar or a theme editor. */
  let {
    ref = $bindable(null),
    defaultValue = "#1955ff",
    onValueChange,
    presets = [],
    labels,
    class: className,
    value = $bindable(defaultValue),
    ...rest
  }: WithRef<ColorPanelProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };
  const hex = $derived(readHex(value) ?? "#000000");
  // Gray has no hue and black has no saturation: remember the last ones so the thumbs don't jump.
  let hsv = $state.raw(untrack(() => toHsv(hex)));
  let draft = $state<string | null>(null);
  $effect.pre(() => {
    if (toHex(untrack(() => hsv)) !== hex) hsv = toHsv(hex);
  });
  // Known only in the browser.
  let eyedropper = $state(false);
  $effect(() => {
    eyedropper = canPick();
  });
  const change = (next: Hsv) => {
    hsv = next;
    draft = null;
    setValue(toHex(next));
  };
  const setHex = (next: string) => {
    hsv = toHsv(next);
    setValue(next);
  };
  const onDrag = (event: PointerEvent & { currentTarget: HTMLDivElement }) => {
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture?.(event.pointerId);
    else if (!event.currentTarget.hasPointerCapture?.(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const share = (at: number, size: number) => Math.min(1, Math.max(0, size ? at / size : 0));
    change({ ...hsv, s: share(event.clientX - box.left, box.width), v: 1 - share(event.clientY - box.top, box.height) });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const by = event.shiftKey ? 0.1 : 0.01;
    const move = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, by], ArrowDown: [0, -by] }[event.key];
    if (!move) return;
    event.preventDefault();
    const keep = (n: number) => Math.min(1, Math.max(0, Math.round(n * 100) / 100));
    change({ ...hsv, s: keep(hsv.s + move[0]), v: keep(hsv.v + move[1]) });
  };
  const pick = async () => {
    const Dropper = (window as EyeDropperWindow).EyeDropper;
    if (!Dropper) return;
    try {
      const picked = readHex((await new Dropper().open()).sRGBHex);
      if (picked) setHex(picked);
    } catch {
      // Escape closes the eyedropper: nothing changes.
    }
  };
  const saturation = $derived(Math.round(hsv.s * 100));
  const brightness = $derived(Math.round(hsv.v * 100));
  const thumb =
    "block size-4.5 rounded-full border-2 border-(--liteds-white) shadow-md outline-1 outline-fg/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
</script>

<div bind:this={ref} data-slot="color-panel" class={cn("flex w-60 flex-col gap-3", className)} {...rest}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    onpointerdown={onDrag}
    onpointermove={onDrag}
    style:background-color={`hsl(${hsv.h} 100% 50%)`}
    style:background-image="linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)"
    class="relative h-36 cursor-crosshair touch-none rounded-md"
  >
    <div
      role="slider"
      tabindex={0}
      aria-label={l.area}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={saturation}
      aria-valuetext={fill(l.areaValue, { saturation, brightness })}
      onkeydown={onKeyDown}
      style:left={`${hsv.s * 100}%`}
      style:top={`${(1 - hsv.v) * 100}%`}
      style:background-color={hex}
      class={cn(thumb, "absolute -translate-1/2")}
    ></div>
  </div>
  <SliderPrimitive.Root
    type="multiple"
    value={[Math.round(hsv.h)]}
    max={359}
    onValueChange={(next) => next[0] !== Math.round(hsv.h) && change({ ...hsv, h: next[0] })}
    class="relative flex h-4.5 touch-none items-center select-none"
  >
    <span
      style:background-image="linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)"
      class="h-3 w-full cursor-pointer rounded-full"
    ></span>
    <SliderPrimitive.Thumb
      index={0}
      aria-label={l.hue}
      style={css({ backgroundColor: `hsl(${hsv.h} 100% 50%)` })}
      class={cn(thumb, "cursor-grab active:cursor-grabbing")}
    />
  </SliderPrimitive.Root>
  <div class="flex gap-2">
    <Input
      size="sm"
      aria-label={l.hex}
      spellcheck={false}
      autocomplete="off"
      value={draft ?? hex.toUpperCase()}
      oninput={(event) => {
        draft = event.currentTarget.value;
        const next = readHex(event.currentTarget.value);
        // Three letters can be the start of six: wait for the blur before reading them as a short code.
        if (next && event.currentTarget.value.replace("#", "").trim().length === 6) setHex(next);
      }}
      onblur={() => {
        const next = draft === null ? null : readHex(draft);
        if (next) setHex(next);
        draft = null;
      }}
      onkeydown={(event) => {
        const next = draft === null ? null : readHex(draft);
        if (event.key !== "Enter" || !next) return;
        event.preventDefault();
        setHex(next);
        draft = null;
      }}
      class="font-mono"
    >
      {#snippet leadingIcon()}
        <span style:background-color={hex} class="size-4 rounded-sm border border-line"></span>
      {/snippet}
    </Input>
    {#if eyedropper}
      <IconButton size="sm" variant="secondary" aria-label={l.pick} onclick={pick}>
        <EyedropperStrokeIcon />
      </IconButton>
    {/if}
  </div>
  {#if presets.length > 0}
    <div role="group" aria-label={l.presets} class="flex flex-wrap gap-1.5">
      {#each presets as preset (preset)}
        {@const on = readHex(preset) === hex}
        <button
          type="button"
          aria-label={preset}
          aria-pressed={on}
          onclick={() => setHex(readHex(preset) ?? hex)}
          style:background-color={preset}
          class="flex size-6 cursor-pointer items-center justify-center rounded-sm border border-fg/15 transition-transform hover:scale-110"
        >
          {#if on}
            <CheckStrokeIcon
              aria-hidden="true"
              class={cn(
                "size-3.5 animate-spring-in",
                toHsv(hex).v > 0.7 && toHsv(hex).s < 0.5 ? "text-(--liteds-neutral-950)" : "text-(--liteds-white)",
              )}
            />
          {/if}
        </button>
      {/each}
    </div>
  {/if}
</div>
