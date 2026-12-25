<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/**
 * The main places of an app on a phone, within reach of the thumb. It stays at the bottom while the page scrolls under
 * it, and leaves room for the home bar of the phone.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <nav
    data-slot="bottom-tab-bar"
    :class="
      cn('sticky bottom-0 z-40 w-full border-t border-line bg-material-bar pb-[env(safe-area-inset-bottom)] backdrop-blur-bar', className)
    "
  >
    <ul class="mx-auto flex h-16 max-w-160 items-stretch justify-around px-2">
      <slot />
    </ul>
  </nav>
</template>
