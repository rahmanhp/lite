<script setup lang="ts">
import { DialogContent, type DialogContentProps, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { type HTMLAttributes, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { WIDE } from "./nav-drawer";

/**
 * Figma `Menu open` frames. Up to 1024px the docs sidebar slides in from the left under the 64px header, over a plain
 * scrim (no blur). Modal: page scroll is locked and focus is trapped. Closes on Escape, a tap outside, a link inside
 * (a new page) or when the window grows past 1024px.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ DialogContentProps {
  class?: HTMLAttributes["class"];
  onClick?: (event: MouseEvent) => void;
  open: boolean;
  /** Accessible name of the drawer (read by screen readers, not shown). */
  title: string;
  /** Rendered next to the content (usually the header's menu button), so it stays outside the drawer. */
  trigger?: string;
  /** Close when the window grows past 1024px, where the sidebar is inline again. On by default. */
  closeWhenWide?: boolean;
}
const { class: className, onClick, open, title, trigger, closeWhenWide = true } = defineProps<Props>();
const emit = defineEmits<{ "update:open": [open: boolean] }>();

watchPostEffect((onCleanup) => {
  if (!open || !closeWhenWide) return;
  const wide = window.matchMedia(WIDE);
  const close = () => wide.matches && emit("update:open", false);
  close();
  wide.addEventListener("change", close);
  onCleanup(() => wide.removeEventListener("change", close));
});

const closeOnLink = (event: MouseEvent) => {
  onClick?.(event);
  if ((event.target as HTMLElement).closest("a[href]")) emit("update:open", false);
};
</script>

<template>
  <DialogRoot :open="open" @update:open="emit('update:open', $event)">
    <slot name="trigger">{{ trigger }}</slot>
    <DialogPortal>
      <DialogOverlay
        data-slot="nav-drawer-overlay"
        class="fixed inset-x-0 top-16 bottom-0 z-40 bg-material-scrim data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out"
      />
      <DialogContent
        data-slot="nav-drawer"
        :aria-describedby="undefined"
        @click="closeOnLink"
        :class="
          cn(
            'fixed top-16 bottom-0 left-0 z-40 flex w-80 max-w-[calc(100%-3rem)] flex-col overflow-y-auto overscroll-contain border-r border-line bg-bg text-fg shadow-lg outline-none data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left',
            className,
          )
        "
        v-bind="$attrs"
      >
        <DialogTitle class="sr-only">{{ title }}</DialogTitle>
        <slot />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
