<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** What happened, in order, along one line: the steps of an order, the history of a company, a schedule. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "layout"> {
  class?: HTMLAttributes["class"];
  /** `split` puts the time to the left of the line where there is room. */
  layout?: "stacked" | "split";
}
const { class: className, layout = "stacked" } = defineProps<Props>();
</script>

<template>
  <div class="@container w-full">
    <ol
      data-slot="timeline"
      :data-layout="layout"
      role="list"
      :class="cn('group/timeline flex w-full flex-col text-left', className)"
      v-bind="$attrs"
    >
      <slot />
    </ol>
  </div>
</template>
