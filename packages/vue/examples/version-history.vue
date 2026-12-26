<script setup lang="ts">
import { VersionHistory } from "@/components/ui/version-history";
</script>

<template>
  <VersionHistory v-model="chosen" :versions="versions" @restore="restore($event.id)" />
</template>
