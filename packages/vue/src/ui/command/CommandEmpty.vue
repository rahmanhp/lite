<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { useCommand } from "./command";

/** Shown when nothing fits what was typed. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();

const { matches, ready } = useCommand();
</script>

<template>
  <div v-if="ready && matches.size === 0" role="presentation" :class="cn('py-8 text-center text-small text-fg-muted', className)">
    <slot />
  </div>
</template>
