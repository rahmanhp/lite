<script setup lang="ts">
import { cn } from "@/lib/cn";
import { RenderNode } from "../render-node";
import { type SwipeRowAction, TONES } from "./swipe-row";

/** The buttons behind one side of the row. */

const { side, actions, shown, room, full, dragging } = defineProps<{
  side: "leading" | "trailing";
  actions: readonly SwipeRowAction[];
  /** How many pixels of this side are in view. */
  shown: number;
  room: number;
  full: boolean;
  dragging: boolean;
}>();
const emit = defineEmits<{ reveal: []; close: [] }>();

function run(action: SwipeRowAction) {
  emit("close");
  action.onSelect();
}
</script>

<template>
  <div
    v-if="actions.length > 0"
    :data-side="side"
    :style="{ width: `${Math.max(shown, room)}px` }"
    :class="
      cn(
        'absolute inset-y-0 flex',
        side === 'leading' ? 'left-0' : 'right-0',
        shown === 0 && !dragging && 'opacity-0 focus-within:opacity-100',
      )
    "
    @focusin="($event.target as HTMLElement).matches(':focus-visible') && emit('reveal')"
  >
    <button
      v-for="(action, i) in actions"
      :key="action.label"
      type="button"
      :class="
        cn(
          'flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden text-caption font-medium whitespace-nowrap transition-[flex-grow] duration-(--duration-normal) focus-visible:-outline-offset-4 [&_svg]:size-5',
          // On a full swipe the outer action takes all the room, to say what letting go does.
          full && i !== (side === 'leading' ? 0 : actions.length - 1) ? 'grow-0 basis-0' : 'grow basis-0',
          TONES[action.tone ?? 'neutral'],
        )
      "
      @click="run(action)"
    >
      <span aria-hidden="true"><RenderNode :node="action.icon" /></span>{{ action.label }}
    </button>
  </div>
</template>
