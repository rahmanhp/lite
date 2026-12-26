<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { TextMorph } from "@/components/ui/text-morph";
</script>

<template>
  <Button @click="save" class="min-w-24">
    <TextMorph>{{ saving ? "Saving" : saved ? "Saved" : "Save" }}</TextMorph>
  </Button>
</template>
