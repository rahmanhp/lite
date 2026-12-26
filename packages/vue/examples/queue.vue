<script setup lang="ts">
import { shallowRef } from "vue";
import { Queue } from "@/components/ui/queue";

const items = shallowRef([{ id: "1", text: "Check it on a small phone too" }]);
</script>

<template>
  <Queue v-model:items="items" @send-now="send" @edit="edit" />
</template>
