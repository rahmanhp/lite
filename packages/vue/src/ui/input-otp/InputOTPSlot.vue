<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { useVueOTPContext } from "vue-input-otp";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  index: number;
}
const { class: className, index } = defineProps<Props>();

const context = useVueOTPContext();
const slot = computed(() => context?.value.slots[index]);
</script>

<template>
  <div
    data-slot="input-otp-slot"
    :data-active="slot?.isActive || undefined"
    :class="
      cn(
        'relative flex h-11 w-10 items-center justify-center rounded-md border border-line bg-bg text-h5 text-fg transition-colors group-has-[[aria-invalid=true]]/otp:border-danger data-[active]:border-link data-[active]:ring-1 data-[active]:ring-link',
        className,
      )
    "
  >
    {{ slot?.char }}
    <span v-if="slot?.hasFakeCaret" aria-hidden="true" class="pointer-events-none absolute inset-0 flex items-center justify-center">
      <span class="h-5 w-px animate-pulse bg-fg"></span>
    </span>
  </div>
</template>
