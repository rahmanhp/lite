<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Table`: an r8 `line` frame, a 40px `surface` header and 48px rows split by `line`. Scrolls sideways when narrow
 * (`relative` keeps screen-reader-only text inside the scroll area). */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  containerClassName?: string;
}
const { class: className, containerClassName } = defineProps<Props>();
</script>

<template>
  <div data-slot="table" :class="cn('relative w-full overflow-x-auto rounded-md border border-line', containerClassName)">
    <table :class="cn('w-full border-collapse text-small text-fg', className)" v-bind="$attrs">
      <slot />
    </table>
  </div>
</template>
