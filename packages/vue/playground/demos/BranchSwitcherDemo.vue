<script setup lang="ts">
import { ref } from "vue";
import { BranchSwitcher } from "@/components/ui/branch-switcher";
import { Message } from "@/components/ui/message";
import { chatDemo as c } from "@/content/chat-demo";

/** The versions of one reply; `bare` shows the switcher alone. */

const { index: initial = 1, bare = false } = defineProps<{
  index?: number;
  bare?: boolean;
}>();

const index = ref(initial);
</script>

<template>
  <BranchSwitcher v-if="bare" v-model:index="index" :count="c.versions.length" class="-ml-2" />
  <Message v-else class="max-w-120">
    <template #actions><BranchSwitcher v-model:index="index" :count="c.versions.length" class="-ml-2" /></template>
    <template #default>{{ c.versions[index] }}</template>
  </Message>
</template>
