<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import Separator from "./Separator.vue";

/** Figma `Web / Separator`, Label: text such as "or" between two lines. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <div data-slot="separator-label" :class="cn('flex w-full items-center gap-3 text-caption text-fg-muted', className)">
    <Separator class="flex-1" />
    <slot />
    <Separator class="flex-1" />
  </div>
</template>
