<script setup lang="ts">
import { ref } from "vue";
import { DiffViewer } from "@/components/ui/diff-viewer";
import { agentDemo as c } from "@/content/agent-demo";

const { split = false } = defineProps<{
  split?: boolean;
}>();

const view = ref<"unified" | "split">(split ? "split" : "unified");
const status = ref<"waiting" | "accepted" | "rejected">("waiting");
</script>

<template>
  <DiffViewer
    v-model:view="view"
    :name="c.diff.name"
    :before="c.diff.before"
    :after="c.diff.after"
    :context="1"
    :status="split ? undefined : status"
    @accept="status = 'accepted'"
    @reject="status = 'rejected'"
  />
</template>
