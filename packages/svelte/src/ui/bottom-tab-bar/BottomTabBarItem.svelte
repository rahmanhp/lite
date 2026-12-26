<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import type { BottomTabBarItemProps } from "./bottom-tab-bar";

  /** One place: an icon with its name under it. At most five fit. */
  let {
    ref = $bindable(null),
    label,
    icon,
    activeIcon,
    active = false,
    badge,
    badgeLabel,
    child,
    class: className,
    ...rest
  }: WithRef<BottomTabBarItemProps, "button"> = $props();

  const attrs = $derived({
    "data-slot": "bottom-tab-bar-item",
    ...(child ? {} : { type: "button" as const }),
    "aria-current": active ? "page" : undefined,
    class: cn(
      "flex w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md text-caption font-medium transition-colors focus-visible:-outline-offset-2",
      active ? "text-link" : "text-fg-muted hover:text-fg",
      className,
    ),
    ...rest,
  });
</script>

{#snippet face()}
  <span
    aria-hidden="true"
    class={cn(
      "relative flex h-7 w-14 items-center justify-center rounded-full transition-colors [&_svg]:size-5",
      active && "bg-primary-subtle",
    )}
  >
    {#key String(active)}
      <span class={cn("flex", active && "animate-spring-in")}>
        {#if active && activeIcon}
          <Render node={activeIcon} />
        {:else}
          <Render node={icon} />
        {/if}
      </span>
    {/key}
    {#if badge === true}
      <span class="absolute top-0.5 right-4 size-2 rounded-full bg-danger-solid ring-2 ring-bg"></span>
    {:else if badge}
      <span
        class="absolute -top-0.5 left-8 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg ring-2 ring-bg"
      >
        <Render node={badge} />
      </span>
    {/if}
  </span>
  <span class="max-w-full truncate">{label}</span>
  {#if badge && badgeLabel}
    <span class="sr-only">, {badgeLabel}</span>
  {/if}
{/snippet}

<li class="flex min-w-0 flex-1">
  {#if child}
    {@render child({ props: attrs, children: face })}
  {:else}
    <button bind:this={ref} {...attrs as HTMLButtonAttributes}>{@render face()}</button>
  {/if}
</li>
