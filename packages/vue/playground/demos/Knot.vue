<script setup lang="ts">
import { cn } from "@/lib/cn";

const { label, large } = defineProps<{
  label: string;
  large?: boolean;
}>();
</script>

<template>
  <div
    role="img"
    :aria-label="label"
    :class="
      cn(
        'relative z-10 flex items-center justify-center border border-line bg-bg text-fg shadow-sm',
        large ? 'size-16 rounded-xl text-h5 [&_svg]:size-7' : 'size-12 rounded-full [&_svg]:size-5',
      )
    "
  >
    <slot />
  </div>
</template>
