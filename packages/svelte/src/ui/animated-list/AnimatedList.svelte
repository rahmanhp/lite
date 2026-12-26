<script lang="ts" generics="T">
  import { cn } from "@/lib/cn";
  import { useCalm, useInView } from "../effect-utils";
  import type { AnimatedListProps } from "./animated-list";

  /**
   * A list whose items come in one after the other and push the rest away, such as notes or orders. Give each item its
   * own key with `getKey`: an item you add later moves in the same way.
   */
  let { items, getKey = (_, i) => i, interval, from = "top", class: className, children, ...rest }: AnimatedListProps<T> = $props();

  let ref = $state<HTMLUListElement | null>(null);
  const seen = useInView(() => ref);
  const calm = useCalm();
  let count = $state(1);
  const waiting = $derived(interval !== undefined && !calm.current && count < items.length);
  $effect(() => {
    if (!seen.current || !waiting) return;
    const timer = setInterval(() => (count += 1), interval);
    return () => clearInterval(timer);
  });
  const shown = $derived.by(() => {
    const visible = (waiting ? items.slice(0, count) : [...items]).map((item, i) => ({ item, i, key: getKey(item, i) }));
    return from === "top" ? visible.reverse() : visible;
  });
</script>

<ul bind:this={ref} data-slot="animated-list" class={cn("flex w-full list-none flex-col", className)} {...rest}>
  {#each shown as { item, i, key } (key)}
    <li class="grid origin-top animate-row-in grid-rows-[1fr]">
      <!-- The space between items is in here, so it opens together with the item. -->
      <div class="min-h-0 overflow-hidden px-1 py-1">{@render children(item, i)}</div>
    </li>
  {/each}
</ul>
