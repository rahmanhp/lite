<script setup lang="ts">
import { DotsThreeHorizontalStrokeIcon } from "@liteds/icons-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Collapsed middle levels; label it (for example "More pages") or wrap it in a menu trigger. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <span data-slot="breadcrumb-ellipsis" :class="cn('flex items-center [&_svg]:size-4', className)">
    <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
  </span>
</template>
