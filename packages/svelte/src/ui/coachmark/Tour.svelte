<script lang="ts">
  import { CancelStrokeIcon } from "@liteds/icons-svelte";
  import { Popover as PopoverPrimitive, Portal } from "bits-ui";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import { Button } from "../button";
  import { iconButtonVariants } from "../icon-button";
  import { fill } from "../input-utils";
  import { floatingPanel } from "../overlay-styles";
  import { type Box, type CoachmarkProps, GAP, LABELS } from "./coachmark";

  let {
    steps,
    step = $bindable(),
    onStepChange,
    onComplete,
    onClose,
    labels,
    class: className,
  }: Omit<CoachmarkProps, "open" | "onOpenChange"> & { onClose: () => void } = $props();

  const l = $derived({ ...LABELS, ...labels });
  let inner = $state(0);
  const at = $derived(Math.min(step ?? inner, steps.length - 1));
  const current = $derived(steps[at]);
  let box = $state.raw<Box | null>(null);
  let light = $state<HTMLElement | null>(null);
  let card = $state<HTMLElement | null>(null);
  let opener: HTMLElement | null = null;
  const titleId = $props.id();
  const textId = `${titleId}-2`;
  const last = $derived(at === steps.length - 1);
  const go = (next: number) => {
    inner = next;
    if (step !== undefined) step = next;
    onStepChange?.(next);
  };
  $effect(() => {
    const target = document.querySelector(current.target);
    if (!target) return;
    target.scrollIntoView?.({ block: "center", inline: "nearest" });
    let frame = 0;
    const measure = () => {
      const { top, left, width, height } = target.getBoundingClientRect();
      box =
        box && box.top === top && box.left === left && box.width === width && box.height === height ? box : { top, left, width, height };
      frame = requestAnimationFrame(measure);
    };
    frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  });
</script>

{#if box}
  <PopoverPrimitive.Root open onOpenChange={(open) => !open && onClose()}>
    <Portal>
      <!-- The scrim is the shadow of the lit box, so the element itself stays as it is. -->
      <div
        bind:this={light}
        data-slot="coachmark-light"
        aria-hidden="true"
        style:top={`${box.top - GAP}px`}
        style:left={`${box.left - GAP}px`}
        style:width={`${box.width + GAP * 2}px`}
        style:height={`${box.height + GAP * 2}px`}
        class="pointer-events-none fixed z-50 animate-fade-in rounded-lg shadow-[0_0_0_200vmax_var(--color-material-scrim)] outline-2 outline-ring transition-[top,left,width,height] duration-(--duration-slow) ease-out"
      ></div>
    </Portal>
    <PopoverPrimitive.Portal>
      <!-- Leaving the tour is a choice: a press next to the card does not end it. -->
      <PopoverPrimitive.Content
        bind:ref={card}
        data-slot="coachmark"
        customAnchor={light}
        preventScroll
        aria-labelledby={titleId}
        aria-describedby={textId}
        side={current.side ?? "bottom"}
        sideOffset={12}
        collisionPadding={16}
        interactOutsideBehavior="ignore"
        onOpenAutoFocus={(event) => {
          opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          event.preventDefault();
          card?.querySelector<HTMLElement>("[data-coachmark-next]")?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener?.focus();
        }}
        class={cn(floatingPanel, "flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-4 p-4 shadow-lg", className)}
      >
        <div aria-live="polite" class="flex flex-col gap-1 pr-8">
          <p id={titleId} class="text-body font-medium text-fg">{current.title}</p>
          <div id={textId} class="text-small text-fg-muted"><Render node={current.description} /></div>
        </div>
        <div class="flex items-center gap-2">
          <span class="flex-1 text-caption text-fg-muted tabular-nums">
            {fill(l.progress, { step: at + 1, total: steps.length })}
          </span>
          {#if at > 0}
            <Button variant="ghost" size="sm" onclick={() => go(at - 1)}>
              {l.back}
            </Button>
          {/if}
          <Button
            data-coachmark-next=""
            size="sm"
            onclick={() => {
              if (!last) return go(at + 1);
              onComplete?.();
              onClose();
            }}
          >
            {last ? l.done : l.next}
          </Button>
        </div>
        <PopoverPrimitive.Close
          aria-label={l.skip}
          class={cn(iconButtonVariants({ variant: "ghost", size: "sm" }), "absolute top-2.5 right-2.5 text-fg-muted")}
        >
          <CancelStrokeIcon aria-hidden="true" />
        </PopoverPrimitive.Close>
        <PopoverPrimitive.Arrow class="fill-bg stroke-line" />
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>
{/if}
