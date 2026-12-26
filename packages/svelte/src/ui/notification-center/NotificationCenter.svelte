<script lang="ts">
  import { BellStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { iconButtonVariants } from "../icon-button";
  import { fill } from "../input-utils";
  import { Popover, PopoverContent, PopoverTrigger } from "../popover";
  import { LABELS, type NotificationCenterProps } from "./notification-center";
  import NotificationList from "./NotificationList.svelte";

  /** A bell with the number of unread messages. It opens the list. */
  let {
    ref = $bindable(null),
    align = "end",
    onOpenChange,
    class: className,
    open = $bindable(),
    ...rest
  }: WithRef<NotificationCenterProps, "div"> = $props();

  const setOpen = (next: boolean) => {
    open = next;
    onOpenChange?.(next);
  };

  const l = $derived({ ...LABELS, ...rest.labels });
  const count = $derived(rest.items.filter((item) => item.unread).length);
</script>

<Popover {open} onOpenChange={setOpen}>
  <PopoverTrigger
    data-slot="notification-center"
    aria-label={count > 0 ? fill(l.unread, { count }) : l.none}
    class={cn(iconButtonVariants({ variant: "ghost" }), "relative", className)}
  >
    <BellStrokeIcon aria-hidden="true" />
    {#if count > 0}
      {#key count}
        <span
          aria-hidden="true"
          class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 animate-spring-in items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg ring-2 ring-bg"
        >
          {count > 99 ? "99+" : count}
        </span>
      {/key}
    {/if}
  </PopoverTrigger>
  <PopoverContent
    {align}
    aria-label={l.title}
    collisionPadding={16}
    class="max-h-[min(32rem,var(--bits-popover-content-available-height))] w-96 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0"
  >
    <NotificationList bind:ref {...rest} />
  </PopoverContent>
</Popover>
