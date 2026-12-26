<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { SidebarProps } from "./sidebar";

  /** Figma `Web / Sidebar`: `surface` panel with a `line` right border, 240px (Expanded) or 64px (Collapsed). */
  let { ref = $bindable(null), class: className, collapsed = false, children, ...rest }: WithRef<SidebarProps, "nav"> = $props();
</script>

<nav
  bind:this={ref}
  data-slot="sidebar"
  data-collapsed={collapsed || undefined}
  class={cn(
    "group/sidebar flex h-full shrink-0 flex-col gap-0.5 border-r border-line bg-surface p-3 transition-[width]",
    collapsed ? "w-16" : "w-60",
    className,
  )}
  {...rest}
>
  {@render children?.()}
</nav>
