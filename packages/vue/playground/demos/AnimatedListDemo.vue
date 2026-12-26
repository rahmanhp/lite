<script setup lang="ts">
import { CalendarStrokeIcon, ShieldCheckStrokeIcon, ShoppingBagStrokeIcon, StarStrokeIcon, UsersStrokeIcon } from "@liteds/icons-vue";
import { AnimatedList } from "@/components/ui/animated-list";
import { effectsDemo as c } from "@/content/effects-demo";
import Again from "./Again.vue";
import Note from "./Note.vue";

const icons = [ShoppingBagStrokeIcon, ShieldCheckStrokeIcon, StarStrokeIcon, CalendarStrokeIcon, UsersStrokeIcon];
</script>

<template>
  <Again>
    <div class="h-92 w-full max-w-80 overflow-hidden">
      <AnimatedList :aria-label="c.list.label" :interval="900">
        <Note v-for="({ id, title, text, time }, i) in [...c.list.items].reverse()" :key="id" :title="title" :text="text" :time="time">
          <template #icon><component :is="icons[4 - i]" /></template>
        </Note>
      </AnimatedList>
    </div>
  </Again>
</template>
