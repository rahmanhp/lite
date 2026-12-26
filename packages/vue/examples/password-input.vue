<script setup lang="ts">
import { PasswordInput } from "@/components/ui/password-input";
</script>

<template>
  <PasswordInput v-model="password" id="password" :rules="[{ label: 'At least 8 characters', pattern: '.{8,}' }]" />
</template>
