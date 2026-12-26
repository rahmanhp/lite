<script setup lang="ts">
import { BranchSwitcher } from "@/components/ui/branch-switcher";
</script>

<template>
  <BranchSwitcher v-model:index="index" :count="versions.length" />
</template>
