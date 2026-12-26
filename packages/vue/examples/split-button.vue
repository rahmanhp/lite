<script setup lang="ts">
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { SplitButton } from "@/components/ui/split-button";
</script>

<template>
  <SplitButton @click="save">
    <template #menu><DropdownMenuItem @select="saveCopy">Save as a copy</DropdownMenuItem></template>
    <template #default>Save</template>
  </SplitButton>
</template>
