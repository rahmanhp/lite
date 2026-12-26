<script setup lang="ts">
import { KeyValueList } from "@/components/ui/key-value-list";
</script>

<template>
  <KeyValueList
    :items="[
      { label: 'Order number', value: '10482', copy: '10482' },
      { label: 'Total', value: '$148.00' },
    ]"
  />
</template>
