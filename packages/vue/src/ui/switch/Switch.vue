<script setup lang="ts">
import { SwitchRoot, type SwitchRootProps, SwitchThumb } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { switchVariants, THUMB } from "./switch";

interface Props extends /* @vue-ignore */ SwitchRootProps {
  class?: HTMLAttributes["class"];
  size?: "sm" | "md";
}
const { class: className, size } = defineProps<Props>();
</script>

<template>
  <SwitchRoot data-slot="switch" :class="cn(switchVariants({ size }), className)">
    <SwitchThumb :class="cn('pointer-events-none block rounded-full bg-primary-fg shadow-sm transition-transform', THUMB[size ?? 'md'])" />
  </SwitchRoot>
</template>
