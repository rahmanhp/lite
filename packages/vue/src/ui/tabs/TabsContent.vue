<script setup lang="ts">
import { TabsContent, type TabsContentProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ TabsContentProps {
  class?: HTMLAttributes["class"];
  value: string | number;
}
const { class: className, value } = defineProps<Props>();
</script>

<template>
  <TabsContent :value="value" data-slot="tabs-content" :class="cn('pt-4', className)">
    <slot />
  </TabsContent>
</template>
