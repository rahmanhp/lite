<script lang="ts">
  import {
    CancelStrokeIcon,
    ChevronLeftStrokeIcon,
    ChevronRightStrokeIcon,
    MagnifyingMinusStrokeIcon,
    MagnifyingPlusStrokeIcon,
  } from "@liteds/icons-svelte";
  import { Dialog as DialogPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { iconButtonVariants } from "../icon-button";
  import { fill } from "../input-utils";
  import { LABELS, type LightboxProps, SWIPE } from "./lightbox";

  /**
   * Pictures over the whole window. The arrow keys or a swipe turn to the next one, a double press zooms in, and Escape
   * goes back to the page.
   */
  let {
    ref = $bindable(null),
    images,
    onIndexChange,
    thumbnails = true,
    labels,
    index = $bindable(),
    ...rest
  }: WithRef<LightboxProps> = $props();

  const setIndex = (next: number | null) => {
    index = next;
    onIndexChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  let zoom = $state(false);
  // Where the zoomed picture sits, in pixels from the middle, and how far a swipe has gone.
  let offset = $state.raw({ x: 0, y: 0 });
  let dragging = $state(false);
  let start = { x: 0, y: 0, from: { x: 0, y: 0 } };
  let opener = $state<HTMLElement | null>(null);
  // The last picture stays while the viewer fades out.
  let last = $state(untrack(() => index ?? 0));
  $effect.pre(() => {
    if (typeof index === "number") last = index;
  });
  const at = $derived(Math.min(index ?? last, images.length - 1));
  const image = $derived(images[at]);
  const many = $derived(images.length > 1);
  const reset = () => {
    zoom = false;
    offset = { x: 0, y: 0 };
  };
  const show = (next: number) => {
    reset();
    setIndex((next + images.length) % images.length);
  };
  const toggleZoom = () => {
    offset = { x: 0, y: 0 };
    zoom = !zoom;
  };
  const close = () => {
    reset();
    setIndex(null);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (many && event.key === "ArrowRight") show(at + 1);
    else if (many && event.key === "ArrowLeft") show(at - 1);
    else if (event.key === "+" || event.key === "=") zoom = true;
    else if (event.key === "-") reset();
  };
  const onPointerDown = (event: PointerEvent & { currentTarget: HTMLElement }) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    start = { x: event.clientX, y: event.clientY, from: offset };
    dragging = true;
  };
  const onPointerMove = (event: PointerEvent & { currentTarget: HTMLElement }) => {
    if (!dragging) return;
    const { x, y, from } = start;
    const box = event.currentTarget.getBoundingClientRect();
    const limit = (value: number, size: number) => Math.max(-size / 2, Math.min(size / 2, value));
    if (zoom) offset = { x: limit(from.x + event.clientX - x, box.width), y: limit(from.y + event.clientY - y, box.height) };
    else if (many) offset = { x: event.clientX - x, y: 0 };
  };
  const onPointerUp = () => {
    if (!dragging) return;
    dragging = false;
    if (zoom) return;
    if (offset.x > SWIPE) show(at - 1);
    else if (offset.x < -SWIPE) show(at + 1);
    else offset = { x: 0, y: 0 };
  };
  const arrow = cn(
    iconButtonVariants({ variant: "secondary", size: "lg" }),
    "absolute top-1/2 z-10 -translate-y-1/2 rounded-full shadow-md max-sm:hidden",
  );
</script>

{#if !!image}
  <DialogPrimitive.Root open={index !== null} onOpenChange={(open) => !open && close()}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Content
        bind:ref
        data-slot="lightbox"
        aria-describedby={undefined}
        onkeydown={onKeyDown}
        onOpenAutoFocus={() => {
          opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener?.focus();
        }}
        class="fixed inset-0 z-50 flex flex-col bg-bg text-fg outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in"
        {...rest}
      >
        <div class="flex h-14 shrink-0 items-center gap-1 px-3 sm:px-4">
          <DialogPrimitive.Title class="sr-only">
            {#snippet child({ props })}
              <h2 {...props} role={undefined} aria-level={undefined}>{l.viewer}</h2>
            {/snippet}
          </DialogPrimitive.Title>
          <p aria-live="polite" class="flex-1 text-small text-fg-muted tabular-nums">
            {#if many}
              {fill(l.counter, { index: at + 1, total: images.length })}
            {/if}
            <span class="sr-only">{" "}{image.alt}</span>
          </p>
          <button
            type="button"
            aria-label={zoom ? l.zoomOut : l.zoomIn}
            onclick={toggleZoom}
            class={iconButtonVariants({ variant: "ghost" })}
          >
            {#if zoom}
              <MagnifyingMinusStrokeIcon aria-hidden="true" />
            {:else}
              <MagnifyingPlusStrokeIcon aria-hidden="true" />
            {/if}
          </button>
          <DialogPrimitive.Close aria-label={l.close} class={iconButtonVariants({ variant: "ghost" })}>
            <CancelStrokeIcon aria-hidden="true" />
          </DialogPrimitive.Close>
        </div>
        <div class="relative min-h-0 flex-1 overflow-hidden">
          {#if many}
            <button type="button" aria-label={l.previous} onclick={() => show(at - 1)} class={cn(arrow, "left-4")}>
              <ChevronLeftStrokeIcon aria-hidden="true" />
            </button>
          {/if}
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class={cn(
              "flex size-full touch-none items-center justify-center p-4 select-none sm:px-20",
              zoom ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in",
            )}
            onpointerdown={onPointerDown}
            onpointermove={onPointerMove}
            onpointerup={onPointerUp}
            onpointercancel={onPointerUp}
            ondblclick={toggleZoom}
          >
            <!-- eslint-disable-next-line @next/next/no-img-element -- a plain image, so the component works outside Next.js too -->
            {#key at}
              <img
                src={image.src}
                alt={image.alt}
                draggable={false}
                style:transform={`translate(${offset.x}px, ${offset.y}px) scale(${zoom ? 2 : 1})`}
                class={cn(
                  "max-h-full max-w-full animate-fade-in rounded-md object-contain",
                  !dragging && "transition-transform duration-(--duration-slow) ease-out",
                )}
              />
            {/key}
          </div>
          {#if many}
            <button type="button" aria-label={l.next} onclick={() => show(at + 1)} class={cn(arrow, "right-4")}>
              <ChevronRightStrokeIcon aria-hidden="true" />
            </button>
          {/if}
        </div>
        {#if image.caption}
          <p class="shrink-0 px-4 py-3 text-center text-small text-fg-muted">{image.caption}</p>
        {/if}
        {#if many && thumbnails}
          <div class="flex shrink-0 gap-2 overflow-x-auto p-4 pt-2 [justify-content:safe_center]">
            {#each images as one, i (one.src)}
              <button
                type="button"
                aria-label={fill(l.show, { index: i + 1, alt: one.alt })}
                aria-current={i === at ? "true" : undefined}
                onclick={() => show(i)}
                class={cn(
                  "size-14 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-transparent opacity-60 transition-opacity hover:opacity-100",
                  i === at && "border-link opacity-100",
                )}
              >
                <!-- eslint-disable-next-line @next/next/no-img-element -- see above --><img
                  src={one.thumbnail ?? one.src}
                  alt=""
                  class="size-full object-cover"
                />
              </button>
            {/each}
          </div>
        {/if}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
{/if}
