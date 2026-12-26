<script setup lang="ts">
import { ActionBar } from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";
</script>

<template>
  <ActionBar :count="selected.length" @clear="selected = []">
    <Button variant="ghost" size="sm" @click="archive">Archive</Button>
  </ActionBar>
</template>
