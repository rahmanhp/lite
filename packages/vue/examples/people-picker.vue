<script setup lang="ts">
import { PeoplePicker } from "@/components/ui/people-picker";
</script>

<template>
  <PeoplePicker v-model="invited" aria-label="Invite" :people="[{ id: 'ayu', name: 'Ayu Pratama', detail: 'Design' }]" />
</template>
