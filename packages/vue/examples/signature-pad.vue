<script setup lang="ts">
import { SignaturePad } from "@/components/ui/signature-pad";
</script>

<template>
  <SignaturePad @value-change="signature = $event" />
</template>
