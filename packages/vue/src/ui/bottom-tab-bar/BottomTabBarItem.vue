<script setup lang="ts">
import type { ButtonHTMLAttributes, HTMLAttributes } from "vue";
import { Wrap } from "@/lib/children";
import { cn } from "@/lib/cn";

/** One place: an icon with its name under it. At most five fit. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ ButtonHTMLAttributes {
  class?: HTMLAttributes["class"];
  label: string;
  /** The icon: use the Stroke style. */
  icon?: string;
  /** The icon of the open place: the same one in the Solid style. */
  activeIcon?: string;
  active?: boolean;
  /** A count on the icon; `true` shows a dot only. */
  badge?: string | number | boolean;
  /** What the badge means for screen readers, such as "3 new messages". */
  badgeLabel?: string;
  /** Use the child (a link) as the tab: `<BottomTabBarItem asChild …><Link href="/" /></BottomTabBarItem>`. */
  asChild?: boolean;
}
const { class: className, label, icon, activeIcon, active = false, badge = undefined, badgeLabel, asChild = false } = defineProps<Props>();
</script>

<template>
  <li class="flex min-w-0 flex-1">
    <Wrap
      as="button"
      :as-child="asChild"
      data-slot="bottom-tab-bar-item"
      :type="asChild ? undefined : 'button'"
      :aria-current="active ? 'page' : undefined"
      :class="
        cn(
          'flex w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md text-caption font-medium transition-colors focus-visible:-outline-offset-2',
          active ? 'text-link' : 'text-fg-muted hover:text-fg',
          className,
        )
      "
      v-bind="$attrs"
    >
      <template #before>
        <span
          aria-hidden="true"
          :class="
            cn(
              'relative flex h-7 w-14 items-center justify-center rounded-full transition-colors [&_svg]:size-5',
              active && 'bg-primary-subtle',
            )
          "
        >
          <span :key="String(active)" :class="cn('flex', active && 'animate-spring-in')">
            <slot v-if="active && (activeIcon || $slots.activeIcon)" name="activeIcon">{{ activeIcon }}</slot>
            <slot v-else name="icon">{{ icon }}</slot>
          </span>
          <span v-if="badge === true" class="absolute top-0.5 right-4 size-2 rounded-full bg-danger-solid ring-2 ring-bg"></span>
          <span
            v-else-if="badge || $slots.badge"
            class="absolute -top-0.5 left-8 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger-solid px-1 text-caption-xs font-medium text-primary-fg ring-2 ring-bg"
          >
            <slot name="badge">{{ badge }}</slot>
          </span>
        </span>
        <span class="max-w-full truncate">{{ label }}</span>
        <span v-if="(badge || $slots.badge) && badgeLabel" class="sr-only">, {{ badgeLabel }}</span>
      </template>
      <slot />
    </Wrap>
  </li>
</template>
