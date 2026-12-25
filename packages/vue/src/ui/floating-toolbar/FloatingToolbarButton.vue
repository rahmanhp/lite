<script setup lang="ts">
import { ToolbarButton, type ToolbarButtonProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** A tool: an icon with an `aria-label`, or an icon with a short text. */

interface Props extends /* @vue-ignore */ ToolbarButtonProps {
  class?: HTMLAttributes["class"];
  /** For a tool that is on or off, such as Bold. */
  pressed?: boolean;
}
const { class: className, pressed = undefined } = defineProps<Props>();
</script>

<template>
  <ToolbarButton
    data-slot="floating-toolbar-button"
    :aria-pressed="pressed"
    :class="
      cn(
        'inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 text-small font-medium whitespace-nowrap transition-colors hover:bg-muted focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-pressed:bg-primary-subtle aria-pressed:text-link [&_svg]:size-4 [&_svg]:shrink-0',
        className,
      )
    "
  >
    <slot />
  </ToolbarButton>
</template>
