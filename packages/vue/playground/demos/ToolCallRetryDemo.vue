<script setup lang="ts">
import { ref, watchPostEffect } from "vue";
import { ToolCall } from "@/components/ui/tool-call";
import { chatDemo as c } from "@/content/chat-demo";

/** A tool that failed: Try again runs it, and then it works. */

const status = ref<"error" | "running" | "done">("error");
watchPostEffect((onCleanup) => {
  if (status.value !== "running") return;
  const timer = setTimeout(() => (status.value = "done"), 1500);
  onCleanup(() => clearTimeout(timer));
});
</script>

<template>
  <ToolCall :name="c.tool.name" :status="status" :details="c.tool[status]" @retry="status = 'running'" />
</template>
