<script setup lang="ts">
import { computed, h, ref, shallowRef } from "vue";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { NotificationCenter, type NotificationEntry, NotificationList } from "@/components/ui/notification-center";
import { navigationDemo as c } from "@/content/navigation-demo";

const { list = false, empty = false } = defineProps<{
  list?: boolean;
  empty?: boolean;
}>();

const n = c.notifications;
const unread = shallowRef<string[]>(n.items.filter((item) => item.unread).map((item) => item.id));
const invite = ref(true);
const answer = (id: string) => {
  invite.value = false;
  unread.value = unread.value.filter((one) => one !== id);
};
const items = computed<NotificationEntry[]>(() =>
  n.items.map((item) => ({
    id: item.id,
    title: item.title,
    description: "description" in item ? item.description : undefined,
    time: item.time,
    unread: unread.value.includes(item.id),
    media: h(Avatar, () => h(AvatarFallback, () => item.initials)),
    actions:
      "invite" in item && invite.value
        ? [
            h(Button, { size: "sm", onClick: () => answer(item.id) }, () => n.accept),
            h(Button, { size: "sm", variant: "secondary", onClick: () => answer(item.id) }, () => n.decline),
          ]
        : undefined,
  })),
);
const props = computed(() => ({
  items: empty ? [] : items.value,
  onSelect: (id: string) => (unread.value = unread.value.filter((one) => one !== id)),
  onMarkAllRead: () => (unread.value = []),
}));
</script>

<template>
  <div v-if="list || empty" class="w-full max-w-96 overflow-hidden rounded-lg border border-line bg-bg">
    <NotificationList v-bind="props">
      <template v-if="!empty" #footer>
        <Button variant="ghost" size="sm">{{ n.seeAll }}</Button>
      </template>
    </NotificationList>
  </div>
  <div v-else class="flex h-14 w-full max-w-120 items-center justify-end gap-2 rounded-lg border border-line bg-bg px-3">
    <NotificationCenter v-bind="props">
      <template v-if="!empty" #footer>
        <Button variant="ghost" size="sm">{{ n.seeAll }}</Button>
      </template>
    </NotificationCenter>
    <Avatar aria-hidden="true">
      <AvatarFallback>AP</AvatarFallback>
    </Avatar>
  </div>
</template>
