<script setup lang="ts">
import { TrashStrokeIcon } from "@liteds/icons-vue";
import { computed, ref } from "vue";
import { HoldToConfirm } from "@/components/ui/hold-to-confirm";
import { navigationDemo as c } from "@/content/navigation-demo";

const { tone = "danger" } = defineProps<{
  tone?: "primary" | "danger";
}>();

const done = ref(false);
const danger = computed(() => tone === "danger");
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <HoldToConfirm :tone="tone" @confirm="done = true">
      <template #icon><TrashStrokeIcon v-if="danger" aria-hidden="true" /></template>
      <template #default>{{ danger ? c.hold.delete : c.hold.publish }}</template>
    </HoldToConfirm>
    <p v-if="danger" class="text-small text-fg-muted">{{ done ? c.hold.deleted : c.hold.kept }}</p>
  </div>
</template>
