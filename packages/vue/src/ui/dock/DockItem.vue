<script setup lang="ts">
import { Primitive } from "reka-ui";
import type { ButtonHTMLAttributes, HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** One icon of the dock. Its label shows above it on hover and focus. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  class?: HTMLAttributes["class"];
  label: string;
  /** The page or app that is open now. */
  active?: boolean;
  /** A count on the corner of the icon. */
  badge?: string | number;
  /** Use the child (a link) as the item; put the icon in it. */
  asChild?: boolean;
}
const { class: className, label, active, badge, asChild = false } = defineProps<Props>();
</script>

<template>
  <li class="relative flex">
    <Primitive
      as="button"
      :as-child="asChild"
      data-slot="dock-item"
      :type="asChild ? undefined : 'button'"
      :aria-label="label"
      :aria-current="active ? 'page' : undefined"
      :class="
        cn(
          'peer flex size-[calc(2.75rem*var(--dock-scale,1))] cursor-pointer items-center justify-center rounded-lg text-fg transition-[width,height,background-color] duration-(--duration-fast) ease-out hover:bg-muted [&_svg]:size-1/2',
          active && 'bg-muted text-link',
          className,
        )
      "
      v-bind="$attrs"
    >
      <slot />
    </Primitive>
    <span v-if="active" aria-hidden="true" class="absolute -bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-link"></span>
    <span
      v-if="(badge || $slots.badge) !== undefined"
      class="pointer-events-none absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg"
    >
      <slot name="badge">{{ badge }}</slot>
    </span>
    <span
      aria-hidden="true"
      class="pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-3 -translate-x-1/2 translate-y-1 rounded-md bg-fg px-2 py-1 text-caption font-medium whitespace-nowrap text-bg opacity-0 transition-[opacity,translate] duration-(--duration-fast) peer-hover:visible peer-hover:translate-y-0 peer-hover:opacity-100 peer-focus-visible:visible peer-focus-visible:translate-y-0 peer-focus-visible:opacity-100"
    >
      {{ label }}
    </span>
  </li>
</template>
