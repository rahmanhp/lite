<script setup lang="ts">
import { CodeStrokeIcon, ColorPaletteStrokeIcon, WheelchairStrokeIcon } from "@liteds/icons-vue";
import { Card } from "@/components/ui/card";

/** Example content: replace it with your own. */
const content = {
  items: [
    { title: "Themes built in", text: "Light and Dark from one set of tokens." },
    { title: "Accessible", text: "AA contrast and keyboard support." },
    { title: "Copy the code", text: "Own every component you use." },
  ],
} as const;

const ICONS = [ColorPaletteStrokeIcon, WheelchairStrokeIcon, CodeStrokeIcon];

/** Three features with an icon each: one column on phones, three side by side when there is room. */
</script>

<template>
  <div class="w-full @container">
    <ul class="grid gap-4 @sm:grid-cols-3">
      <li v-for="(item, i) in content.items" :key="item.title">
        <Card class="h-full gap-2">
          <span class="mb-2 flex size-10 items-center justify-center rounded-lg bg-muted text-link">
            <component :is="ICONS[i]" aria-hidden="true" class="size-5" />
          </span>
          <h3 class="text-body font-semibold">{{ item.title }}</h3>
          <p class="text-small text-fg-muted">{{ item.text }}</p>
        </Card>
      </li>
    </ul>
  </div>
</template>
