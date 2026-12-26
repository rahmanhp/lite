<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import type { BottomTabBarProps } from "./bottom-tab-bar";

  /**
   * The main places of an app on a phone, within reach of the thumb. It stays at the bottom while the page scrolls under
   * it, and leaves room for the home bar of the phone.
   */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<BottomTabBarProps, "nav"> = $props();
</script>

<nav
  bind:this={ref}
  data-slot="bottom-tab-bar"
  class={cn(
    "sticky bottom-0 z-40 w-full border-t border-line bg-material-bar pb-[env(safe-area-inset-bottom)] backdrop-blur-bar",
    className,
  )}
  {...rest}
>
  <ul class="mx-auto flex h-16 max-w-160 items-stretch justify-around px-2">
    {@render children?.()}
  </ul>
</nav>
