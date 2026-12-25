<script setup lang="ts">
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { content } from "./notification-settings";

const { id, label, value } = defineProps<{
  id: string;
  label: string;
  value: string;
}>();
</script>

<template>
  <div class="flex items-center gap-2">
    <Label :for="id" class="font-regular text-fg-muted">{{ label }}</Label>
    <Select :default-value="value">
      <SelectTrigger :id="id" class="w-28">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="hour in content.hours" :key="hour" :value="hour">{{ hour }}</SelectItem>
      </SelectContent>
    </Select>
  </div>
</template>
