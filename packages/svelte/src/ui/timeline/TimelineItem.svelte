<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { toneSoft } from "../data-utils";
  import type { TimelineItemProps } from "./timeline";

  let {
    ref = $bindable(null),
    title,
    time,
    dateTime,
    icon,
    tone = "neutral",
    state: now = "done",
    class: className,
    text,
    children,
    ...rest
  }: WithRef<TimelineItemProps, "li"> = $props();
</script>

{#snippet when()}
  {#if time}
    <time datetime={dateTime} class="text-caption text-fg-muted">{time}</time>
  {/if}
{/snippet}

<li
  bind:this={ref}
  data-slot="timeline-item"
  data-state={now}
  aria-current={now === "current" ? "step" : undefined}
  class={cn("group/item flex gap-3", className)}
  {...rest}
>
  {#if time}
    <span aria-hidden="true" class="hidden w-24 shrink-0 pt-1.5 text-right @min-[30rem]:group-data-[layout=split]/timeline:block">
      {@render when()}
    </span>
  {/if}
  <span aria-hidden="true" class="flex w-8 shrink-0 flex-col items-center">
    <span class="flex size-8 shrink-0 items-center justify-center">
      {#if icon}
        <span
          class={cn(
            "flex size-8 items-center justify-center rounded-full [&_svg]:size-4",
            now === "upcoming" ? "border border-dashed border-line-strong text-fg-muted" : toneSoft[tone],
          )}
        >
          <Render node={icon} />
        </span>
      {:else}
        <span
          class={cn(
            "size-2.5 rounded-full",
            now === "done" && "bg-fg-muted",
            now === "current" && "bg-primary ring-4 ring-primary-subtle",
            now === "upcoming" && "border-[1.5px] border-line-strong bg-bg",
          )}
        ></span>
      {/if}
    </span>
    <span
      class={cn(
        "my-1 min-h-2 flex-1 border-l group-last/item:hidden",
        now === "done" ? "border-line-strong" : "border-dashed border-line-strong",
      )}
    ></span>
  </span>
  <div class="flex min-w-0 flex-1 flex-col gap-1 pt-1.5 pb-6 group-last/item:pb-0">
    <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
      <span class={cn("min-w-0 text-small font-medium", now === "upcoming" ? "text-fg-muted" : "text-fg")}><Render node={title} /></span>
      {#if time}
        <span class="@min-[30rem]:group-data-[layout=split]/timeline:sr-only">{@render when()}</span>
      {/if}
    </div>
    {#if text || children}
      <div class="text-small text-fg-muted">{text}{@render children?.()}</div>
    {/if}
  </div>
</li>
