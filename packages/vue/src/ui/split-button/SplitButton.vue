<script setup lang="ts">
import { ChevronDownStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../dropdown-menu";
import { LABELS, WIDTHS } from "./split-button";

/** The usual action in one press, and other ways to do it in a menu next to it. */

defineOptions({ inheritAttrs: false });
const {
  class: className,
  disabled,
  loading,
  size,
  variant = "primary",
  menu,
  align = "end",
  open = undefined,
  labels,
} = defineProps<{
  class?: HTMLAttributes["class"];
  disabled?: boolean;
  /** Shows a turning ring in place of the label and takes no clicks, while the action runs. */
  loading?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "danger";
  /** The other ways to do it: Dropdown Menu items. */
  menu?: string;
  /** Which side of the button the menu lines up with. */
  align?: "center" | "end" | "start" | undefined;
  /** Whether the menu is open; `v-model:open` follows it. */
  open?: boolean;
  labels?: Partial<typeof LABELS>;
}>();
const emit = defineEmits<{ "update:open": [open: boolean] }>();

const l = computed(() => ({ ...LABELS, ...labels }));
</script>

<template>
  <div data-slot="split-button" :class="cn('inline-flex', className)">
    <Button
      :variant="variant"
      :size="size"
      :disabled="disabled"
      :loading="loading"
      class="rounded-r-none focus-visible:z-10"
      v-bind="$attrs"
    >
      <slot />
    </Button>
    <DropdownMenu :open="open" @update:open="emit('update:open', $event)">
      <DropdownMenuTrigger as-child>
        <Button
          :variant="variant"
          :size="size"
          :disabled="disabled || loading"
          :aria-label="l.more"
          :class="
            cn(
              'group/more rounded-l-none border-l px-0 focus-visible:z-10',
              variant !== 'secondary' && 'border-l-primary-fg/30',
              variant === 'secondary' && 'border-l-0 data-[state=open]:bg-muted',
              WIDTHS[size ?? 'md'],
            )
          "
        >
          <ChevronDownStrokeIcon
            aria-hidden="true"
            class="transition-transform duration-(--duration-slow) group-data-[state=open]/more:rotate-180"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent :collision-padding="8" :align="align">
        <slot name="menu">{{ menu }}</slot>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
</template>
