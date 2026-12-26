<script setup lang="ts">
import { DeviceMock } from "@/components/ui/device-mock";
</script>

<template>
  <DeviceMock device="browser" url="studiokita.example">
    <img :src="src" alt="The dashboard with 128 orders" class="size-full object-cover" />
  </DeviceMock>
</template>
