<script setup lang="ts">
import { CollisionPriority } from "@dnd-kit/abstract";
import { useDroppable } from "@dnd-kit/vue";
import { useTemplateRef } from "vue";
import { cn } from "@/lib/cn";

const { id, label } = defineProps<{
  id: string;
  label: string;
}>();

const element = useTemplateRef<HTMLElement>("element");
// The cards in the column come first; the column itself is for the space around them.
const { isDropTarget } = useDroppable({ id: () => id, collisionPriority: CollisionPriority.Low, element });
</script>

<template>
  <section
    ref="element"
    :aria-label="label"
    :class="cn('flex w-68 shrink-0 flex-col gap-2 rounded-lg bg-surface p-2 transition-colors', isDropTarget && 'bg-muted')"
  >
    <slot />
  </section>
</template>
