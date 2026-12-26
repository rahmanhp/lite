<script setup lang="ts">
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
</script>

<template>
  <RadioGroup default-value="monthly" aria-label="Billing">
    <RadioGroupItem id="monthly" value="monthly" />
    <Label for="monthly">Monthly</Label>
  </RadioGroup>
</template>
