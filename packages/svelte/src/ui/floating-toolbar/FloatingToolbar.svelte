<script lang="ts">
  import { Toolbar as ToolbarPrimitive } from "bits-ui";
  import { onMount } from "svelte";
  import { cn } from "@/lib/cn";
  import { css } from "@/lib/css";
  import Render from "@/lib/Render.svelte";
  import { BAR, type FloatingToolbarProps, LABELS } from "./floating-toolbar";

  /**
   * Tools that come up over the text people select in `children`. The bar stays inside the text's own width and goes under
   * the selection when there is no room above. Alt + F10 moves to it from the keyboard, Escape puts it away.
   */
  let { toolbar, onSelectionChange, labels, class: className, onkeydown, children, ...rest }: FloatingToolbarProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  let root = $state<HTMLDivElement | null>(null);
  let content = $state<HTMLDivElement | null>(null);
  let bar = $state<HTMLDivElement | null>(null);
  let place = $state.raw<{ x: number; y: number; below: boolean } | null>(null);
  // svelte-ignore state_referenced_locally
  let report = onSelectionChange;
  $effect(() => {
    report = onSelectionChange;
  });
  onMount(() => {
    let last = "";
    const update = () => {
      const selection = document.getSelection();
      const text = selection?.toString() ?? "";
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
      const inside = Boolean(range && text.trim() && content?.contains(range.commonAncestorContainer));
      if (inside !== (last !== "") || (inside && text !== last)) report?.(inside ? text : "");
      last = inside ? text : "";
      if (!inside || !range || !root) return (place = null);
      const box = range.getBoundingClientRect();
      const home = root.getBoundingClientRect();
      const below = box.top < BAR + 8;
      place = { x: box.left + box.width / 2 - home.left, y: (below ? box.bottom : box.top) - home.top, below };
    };
    document.addEventListener("selectionchange", update);
    window.addEventListener("resize", update);
    return () => {
      document.removeEventListener("selectionchange", update);
      window.removeEventListener("resize", update);
    };
  });
  // Keeps the bar between the two edges of the text.
  $effect(() => {
    if (!place || !bar || !root) return;
    const half = bar.offsetWidth / 2;
    const width = root.offsetWidth;
    bar.style.left = `${Math.max(half, Math.min(width - half, place.x))}px`;
  });
</script>

<div
  bind:this={root}
  data-slot="floating-toolbar"
  class={cn("relative", className)}
  onkeydown={(event) => {
    onkeydown?.(event);
    if (!place) return;
    if (event.key === "Escape") place = null;
    if (event.altKey && event.key === "F10") {
      event.preventDefault();
      bar?.querySelector<HTMLElement>("button")?.focus();
    }
  }}
  {...rest}
>
  <div bind:this={content}>{@render children?.()}</div>
  {#if place}
    <!-- Pressing a button must not take the selection away from the text. -->
    <ToolbarPrimitive.Root
      bind:ref={bar}
      aria-label={l.toolbar}
      onmousedown={(event) => event.preventDefault()}
      style={css({ left: `${place.x}px`, top: `${place.y}px` })}
      class={cn("absolute z-20 w-max max-w-full -translate-x-1/2", place.below ? "mt-2" : "-mt-2 -translate-y-full")}
    >
      <div class="flex animate-pop-in items-center gap-0.5 overflow-x-auto rounded-lg border border-line bg-bg p-1 text-fg shadow-md">
        <Render node={toolbar} />
      </div>
    </ToolbarPrimitive.Root>
  {/if}
</div>
