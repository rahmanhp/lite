<script setup lang="ts">
import { ToolbarButton } from "reka-ui";
import { type HTMLAttributes, ref } from "vue";
import { cn } from "@/lib/cn";
import { IconButton } from "../icon-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip";

defineOptions({ inheritAttrs: false });
/** Passed on as they are. */
interface Inherited {
  asChild?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "ghost";
}
interface Props extends /* @vue-ignore */ Inherited {
  class?: HTMLAttributes["class"];
  label: string;
  /** Keep the tooltip open, to say what just happened. */
  hold?: boolean;
}
const { class: className, label, hold = false } = defineProps<Props>();

const hover = ref(false);
</script>

<template>
  <Tooltip :open="hold || hover" @update:open="hover = $event">
    <TooltipTrigger as-child>
      <ToolbarButton as-child>
        <IconButton size="sm" :aria-label="label" :class="cn('text-fg-muted hover:text-fg', className)" v-bind="$attrs">
          <slot />
        </IconButton>
      </ToolbarButton>
    </TooltipTrigger>
    <TooltipContent aria-hidden="true">{{ label }}</TooltipContent>
  </Tooltip>
</template>
