<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { s, TAB_KEYS } from "./navigation";

const { variant } = defineProps<{
  variant: "line" | "pill";
}>();
</script>

<template>
  <Tabs default-value="overview" class="w-full max-w-120">
    <TabsList :variant="variant" :aria-label="`${s.tabs.label} (${s.tabs.types[variant]})`">
      <TabsTrigger v-for="key in TAB_KEYS" :key="key" :value="key">{{ s.tabs.items[key] }}</TabsTrigger>
    </TabsList>
    <TabsContent v-for="key in TAB_KEYS" :key="key" :value="key" class="text-small text-fg-muted">{{ s.tabs.panels[key] }}</TabsContent>
  </Tabs>
</template>
