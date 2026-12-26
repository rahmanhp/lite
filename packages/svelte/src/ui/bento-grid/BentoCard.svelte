<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { type BentoCardProps, COLUMNS, ROWS } from "./bento-grid";

  /** One card: a picture or a small demo as its children, with the title and a line of text under it. */
  let {
    ref = $bindable(null),
    title,
    description,
    icon,
    columns = 1,
    rows = 1,
    href,
    class: className,
    children,
    ...rest
  }: WithRef<BentoCardProps, "article"> = $props();
</script>

<article
  bind:this={ref}
  data-slot="bento-card"
  class={cn(
    "group/bento relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left text-fg transition-shadow",
    href && "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring hover:shadow-md",
    COLUMNS[columns],
    ROWS[rows],
    className,
  )}
  {...rest}
>
  {#if children}
    <div class="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
      {@render children?.()}
    </div>
  {/if}
  <div class={cn("flex flex-col gap-1 p-5", children ? "" : "mt-auto")}>
    {#if icon}
      <span class="mb-2 text-link [&_svg]:size-6"><Render node={icon} /></span>
    {/if}
    <h3 class="text-h6">
      {#if href}
        <a {href} class="outline-none after:absolute after:inset-0"><Render node={title} /></a>
      {:else}
        <Render node={title} />
      {/if}
    </h3>
    {#if description}
      <p class="text-small text-fg-muted"><Render node={description} /></p>
    {/if}
  </div>
</article>
