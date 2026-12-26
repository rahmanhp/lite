<script lang="ts">
  import { ArrowRightStrokeIcon, CheckStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import { Spinner } from "../spinner";
  import { ENOUGH, HANDLE, LABELS, PAD, type SwipeToConfirmProps } from "./swipe-to-confirm";

  /**
   * A handle that people pull across to say yes, for a payment or an order on a phone. A light press only nudges it, so
   * nothing happens by accident. With a keyboard or a screen reader the handle is a button.
   */
  let { label, onConfirm, icon, disabled = false, labels, class: className, ...rest }: SwipeToConfirmProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  let track = $state<HTMLDivElement | null>(null);
  let from: number | null = null;
  let x = $state(0);
  /** How much of the way is done, from 0 to 1. */
  let share = $state(0);
  let dragging = $state(false);
  let now = $state<"idle" | "loading" | "done">("idle");
  let nudge = $state(false);
  const idle = $derived(now === "idle" && !disabled);
  const way = () => Math.max(1, (track?.clientWidth ?? 0) - HANDLE - PAD * 2);
  const confirm = async () => {
    now = "loading";
    try {
      await onConfirm();
      now = "done";
    } catch {
      now = "idle";
      x = 0;
    }
  };
  const onPointerUp = () => {
    if (from === null) return;
    from = null;
    dragging = false;
    const enough = share >= ENOUGH;
    share = 0;
    if (enough) {
      x = way();
      void confirm();
    } else {
      nudge = x < 4;
      x = 0;
    }
  };
  const ended = $derived(now !== "idle");
</script>

<div
  bind:this={track}
  data-slot="swipe-to-confirm"
  data-state={now}
  class={cn("relative h-14 w-full max-w-90 overflow-hidden rounded-full border border-line bg-muted select-none", className)}
  {...rest}
>
  <span
    aria-hidden="true"
    class={cn(
      "absolute inset-0 flex items-center justify-center pr-6 pl-16 text-center text-small font-medium text-fg-muted transition-opacity",
      idle && !dragging && x === 0 && "animate-shimmer bg-shimmer",
    )}
    style:opacity={ended ? 0 : dragging ? 1 - Math.min(1, share / 0.6) : 1}
  >
    {label}
  </span><!-- The trail behind the handle. --><span
    aria-hidden="true"
    style:width={ended ? "100%" : `${x + HANDLE + PAD * 2}px`}
    class={cn(
      "absolute inset-y-0 left-0 flex items-center justify-center rounded-full text-small font-medium",
      !dragging && "transition-[width,background-color] duration-(--duration-slow) ease-out",
      now === "done" ? "bg-success-subtle text-success" : "bg-primary-subtle text-link",
      !ended && x === 0 && "opacity-0",
    )}
  >
    {#if ended}
      <span class="animate-fade-in">{now === "done" ? l.done : l.loading}</span>
    {/if}
  </span><button
    type="button"
    aria-label={label}
    {disabled}
    aria-disabled={ended || undefined}
    onpointerdown={(event: PointerEvent & { currentTarget: HTMLButtonElement }) => {
      if (!idle || event.button !== 0) return;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      from = event.clientX;
      nudge = false;
      dragging = true;
    }}
    onpointermove={(event) => {
      if (from === null) return;
      const next = Math.max(0, Math.min(way(), event.clientX - from));
      x = next;
      share = next / way();
    }}
    onpointerup={onPointerUp}
    onpointercancel={onPointerUp}
    onclick={(event) => {
      // A press from a keyboard or a screen reader has no `detail`; one from a finger or mouse only nudges.
      if (event.detail !== 0 || !idle) return;
      x = way();
      void confirm();
    }}
    onanimationend={() => (nudge = false)}
    style:left={`${PAD + x}px`}
    class={cn(
      "absolute top-1 flex size-11.5 cursor-grab touch-none items-center justify-center rounded-full text-primary-fg shadow-sm active:cursor-grabbing disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5",
      !dragging && "transition-[left,background-color] duration-(--duration-spring-snappy) ease-spring-snappy",
      now === "done" ? "bg-success text-bg" : "bg-primary",
      ended && "cursor-default active:cursor-default",
      nudge && "animate-shake",
    )}
  >
    {#if now === "loading"}
      <Spinner size={20} />
    {:else if now === "done"}
      <CheckStrokeIcon aria-hidden="true" class="animate-spring-in" />
    {:else}
      {#if icon}
        <Render node={icon} />
      {:else}
        <ArrowRightStrokeIcon aria-hidden="true" />
      {/if}
    {/if}
  </button><span role="status" class="sr-only">{now === "done" ? l.done : now === "loading" ? l.loading : ""}</span>
</div>
