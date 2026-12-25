<script setup lang="ts">
import { CheckStrokeIcon, CopyStrokeIcon } from "@liteds/icons-vue";
import { ref, watchPostEffect } from "vue";
import { IconButton } from "../icon-button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../tooltip";

/**
 * A Ghost icon button that copies `text`. Its tooltip names the action on hover and says "Copied" for 2 seconds after a
 * click (the icon turns into a check), and the result is announced to screen readers.
 */

defineOptions({ inheritAttrs: false });
/** Passed on as they are. */
interface Inherited {
  asChild?: boolean;
  variant?: "primary" | "secondary" | "ghost";
}
interface Props extends /* @vue-ignore */ Inherited {
  size?: "sm" | "md" | "lg";
  text: string;
  label: string;
  copiedLabel: string;
}
const { size = "sm", text, label, copiedLabel } = defineProps<Props>();

const copied = ref(false);
const hover = ref(false);
watchPostEffect((onCleanup) => {
  if (!copied.value) return;
  const timer = setTimeout(() => (copied.value = false), 2000);
  onCleanup(() => clearTimeout(timer));
});

async function onIconButtonClick() {
  await navigator.clipboard?.writeText(text);
  copied.value = true;
}
</script>

<template>
  <TooltipProvider>
    <Tooltip :open="copied || hover" @update:open="hover = $event">
      <TooltipTrigger as-child>
        <IconButton :size="size" :aria-label="copied ? copiedLabel : label" @click="onIconButtonClick" v-bind="$attrs">
          <CheckStrokeIcon v-if="copied" />
          <CopyStrokeIcon v-else />
        </IconButton>
      </TooltipTrigger>
      <TooltipContent aria-hidden="true">{{ copied ? copiedLabel : label }}</TooltipContent>
    </Tooltip>
  </TooltipProvider>
  <span role="status" class="sr-only">{{ copied ? copiedLabel : "" }}</span>
</template>
