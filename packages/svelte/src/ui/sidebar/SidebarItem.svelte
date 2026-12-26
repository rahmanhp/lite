<script lang="ts">
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { SidebarItemProps } from "./sidebar";

  /** A 36px row with an 18px icon and a label; the current page is `muted` with `fg` text. */
  let { ref = $bindable(null), class: className, child, active, children, ...rest }: WithRef<SidebarItemProps, "a"> = $props();

  const attrs = $derived({
    "data-slot": "sidebar-item",
    "aria-current": active ? "page" : undefined,
    class: cn(
      "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-small font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:bg-muted aria-[current=page]:text-fg group-data-[collapsed]/sidebar:justify-center group-data-[collapsed]/sidebar:px-0 [&_svg]:size-4.5 [&_svg]:shrink-0",
      className,
    ),
    ...rest,
  });
</script>

{#if child}
  {@render child({ props: attrs })}
{:else}
  <a bind:this={ref} {...attrs as HTMLAnchorAttributes}>{@render children?.()}</a>
{/if}
