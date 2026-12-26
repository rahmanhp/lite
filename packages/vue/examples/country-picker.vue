<script setup lang="ts">
import { CountryPicker } from "@/components/ui/country-picker";
</script>

<template>
  <CountryPicker v-model="country" aria-label="Country" :suggested="['ID', 'SG']" />
</template>
