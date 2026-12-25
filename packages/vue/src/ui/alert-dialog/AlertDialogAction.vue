<script setup lang="ts">
import { AlertDialogAction, type AlertDialogActionProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { buttonVariants } from "../button";

/** The confirming button: Primary, or Danger with `tone="destructive"`. */

interface Props extends /* @vue-ignore */ AlertDialogActionProps {
  class?: HTMLAttributes["class"];
  tone?: "default" | "destructive";
}
const { class: className, tone = "default" } = defineProps<Props>();
</script>

<template>
  <AlertDialogAction
    :class="
      cn(
        buttonVariants({
          variant: tone === 'destructive' ? 'danger' : 'primary',
          size: 'sm',
        }),
        className,
      )
    "
  >
    <slot />
  </AlertDialogAction>
</template>
