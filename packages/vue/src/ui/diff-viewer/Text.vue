<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { type Line, MARK } from "./diff-viewer";

const { line } = defineProps<{ line: Line }>();

/** The part that changed, from and to. */
const mark = computed(() => (line.mark && line.mark[0] !== line.mark[1] ? line.mark : undefined));
</script>

<template>
  <template v-if="!mark">{{ line.text || " " }}</template
  ><template v-else
    >{{ line.text.slice(0, mark[0]) }}<span :class="cn('rounded-sm', MARK[line.kind])">{{ line.text.slice(mark[0], mark[1]) }}</span
    >{{ line.text.slice(mark[1]) }}</template
  >
</template>
