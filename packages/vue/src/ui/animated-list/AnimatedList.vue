<script setup lang="ts">
import { computed, type HTMLAttributes, ref, useSlots, useTemplateRef, watchPostEffect } from "vue";
import { childrenOf } from "@/lib/children";
import { cn } from "@/lib/cn";
import { useCalm, useInView } from "../effect-utils";
import { RenderNode } from "../render-node";

/**
 * A list whose items come in one after the other and push the rest away, such as notes or orders. Give each child a
 * `key`: a child you add later moves in the same way.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Milliseconds between two items. Leave it out to show what is there, and only move in new ones. */
  interval?: number;
  /** New items come in at the top, or at the bottom. */
  from?: "top" | "bottom";
}
const { class: className, interval, from = "top" } = defineProps<Props>();
const slots = useSlots();

const root = useTemplateRef<HTMLUListElement>("root");
const seen = useInView(root);
const calm = useCalm();
const items = () => childrenOf(slots.default);
const count = ref(1);
const waiting = computed(() => interval !== undefined && !calm.value && count.value < items().length);

watchPostEffect((onCleanup) => {
  if (!seen.value || !waiting.value) return;
  const timer = setInterval(() => (count.value += 1), interval);
  onCleanup(() => clearInterval(timer));
});

const shown = () => {
  const visible = waiting.value ? items().slice(0, count.value) : items();
  return from === "top" ? visible.reverse() : visible;
};
</script>

<template>
  <ul ref="root" data-slot="animated-list" :class="cn('flex w-full list-none flex-col', className)">
    <li v-for="(child, i) in shown()" :key="child.key ?? i" class="grid origin-top animate-row-in grid-rows-[1fr]">
      <!-- The space between items is in here, so it opens together with the item. -->
      <div class="min-h-0 overflow-hidden px-1 py-1">
        <RenderNode :node="child" />
      </div>
    </li>
  </ul>
</template>
