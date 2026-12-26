<script setup lang="ts">
import { ConversationList } from "@/components/ui/conversation-list";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
</script>

<template>
  <ConversationList :items="conversations" :model-value="openId" @update:model-value="open" @new="startNew">
    <template #menu="{ item }">
      <DropdownMenuItem @select="rename(item.id)">Rename</DropdownMenuItem>
    </template>
  </ConversationList>
</template>
