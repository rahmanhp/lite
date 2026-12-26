<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { EmojiPicker } from "@/components/ui/emoji-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <Button variant="secondary">Add an emoji</Button>
    </PopoverTrigger>
    <PopoverContent class="w-auto p-0">
      <EmojiPicker @select="react($event)" />
    </PopoverContent>
  </Popover>
</template>
