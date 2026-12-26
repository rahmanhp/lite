<script lang="ts">
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { Button } from "../button";
  import { toneSoft } from "../data-utils";
  import { fill } from "../input-utils";
  import { PersonAvatar } from "../people-picker";
  import { type ActivityFeedProps, type ActivityItem, LABELS } from "./activity-feed";

  /** What people did, newest first and by day. New items come in at the top. */
  let { ref = $bindable(null), items, pageSize = 10, labels, class: className, ...rest }: WithRef<ActivityFeedProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let shown = $state(untrack(() => pageSize));
  const groups = $derived.by(() => {
    const groups: { day?: string; items: ActivityItem[] }[] = [];
    for (const item of items.slice(0, shown)) {
      const last = groups[groups.length - 1];
      if (last && last.day === item.day) last.items.push(item);
      else groups.push({ day: item.day, items: [item] });
    }
    return groups;
  });
</script>

<div
  bind:this={ref}
  data-slot="activity-feed"
  role="group"
  aria-label={l.feed}
  class={cn("flex w-full flex-col gap-5 text-left", className)}
  {...rest}
>
  {#if items.length === 0}
    <p class="py-10 text-center text-small text-fg-muted">{l.empty}</p>
  {/if}
  {#each groups as group, g (group.day ?? g)}
    <div class="flex flex-col gap-3">
      {#if group.day}
        <h4 class="text-caption font-semibold text-fg-muted">{group.day}</h4>
      {/if}
      <ul role="list" class="flex flex-col">
        {#each group.items as item (item.id)}
          <li class="group/activity flex animate-message-in gap-3">
            <span class="flex shrink-0 flex-col items-center">
              <span class="relative flex">
                {#if item.person}
                  <PersonAvatar person={item.person} class="size-8 text-caption font-semibold" />
                {:else}
                  <span class={cn("flex size-8 items-center justify-center rounded-full [&_svg]:size-4", toneSoft[item.tone ?? "neutral"])}>
                    <Render node={item.icon} />
                  </span>
                {/if}
                {#if item.person && item.icon}
                  <span
                    class={cn(
                      "absolute -right-1.5 -bottom-1.5 flex size-4 items-center justify-center rounded-full ring-2 ring-bg [&_svg]:size-2.5",
                      toneSoft[item.tone ?? "neutral"],
                    )}
                  >
                    <Render node={item.icon} />
                  </span>
                {/if}
              </span>
              <span aria-hidden="true" class="my-1.5 w-px flex-1 bg-line group-last/activity:hidden"></span>
            </span>
            <div class="flex min-w-0 flex-1 flex-col gap-2 pt-1.5 pb-5 group-last/activity:pb-0">
              <div class="flex items-baseline justify-between gap-3">
                <p
                  class="min-w-0 text-small wrap-anywhere text-fg-muted [&_a]:font-medium [&_a]:text-fg [&_a]:hover:underline [&_strong]:font-medium [&_strong]:text-fg"
                >
                  {#if item.person}
                    <strong>{item.person.name}{" "}</strong>
                  {/if}<Render node={item.action} />
                </p>
                <span class="flex shrink-0 items-center gap-1.5 text-caption text-fg-muted">
                  <time datetime={item.dateTime}>{item.time}</time>
                  {#if item.unread}
                    <span class="size-2 rounded-full bg-primary"><span class="sr-only">{l.unread}</span></span>
                  {/if}
                </span>
              </div>
              {#if item.detail}
                <div class="rounded-md border border-line bg-surface px-3 py-2 text-small text-fg"><Render node={item.detail} /></div>
              {/if}
            </div>
          </li>
        {/each}
      </ul>
    </div>
  {/each}
  {#if items.length > shown}
    <Button size="sm" variant="secondary" onclick={() => (shown = shown + pageSize)} class="self-center">
      {fill(l.more, { count: Math.min(pageSize, items.length - shown) })}
    </Button>
  {/if}
</div>
