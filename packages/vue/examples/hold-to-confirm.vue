<script setup lang="ts">
import { TrashStrokeIcon } from "@liteds/icons-vue";
import { HoldToConfirm } from "@/components/ui/hold-to-confirm";
</script>

<template>
  <HoldToConfirm @confirm="remove">
    <template #icon><TrashStrokeIcon aria-hidden="true" /></template>
    <template #default>Hold to delete</template>
  </HoldToConfirm>
</template>
