<script setup lang="ts">
import { CheckboxTree } from "@/components/ui/checkbox-tree";
</script>

<template>
  <CheckboxTree
    v-model="allowed"
    aria-label="Permissions"
    :items="[{ id: 'projects', label: 'Projects', children: [{ id: 'see', label: 'See files' }] }]"
  />
</template>
