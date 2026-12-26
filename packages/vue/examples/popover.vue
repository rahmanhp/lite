<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <Button variant="secondary">Dimensions</Button>
    </PopoverTrigger>
    <PopoverContent>…</PopoverContent>
  </Popover>
</template>
