<script setup lang="ts">
import { AvatarImage, type AvatarImageProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Needs an `alt` (the person's name), or `alt=""` when the name is written next to it. */

interface Props extends /* @vue-ignore */ AvatarImageProps {
  class?: HTMLAttributes["class"];
  src: string;
}
const { class: className, src } = defineProps<Props>();
</script>

<template>
  <AvatarImage :src="src" data-slot="avatar-image" :class="cn('size-full object-cover', className)">
    <slot />
  </AvatarImage>
</template>
