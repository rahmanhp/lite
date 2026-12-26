<script setup lang="ts">
import { TransferList } from "@/components/ui/transfer-list";
</script>

<template>
  <TransferList v-model="shown" :items="columns" />
</template>
