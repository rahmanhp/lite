<script setup lang="ts">
import { Keypad } from "@/components/ui/keypad";
</script>

<template>
  <Keypad v-model="pin" aria-label="PIN" :length="4" @complete="check" :invalid="wrong" />
</template>
