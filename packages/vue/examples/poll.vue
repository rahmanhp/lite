<script setup lang="ts">
import { Poll } from "@/components/ui/poll";
</script>

<template>
  <Poll question="Where should we have lunch?" :options="[{ id: 'pizza', label: 'Pizza place', votes: 8 }]" @vote="vote($event)" />
</template>
