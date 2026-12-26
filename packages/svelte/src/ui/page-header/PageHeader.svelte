<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import type { PageHeaderProps } from "./page-header";

  /**
   * The top of a page in an app: where you are, what this page is, and what you can do here. The actions go under the title
   * when there is no room beside it.
   */
  let {
    ref = $bindable(null),
    title,
    description,
    nav,
    media,
    status,
    meta,
    actions,
    as: Heading = "h1",
    class: className,
    children,
    ...rest
  }: WithRef<PageHeaderProps, "header"> = $props();
</script>

<header
  bind:this={ref}
  data-slot="page-header"
  class={cn("@container flex w-full flex-col gap-4 border-b border-line text-left", !children && "pb-5", className)}
  {...rest}
>
  <Render node={nav} />
  <div class="flex flex-col gap-4 @min-[40rem]:flex-row @min-[40rem]:items-start @min-[40rem]:justify-between">
    <div class="flex min-w-0 items-start gap-3">
      {#if media}
        <div class="shrink-0"><Render node={media} /></div>
      {/if}
      <div class="flex min-w-0 flex-col gap-1.5">
        <div class="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1.5">
          <svelte:element this={Heading} class="text-h3 text-balance wrap-anywhere text-fg">
            <Render node={title} />
          </svelte:element>
          <Render node={status} />
        </div>
        {#if description}
          <p class="max-w-160 text-small text-fg-muted"><Render node={description} /></p>
        {/if}
        {#if meta}
          <div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-caption text-fg-muted [&_svg]:size-3.5">
            <Render node={meta} />
          </div>
        {/if}
      </div>
    </div>
    {#if actions}
      <div class="flex shrink-0 flex-wrap items-center gap-2">
        <Render node={actions} />
      </div>
    {/if}
  </div>
  {#if children}
    <div class="-mb-px min-w-0 overflow-x-auto">{@render children?.()}</div>
  {/if}
</header>
