<script setup lang="ts">
import { ref, shallowRef, watchPostEffect } from "vue";
import { fill } from "@/components/ui/input-utils";
import { LiveCursors } from "@/components/ui/live-cursors";
import { dataDemo as c } from "@/content/data-demo";
import { PATHS } from "./people";

const step = ref(0);
const me = shallowRef<{ x: number; y: number } | null>(null);
watchPostEffect((onCleanup) => {
  // People who asked for less motion see the cursors stand still.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const timer = setInterval(() => (step.value = step.value + 1), 1400);
  onCleanup(() => clearInterval(timer));
});
</script>

<template>
  <div class="flex w-full max-w-140 flex-col gap-3">
    <LiveCursors
      @move="me = $event"
      class="overflow-hidden rounded-lg border border-line bg-bg"
      :cursors="
        PATHS.map((path, i) => {
          const [x, y] = path[step % path.length];
          return {
            id: c.people[i].id,
            name: c.people[i].name,
            x,
            y,
            color: i ? 'green' : 'red',
            message: i && step % 4 === 2 ? c.cursors.message : undefined,
          };
        })
      "
    >
      <div class="flex min-h-64 flex-col gap-3 p-6 text-left">
        <p class="text-h4 text-fg">{{ c.cursors.title }}</p>
        <p class="text-small text-fg-muted">{{ c.cursors.text }}</p>
        <span class="h-2 w-full rounded-full bg-muted"></span>
        <span class="h-2 w-5/6 rounded-full bg-muted"></span>
        <span class="h-2 w-2/3 rounded-full bg-muted"></span>
      </div>
    </LiveCursors>
    <p class="text-caption text-fg-muted tabular-nums">{{ me ? fill(c.cursors.you, me) : c.cursors.out }}</p>
  </div>
</template>
