<script setup lang="ts">
import { PhoneInput } from "@/components/ui/phone-input";
</script>

<template>
  <PhoneInput v-model="phone" id="phone" default-country="ID" />
</template>
