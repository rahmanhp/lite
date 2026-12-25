<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Cards of different sizes that fit together. One column on a phone, then two, then three, by the space it gets. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <div class="@container w-full">
    <div
      data-slot="bento-grid"
      :class="cn('grid auto-rows-[minmax(14rem,auto)] grid-flow-row-dense grid-cols-1 gap-4 @sm:grid-cols-2 @md:grid-cols-3', className)"
      v-bind="$attrs"
    >
      <slot />
    </div>
  </div>
</template>
