<script lang="ts">
  import { CheckStrokeIcon } from "@liteds/icons-svelte";
  import { onMount } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { type HoldToConfirmProps, LABELS, SIZES, STAY, TONES } from "./hold-to-confirm";

  /**
   * A button that needs a long press, for something that can't be undone. It fills while people hold it and empties when
   * they let go early. Space and Enter can be held as well; a press from a screen reader asks for a second one.
   */
  let {
    ref = $bindable(null),
    icon,
    onConfirm,
    duration = 1200,
    tone = "danger",
    size = "md",
    labels,
    class: className,
    disabled,
    children,
    ...rest
  }: WithRef<HoldToConfirmProps, "button"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let now = $state<"idle" | "holding" | "hint" | "again" | "done">("idle");
  let timer: ReturnType<typeof setTimeout> | undefined;
  onMount(() => () => clearTimeout(timer));
  const settle = (next: "hint" | "again" | "done") => {
    clearTimeout(timer);
    now = next;
    timer = setTimeout(() => (now = "idle"), next === "again" ? STAY * 2 : STAY);
  };
  const confirm = () => {
    settle("done");
    onConfirm();
  };
  const start = () => {
    if (disabled || now === "holding" || now === "done") return;
    clearTimeout(timer);
    now = "holding";
    timer = setTimeout(confirm, duration);
  };
  const stop = () => now === "holding" && settle("hint");
  const [quiet, filled] = $derived(TONES[tone]);
  const text = $derived(now === "hint" ? l.hint : now === "again" ? l.again : now === "done" ? l.done : children);
  const face = "flex items-center justify-center gap-2 whitespace-nowrap";
</script>

{#snippet inside()}
  {#if now === "done"}
    <CheckStrokeIcon aria-hidden="true" class="animate-spring-in" />
  {:else}
    <Render node={icon} />
  {/if}
  <Render node={text} />
{/snippet}

<button
  bind:this={ref}
  type="button"
  data-slot="hold-to-confirm"
  data-state={now}
  {disabled}
  onpointerdown={(event) => event.button === 0 && start()}
  onpointerup={stop}
  onpointerleave={stop}
  onpointercancel={stop}
  oncontextmenu={(event) => event.preventDefault()}
  onkeydown={(event) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) start();
  }}
  onkeyup={(event) => {
    if (event.key === " ") event.preventDefault();
    stop();
  }}
  onblur={stop}
  onclick={(event) => {
    // `detail` is 0 for a press without a mouse, a finger or a key.
    if (event.detail !== 0 || now === "done") return;
    if (now === "again") confirm();
    else settle("again");
  }}
  class={cn(
    "relative inline-grid shrink-0 cursor-pointer touch-manipulation overflow-hidden rounded-md font-medium transition-transform duration-(--duration-fast) select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
    now === "holding" && "scale-[0.98]",
    quiet,
    SIZES[size],
    className,
  )}
  {...rest}
>
  <span class={cn(face, "col-start-1 row-start-1")}>{@render inside()}</span>
  <!-- The same words in the other color, uncovered from left to right while the button is held. -->
  <span
    aria-hidden="true"
    style:clip-path={now === "holding" || now === "done" ? "inset(0)" : "inset(0 100% 0 0)"}
    style:transition={`clip-path ${now === "holding" ? `${duration}ms linear` : "200ms ease-out"}`}
    class={cn(face, "absolute inset-0", filled)}
  >
    {@render inside()}
  </span>
</button>
<span role="status" class="sr-only">
  {#if !(now === "idle" || now === "holding")}
    <Render node={text} />
  {/if}
</span>
