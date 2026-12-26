<script setup lang="ts">
import { h, ref } from "vue";
import { fill } from "@/components/ui/input-utils";
import { SpeedDial } from "@/components/ui/speed-dial";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";
import { DIAL_ICONS, Status } from "./live-navigation";

const { side = "top" } = defineProps<{
  side?: "left" | "top";
}>();

const last = ref("");
</script>

<template>
  <div :class="cn('flex w-full max-w-80 flex-col items-end gap-4', side === 'top' ? 'min-h-60 justify-end' : '')">
    <SpeedDial
      :aria-label="c.speedDial.label"
      :side="side"
      :actions="
        c.speedDial.actions.map((label, i) => {
          const Icon = DIAL_ICONS[i];
          return { label, icon: h(Icon), onSelect: () => (last = label) };
        })
      "
    />
    <div class="min-h-5 self-center">
      <Status>
        <template v-if="last">{{ fill(c.speedDial.last, { name: last }) }}</template>
      </Status>
    </div>
  </div>
</template>
