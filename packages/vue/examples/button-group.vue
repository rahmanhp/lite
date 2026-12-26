<script setup lang="ts">
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";
</script>

<template>
  <ButtonGroup aria-label="Range">
    <ButtonGroupItem aria-pressed="false">Day</ButtonGroupItem>
    <ButtonGroupItem aria-pressed="true">Week</ButtonGroupItem>
  </ButtonGroup>
</template>
