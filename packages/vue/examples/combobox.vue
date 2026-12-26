<script setup lang="ts">
import { Combobox } from "@/components/ui/combobox";
</script>

<template>
  <Combobox
    aria-label="Country"
    placeholder="Search countries"
    empty-text="No country found."
    :options="[
      { value: 'id', label: 'Indonesia' },
      { value: 'jp', label: 'Japan' },
    ]"
  />
</template>
