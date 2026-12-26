<script setup lang="ts">
import { computed, ref } from "vue";
import { fill } from "@/components/ui/input-utils";
import { type Version, VersionHistory } from "@/components/ui/version-history";
import { dataDemo as c } from "@/content/data-demo";

const value = ref<string>(c.versions.list[0].id);
const restored = ref("");
const versions = c.versions.list.map((item) => ({ ...item, authors: [...item.authors] }));
const chosen = computed(() => versions.find((item) => item.id === value.value));
const nameOf = (item: (typeof versions)[number]) => ("name" in item ? item.name : `${item.day}, ${item.time}`);

function onVersionHistoryUpdateModelValue(id: string) {
  value.value = id;
  restored.value = "";
}

function onVersionHistoryRestore(version: Version) {
  const item = versions.find((other) => other.id === version.id);
  if (item) restored.value = nameOf(item);
}
</script>

<template>
  <div class="flex w-full max-w-88 flex-col gap-3">
    <VersionHistory
      :versions="versions"
      :model-value="value"
      @update:model-value="onVersionHistoryUpdateModelValue"
      @restore="onVersionHistoryRestore"
    />
    <p role="status" class="text-small text-fg-muted">
      {{ restored ? fill(c.versions.restored, { name: restored }) : chosen && fill(c.versions.preview, { name: nameOf(chosen) }) }}
    </p>
  </div>
</template>
