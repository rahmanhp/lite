<script lang="ts">
  import { MagnifyingMinusStrokeIcon, MagnifyingPlusStrokeIcon } from "@liteds/icons-svelte";
  import { onMount } from "svelte";
  import { cn } from "@/lib/cn";
  import { css } from "@/lib/css";
  import type { WithRef } from "@/lib/node";
  import { Slider } from "../slider";
  import { areaOf, type ImageCropperProps, LABELS, type View } from "./image-cropper";

  /**
   * Chooses the part of a picture to use. The frame stays and the picture moves under it: drag it, zoom with the slider,
   * the wheel or two fingers. The picture always fills the frame.
   */
  let {
    ref = $bindable(null),
    src,
    aspect = 1,
    round = false,
    maxZoom = 4,
    onCropChange,
    labels,
    class: className,
    ...rest
  }: WithRef<ImageCropperProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let size = $state.raw<{ width: number; height: number } | null>(null);
  let view = $state.raw<View>({ x: 0.5, y: 0.5, zoom: 1 });
  let moving = $state(false);
  let stage = $state<HTMLDivElement | null>(null);
  let frame = $state<HTMLDivElement | null>(null);
  let picture = $state<HTMLImageElement | null>(null);
  let fingers = new Map<number, { x: number; y: number }>();
  const area = $derived(size && areaOf(size, aspect, view));
  // svelte-ignore state_referenced_locally
  let report = onCropChange;
  $effect(() => {
    report = onCropChange;
  });
  $effect(() => {
    if (size) report?.(areaOf(size, aspect, view));
  });
  // A picture that came with the page may have loaded before React was ready.
  const load = () => {
    const image = picture;
    if (image?.naturalWidth) size = { width: image.naturalWidth, height: image.naturalHeight };
  };
  onMount(() => {
    if (picture?.complete) load();
  });
  const zoomTo = (zoom: number) => (view = { ...view, zoom: Math.max(1, Math.min(maxZoom, zoom)) });
  /** Moves the picture by pixels on the screen. */
  const move = (dx: number, dy: number) => {
    const width = frame?.offsetWidth;
    if (!size || !width) return;
    view = ((now) => {
      const from = areaOf(size, aspect, now);
      const scale = from.width / width;
      const next = areaOf(size, aspect, {
        ...now,
        x: (from.x + from.width / 2 - dx * scale) / size.width,
        y: (from.y + from.height / 2 - dy * scale) / size.height,
      });
      return { ...now, x: (next.x + next.width / 2) / size.width, y: (next.y + next.height / 2) / size.height };
    })(view);
  };
  // React listens to the wheel passively, so the page would scroll as well.
  $effect(() => {
    const element = stage;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      view = { ...view, zoom: Math.max(1, Math.min(maxZoom, view.zoom * Math.exp(-event.deltaY / 400))) };
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  });
  const onPointerDown = (event: PointerEvent & { currentTarget: HTMLDivElement }) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    moving = true;
  };
  const onPointerMove = (event: PointerEvent & { currentTarget: HTMLDivElement }) => {
    const before = fingers.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    const other = [...fingers].find(([id]) => id !== event.pointerId)?.[1];
    fingers.set(event.pointerId, now);
    if (!other) return move(now.x - before.x, now.y - before.y);
    const apart = (point: { x: number; y: number }) => Math.hypot(point.x - other.x, point.y - other.y) || 1;
    zoomTo((view.zoom * apart(now)) / apart(before));
  };
  const onPointerUp = (event: PointerEvent & { currentTarget: HTMLDivElement }) => {
    fingers.delete(event.pointerId);
    moving = fingers.size > 0;
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 40 : 10;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => move(-step, 0),
      ArrowRight: () => move(step, 0),
      ArrowUp: () => move(0, -step),
      ArrowDown: () => move(0, step),
      "+": () => zoomTo(view.zoom + 0.1),
      "=": () => zoomTo(view.zoom + 0.1),
      "-": () => zoomTo(view.zoom - 0.1),
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    keys[event.key]();
  };
</script>

<div bind:this={ref} data-slot="image-cropper" class={cn("flex w-full flex-col gap-4", className)} {...rest}>
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
  <div
    bind:this={stage}
    role="group"
    aria-label={l.picture}
    tabindex={0}
    onpointerdown={onPointerDown}
    onpointermove={onPointerMove}
    onpointerup={onPointerUp}
    onpointercancel={onPointerUp}
    onkeydown={onKeyDown}
    class={cn(
      "relative flex h-72 touch-none items-center justify-center overflow-hidden rounded-lg border border-line bg-muted p-6 select-none",
      moving ? "cursor-grabbing" : "cursor-grab",
    )}
  >
    <div bind:this={frame} class="relative" style:aspect-ratio={aspect} style:width={`min(100%, calc(15rem * ${aspect}))`}>
      <!-- eslint-disable-next-line @next/next/no-img-element -- the picture people just chose, often a blob: address --><img
        bind:this={picture}
        {src}
        alt=""
        draggable={false}
        onload={load}
        class={cn("absolute max-w-none", !area && "invisible")}
        style={area && size
          ? css({
              width: `${(size.width / area.width) * 100}%`,
              height: `${(size.height / area.height) * 100}%`,
              left: `${(-area.x / area.width) * 100}%`,
              top: `${(-area.y / area.height) * 100}%`,
            })
          : undefined}
      />
      <div
        aria-hidden="true"
        class={cn(
          "absolute inset-0 grid grid-cols-3 overflow-hidden shadow-[0_0_0_200vmax_var(--color-material-scrim)] outline-2 outline-primary-fg",
          round ? "rounded-full" : "rounded-sm",
        )}
      >
        <!-- Lines in thirds while the picture moves, to line things up. -->
        {#each { length: 9 }, i}
          <span
            class={cn(
              "border-primary-fg/60 transition-opacity",
              i % 3 < 2 && "border-r",
              i < 6 && "border-b",
              moving ? "opacity-100" : "opacity-0",
            )}
          ></span>
        {/each}
      </div>
    </div>
  </div>
  <div class="flex items-center gap-3 text-fg-muted">
    <MagnifyingMinusStrokeIcon aria-hidden="true" class="size-4 shrink-0" />
    <Slider thumbLabels={[l.zoom]} min={1} max={maxZoom} step={0.01} value={[view.zoom]} onValueChange={([zoom]) => zoomTo(zoom)} />
    <MagnifyingPlusStrokeIcon aria-hidden="true" class="size-4 shrink-0" />
  </div>
</div>
