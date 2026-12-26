<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { fill } from "../input-utils";
  import CopyAction from "./CopyAction.svelte";
  import { type KeyValueListProps, LABELS } from "./key-value-list";

  /** The facts about one thing, such as an order or a server: each name with its value. */
  let { ref = $bindable(null), items, layout = "rows", labels, class: className, ...rest }: WithRef<KeyValueListProps, "dl"> = $props();

  const l = $derived({ ...LABELS, ...labels });
</script>

<div class="@container w-full">
  <dl
    bind:this={ref}
    data-slot="key-value-list"
    class={cn(
      "w-full text-left",
      layout === "rows" && "divide-y divide-line",
      layout === "stacked" && "flex flex-col gap-4",
      layout === "grid" && "grid grid-cols-1 gap-x-6 gap-y-4 @min-[22rem]:grid-cols-2 @min-[40rem]:grid-cols-3",
      className,
    )}
    {...rest}
  >
    {#each items as item (item.label)}
      <div
        class={cn(
          "flex min-w-0",
          layout === "rows"
            ? "min-h-11 flex-col justify-center gap-0.5 py-2 @min-[22rem]:flex-row @min-[22rem]:items-center @min-[22rem]:justify-between @min-[22rem]:gap-4"
            : "flex-col gap-1",
        )}
      >
        <dt class="flex shrink-0 items-center gap-2 text-small text-fg-muted [&_svg]:size-4 [&_svg]:shrink-0">
          <Render node={item.icon} />
          {item.label}
        </dt>
        <dd
          class={cn(
            "flex min-w-0 items-center gap-1 text-small font-medium text-fg",
            layout === "rows" && "@min-[22rem]:justify-end @min-[22rem]:text-right",
          )}
        >
          {#if item.value === undefined || item.value === null || item.value === ""}
            <span class="font-regular text-fg-muted">{l.empty}</span>
          {:else}
            <span class="min-w-0 wrap-anywhere"><Render node={item.value} /></span>
          {/if}
          {#if item.copy !== undefined}
            <CopyAction text={item.copy} label={fill(l.copy, { name: item.label })} done={l.copied} />
          {/if}
        </dd>
      </div>
    {/each}
  </dl>
</div>
