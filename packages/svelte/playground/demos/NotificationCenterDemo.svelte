<script lang="ts">
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { Button } from "@/components/ui/button";
  import { NotificationCenter, type NotificationEntry, NotificationList } from "@/components/ui/notification-center";
  import { navigationDemo as c } from "@/content/navigation-demo";

  let { list = false, empty = false }: { list?: boolean; empty?: boolean } = $props();

  const n = c.notifications;
  let unread = $state.raw<string[]>(n.items.filter((item) => item.unread).map((item) => item.id));
  let invite = $state(true);
  // A spread that changes resets what the component keeps itself, so `open` is bound.
  let open = $state(false);
  const answer = (id: string) => {
    invite = false;
    unread = unread.filter((one) => one !== id);
  };
  const now = $derived({
    items: empty
      ? []
      : n.items.map(
          (item): NotificationEntry => ({
            id: item.id,
            title: item.title,
            description: "description" in item ? item.description : undefined,
            time: item.time,
            unread: unread.includes(item.id),
            media: [media, item],
            actions: "invite" in item && invite ? [actions, item] : undefined,
          }),
        ),
    onSelect: (id: string) => {
      unread = unread.filter((one) => one !== id);
    },
    onMarkAllRead: () => {
      unread = [];
    },
    footer: empty ? undefined : footer,
  });
</script>

{#snippet media(item: any)}
  <Avatar>
    <AvatarFallback>
      {item.initials}
    </AvatarFallback>
  </Avatar>
{/snippet}
{#snippet actions(item: any)}
  <Button size="sm" onclick={() => answer(item.id)}>
    {n.accept}
  </Button>
  <Button size="sm" variant="secondary" onclick={() => answer(item.id)}>
    {n.decline}
  </Button>
{/snippet}

{#snippet footer()}
  <Button variant="ghost" size="sm">
    {n.seeAll}
  </Button>
{/snippet}

{#if list || empty}
  <div class="w-full max-w-96 overflow-hidden rounded-lg border border-line bg-bg"><NotificationList {...now} /></div>
{:else}
  <div class="flex h-14 w-full max-w-120 items-center justify-end gap-2 rounded-lg border border-line bg-bg px-3">
    <NotificationCenter bind:open {...now} />
    <Avatar aria-hidden="true">
      <AvatarFallback>AP</AvatarFallback>
    </Avatar>
  </div>
{/if}
