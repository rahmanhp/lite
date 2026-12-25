<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuSeparator } from "../overlay-styles";
import { useCommand } from "./command";

/** Decorative: a listbox may only hold options and groups, so the line is hidden from assistive tech. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();

const { query } = useCommand();
</script>

<template>
  <div v-if="query.trim() === ''" aria-hidden="true" :class="cn(menuSeparator, 'mx-0 my-1', className)"></div>
</template>
