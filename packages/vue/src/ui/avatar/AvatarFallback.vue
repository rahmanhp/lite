<script setup lang="ts">
import { AvatarFallback, type AvatarFallbackProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Initials, or an icon (`muted` background) while the image loads or when there is none. */

interface Props extends /* @vue-ignore */ AvatarFallbackProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <AvatarFallback
    data-slot="avatar-fallback"
    :class="cn('flex size-full items-center justify-center has-[svg]:bg-muted has-[svg]:text-fg-muted', className)"
  >
    <slot />
  </AvatarFallback>
</template>
