<script setup lang="ts">
import { ref, shallowRef } from "vue";
import { ConversationList } from "@/components/ui/conversation-list";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { chatDemo as c } from "@/content/chat-demo";

const { empty = false } = defineProps<{
  empty?: boolean;
}>();

const items = shallowRef(empty ? [] : [...c.list.items]);
const open = ref<string>(c.list.items[0].id);
</script>

<template>
  <ConversationList
    v-model="open"
    :items="items"
    @new="open = ''"
    :now="new Date(c.list.now)"
    class="rounded-xl border border-line text-left"
  >
    <template #menu="{ item }">
      <DropdownMenuItem>{{ c.list.menu.rename }}</DropdownMenuItem>
      <DropdownMenuItem>{{ c.list.menu.share }}</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem tone="danger" @select="items = items.filter((other) => other.id !== item.id)">{{
        c.list.menu.delete
      }}</DropdownMenuItem>
    </template>
  </ConversationList>
</template>
