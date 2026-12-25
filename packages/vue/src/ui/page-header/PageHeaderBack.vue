<script setup lang="ts">
import { ArrowLeftStrokeIcon } from "@liteds/icons-vue";
import type { AnchorHTMLAttributes, HTMLAttributes } from "vue";
import { Wrap } from "@/lib/children";
import { cn } from "@/lib/cn";

/** The way back to the page above, for pages without a Breadcrumb. */

interface Props extends /* @vue-ignore */ AnchorHTMLAttributes {
  class?: HTMLAttributes["class"];
  asChild?: boolean;
}
const { class: className, asChild = false } = defineProps<Props>();
</script>

<template>
  <Wrap
    as="a"
    :as-child="asChild"
    data-slot="page-header-back"
    :class="
      cn(
        'group inline-flex w-fit items-center gap-1.5 rounded-sm text-small font-medium text-fg-muted transition-colors hover:text-fg',
        className,
      )
    "
  >
    <template #before>
      <ArrowLeftStrokeIcon aria-hidden="true" class="size-4 transition-transform group-hover:-translate-x-0.5" />
    </template>
    <slot />
  </Wrap>
</template>
