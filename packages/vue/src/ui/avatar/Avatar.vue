<script setup lang="ts">
import { AvatarRoot, type AvatarRootProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { avatarVariants } from "./avatar";

interface Props extends /* @vue-ignore */ AvatarRootProps {
  class?: HTMLAttributes["class"];
  size?: 24 | 32 | 40 | 56;
}
const { class: className, size } = defineProps<Props>();
</script>

<template>
  <AvatarRoot data-slot="avatar" :class="cn(avatarVariants({ size }), className)">
    <slot />
  </AvatarRoot>
</template>
