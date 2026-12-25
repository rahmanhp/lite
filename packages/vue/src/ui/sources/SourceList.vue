<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import SourceRow from "./SourceRow.vue";
import { LABELS, type Source } from "./sources";

/** Figma `Web / Sources` Type=List: icon, title and address of each source, in the order of the marks. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  items: Source[];
  labels?: Partial<typeof LABELS>;
}
const { class: className, items, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
</script>

<template>
  <ol
    data-slot="source-list"
    role="list"
    :aria-label="l.list"
    :class="cn('flex w-full flex-col gap-0.5 rounded-lg border border-line bg-bg p-2', className)"
  >
    <li v-for="(source, i) in items" :key="`${i}-${source.title}`">
      <SourceRow :source="source" :index="i" :new-tab="l.newTab" show-index />
    </li>
  </ol>
</template>
