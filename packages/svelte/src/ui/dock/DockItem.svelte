<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import type { DockItemProps } from "./dock";

  /** One icon of the dock. Its label shows above it on hover and focus. */
  let {
    ref = $bindable(null),
    label,
    active,
    badge,
    child,
    class: className,
    children,
    ...rest
  }: WithRef<DockItemProps, "button"> = $props();

  const attrs = $derived({
    "data-slot": "dock-item",
    ...(child ? {} : { type: "button" as const }),
    "aria-label": label,
    "aria-current": active ? "page" : undefined,
    class: cn(
      "peer flex size-[calc(2.75rem*var(--dock-scale,1))] cursor-pointer items-center justify-center rounded-lg text-fg transition-[width,height,background-color] duration-(--duration-fast) ease-out hover:bg-muted [&_svg]:size-1/2",
      active && "bg-muted text-link",
      className,
    ),
    ...rest,
  });
</script>

<li class="relative flex">
  {#if child}
    {@render child({ props: attrs })}
  {:else}
    <button bind:this={ref} {...attrs as HTMLButtonAttributes}>{@render children?.()}</button>
  {/if}
  {#if active}
    <span aria-hidden="true" class="absolute -bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-link"></span>
  {/if}
  {#if badge !== undefined}
    <span
      class="pointer-events-none absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg"
    >
      <Render node={badge} />
    </span>
  {/if}
  <span
    aria-hidden="true"
    class="pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-3 -translate-x-1/2 translate-y-1 rounded-md bg-fg px-2 py-1 text-caption font-medium whitespace-nowrap text-bg opacity-0 transition-[opacity,translate] duration-(--duration-fast) peer-hover:visible peer-hover:translate-y-0 peer-hover:opacity-100 peer-focus-visible:visible peer-focus-visible:translate-y-0 peer-focus-visible:opacity-100"
  >
    {label}
  </span>
</li>
