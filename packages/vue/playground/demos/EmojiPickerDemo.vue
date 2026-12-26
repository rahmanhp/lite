<script setup lang="ts">
import { SmileyStrokeIcon } from "@liteds/icons-vue";
import { ref, shallowRef } from "vue";
import { Button } from "@/components/ui/button";
import { EmojiPicker } from "@/components/ui/emoji-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { inputsDemo as c } from "@/content/inputs-demo";

/** A button that opens the picker, and the emoji that were picked. */

const open = ref(false);
const picked = shallowRef<string[]>([]);

function onEmojiPickerSelect(emoji: string) {
  picked.value = [...picked.value, emoji].slice(-6);
  open.value = false;
}
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <p aria-live="polite" class="flex h-8 items-center gap-1 text-h4">
      <span v-if="picked.length === 0" class="text-small font-regular text-fg-muted">{{ c.emoji.empty }}</span
      ><template v-else
        ><span v-for="(emoji, i) in picked" :key="`${emoji}${i}`" class="animate-spring-in">{{ emoji }}</span></template
      >
    </p>
    <Popover v-model:open="open">
      <PopoverTrigger as-child>
        <Button variant="secondary"> <SmileyStrokeIcon aria-hidden="true" />{{ c.emoji.add }}</Button>
      </PopoverTrigger>
      <PopoverContent :aria-label="c.emoji.label" align="center" :collision-padding="16" class="w-auto p-0">
        <EmojiPicker @select="onEmojiPickerSelect" />
      </PopoverContent>
    </Popover>
  </div>
</template>
