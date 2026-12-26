<script lang="ts">
  import { cn } from "@/lib/cn";
  import { useActiveSection } from "./active-section.svelte";
  import type { PageNavProps } from "./page-nav";
  import PageNavBar from "./PageNavBar.svelte";

  /**
   * Figma `Site / Page Nav`. "On this page" with the current section marked (scroll-spy). Wider than 1024px: an inline
   * list with a left rule. Up to 1024px: a card floating at the bottom of the viewport that shows the current section
   * and opens its list upward.
   */
  let { items, label, class: className, barClassName }: PageNavProps = $props();

  const active = useActiveSection(() => items.map((item) => item.id));
</script>

<nav data-slot="page-nav" aria-label={label} class={cn("hidden w-50 flex-col gap-3 wide:flex", className)}>
  <p class="text-caption font-semibold text-fg">{label}</p>
  <ul class="border-l border-line">
    {#each items as item (item.id)}
      <li>
        <a
          href={`#${item.id}`}
          aria-current={item.id === active.current ? "location" : undefined}
          class="-ml-px block rounded-r-sm border-l border-transparent py-1 pl-3 text-small text-fg-muted transition-colors hover:text-fg aria-[current=location]:border-fg aria-[current=location]:font-medium aria-[current=location]:text-fg"
        >
          {item.label}
        </a>
      </li>
    {/each}
  </ul>
</nav>
<PageNavBar {items} {label} active={active.current} class={barClassName} />
