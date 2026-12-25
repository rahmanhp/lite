<script setup lang="ts">
import { Primitive } from "reka-ui";
import type { ButtonHTMLAttributes, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** A 36px row with an 18px icon and a label; the current page is `muted` with `fg` text. */

interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  class?: HTMLAttributes["class"];
  asChild?: boolean;
  active?: boolean;
}
const { class: className, asChild = false, active } = defineProps<Props>();
</script>

<template>
  <Primitive
    as="a"
    :as-child="asChild"
    data-slot="sidebar-item"
    :aria-current="active ? 'page' : undefined"
    :class="
      cn(
        'flex h-9 items-center gap-2.5 rounded-md px-2.5 text-small font-semibold text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:bg-muted aria-[current=page]:text-fg group-data-[collapsed]/sidebar:justify-center group-data-[collapsed]/sidebar:px-0 [&_svg]:size-4.5 [&_svg]:shrink-0',
        className,
      )
    "
  >
    <slot />
  </Primitive>
</template>
