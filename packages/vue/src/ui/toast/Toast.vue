<script setup lang="ts">
import { ToastRoot, type ToastRootProps } from "reka-ui";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { ICONS, toastVariants } from "./toast";

interface Props extends /* @vue-ignore */ ToastRootProps {
  class?: HTMLAttributes["class"];
  tone?: "success" | "danger" | "default";
}
const { class: className, tone } = defineProps<Props>();

const Icon = computed(() => ICONS[tone ?? "default"]);
</script>

<template>
  <ToastRoot data-slot="toast" :type="tone === 'danger' ? 'foreground' : 'background'" :class="cn(toastVariants({ tone }), className)">
    <component v-if="Icon" :is="Icon" aria-hidden="true" />
    <slot />
  </ToastRoot>
</template>
