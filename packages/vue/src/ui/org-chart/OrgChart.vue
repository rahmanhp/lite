<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import Branch from "./Branch.vue";
import { LABELS, type OrgPerson } from "./org-chart";

/** Who works with whom, from the top down. Each team opens and closes. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "layout"> {
  class?: HTMLAttributes["class"];
  root: OrgPerson;
  /** `list` goes down the page with steps to the right, for narrow places and big teams. */
  layout?: "tree" | "list";
  /** Levels that are open at the start. */
  defaultDepth?: number;
  onPersonSelect?: (person: OrgPerson) => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, root, layout = "tree", defaultDepth = 2, onPersonSelect, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
</script>

<template>
  <div
    data-slot="org-chart"
    role="region"
    :aria-label="l.chart"
    :tabindex="0"
    :class="cn('w-full text-left', layout === 'tree' && 'flex overflow-x-auto overscroll-x-contain p-1', className)"
  >
    <ul role="list" :class="cn(layout === 'tree' ? 'mx-auto flex w-max' : 'flex flex-col')">
      <Branch :person="root" :level="1" :layout="layout" :depth="defaultDepth" :on-person-select="onPersonSelect" :l="l" />
    </ul>
  </div>
</template>
