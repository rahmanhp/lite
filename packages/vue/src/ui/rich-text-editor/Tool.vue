<script setup lang="ts">
import { ToolbarButton } from "reka-ui";
import { IconButton } from "../icon-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip";
import { toolStyle } from "./rich-text-editor";

defineOptions({ inheritAttrs: false });
/** Passed on as they are. */
interface Inherited {
  asChild?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "ghost";
}
interface Props extends /* @vue-ignore */ Inherited {
  label: string;
  pressed?: boolean;
}
const { label, pressed = undefined } = defineProps<Props>();
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <ToolbarButton as-child>
        <IconButton size="sm" :aria-label="label" :aria-pressed="pressed" :class="toolStyle(pressed)" v-bind="$attrs">
          <slot />
        </IconButton>
      </ToolbarButton>
    </TooltipTrigger>
    <TooltipContent aria-hidden="true">{{ label }}</TooltipContent>
  </Tooltip>
</template>
