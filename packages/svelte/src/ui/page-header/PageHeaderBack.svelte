<script lang="ts">
  import { ArrowLeftStrokeIcon } from "@liteds/icons-svelte";
  import type { Snippet } from "svelte";
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** The way back to the page above, for pages without a Breadcrumb. */
  let {
    ref = $bindable(null),
    child,
    class: className,
    children,
    ...rest
  }: WithRef<HTMLAnchorAttributes & { child?: Snippet<[{ props: Record<string, unknown>; children: Snippet }]> }, "a"> = $props();

  const attrs = $derived({
    "data-slot": "page-header-back",
    class: cn(
      "group inline-flex w-fit items-center gap-1.5 rounded-sm text-small font-medium text-fg-muted transition-colors hover:text-fg",
      className,
    ),
    ...rest,
  });
</script>

{#snippet content()}
  <ArrowLeftStrokeIcon aria-hidden="true" class="size-4 transition-transform group-hover:-translate-x-0.5" />
  {@render children?.()}
{/snippet}

{#if child}
  {@render child({ props: attrs, children: content })}
{:else}
  <a bind:this={ref} {...attrs}>{@render content()}</a>
{/if}
