<script setup lang="ts">
import { CurrencyInput } from "@/components/ui/currency-input";
</script>

<template>
  <CurrencyInput v-model="price" aria-label="Price" currency="IDR" locale="id-ID" :decimals="0" />
</template>
