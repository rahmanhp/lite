<script setup lang="ts">
import { WarningStrokeIcon } from "@liteds/icons-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { useField } from "./field";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();

const field = useField();
</script>

<template>
  <p
    :id="field.messageId"
    data-slot="field-message"
    :class="
      cn(
        'flex items-center gap-1 text-caption [&_svg]:size-3.5 [&_svg]:shrink-0',
        field.invalid ? 'text-danger' : 'text-fg-muted',
        className,
      )
    "
  >
    <WarningStrokeIcon v-if="field.invalid" aria-hidden="true" />
    <slot />
  </p>
</template>
