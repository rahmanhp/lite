<script setup lang="ts">
import { CancelStrokeIcon } from "@liteds/icons-vue";
import { computed } from "vue";
import { IconButton } from "../icon-button";
import { Input } from "../input";
import { fill } from "../input-utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select";
import { type FilterBuilderLabels, type FilterField, type FilterOperator, type FilterRule, NO_VALUE, OPERATORS } from "./filter-builder";

const { rule, index, fields, l } = defineProps<{
  rule: FilterRule;
  index: number;
  fields: readonly FilterField[];
  l: FilterBuilderLabels;
}>();
const emit = defineEmits<{ change: [rule: FilterRule]; remove: [] }>();

const field = computed(() => fields.find((one) => one.id === rule.field) ?? fields[0]!);

function setField(id: string) {
  // Reka UI also tells when the same field is picked again; the value stays then.
  if (id === field.value.id) return;
  const type = fields.find((one) => one.id === id)?.type ?? "text";
  const operator = OPERATORS[type].includes(rule.operator) ? rule.operator : OPERATORS[type][0]!;
  emit("change", { ...rule, field: id, operator, value: "" });
}
</script>

<template>
  <div
    role="group"
    :aria-label="fill(l.condition, { index })"
    class="grid animate-message-in grid-cols-[1fr_auto] items-center gap-2 @min-[34rem]:grid-cols-[minmax(0,10rem)_minmax(0,10rem)_minmax(0,1fr)_auto]"
  >
    <Select :model-value="field.id" @update:model-value="setField($event as string)">
      <SelectTrigger :aria-label="l.field">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="one in fields" :key="one.id" :value="one.id">{{ one.label }}</SelectItem>
      </SelectContent>
    </Select>
    <div class="@max-[34rem]:col-start-1">
      <Select :model-value="rule.operator" @update:model-value="emit('change', { ...rule, operator: $event as FilterOperator })">
        <SelectTrigger :aria-label="l.operator">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="operator in OPERATORS[field.type]" :key="operator" :value="operator">{{ l.operators[operator] }}</SelectItem>
        </SelectContent>
      </Select>
    </div>
    <div class="min-w-0 empty:hidden @max-[34rem]:col-start-1 @min-[34rem]:empty:block">
      <template v-if="!NO_VALUE.includes(rule.operator)">
        <Select
          v-if="field.type === 'select'"
          :model-value="rule.value"
          @update:model-value="emit('change', { ...rule, value: $event as string })"
        >
          <SelectTrigger :aria-label="l.value">
            <SelectValue :placeholder="l.choose" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="option in field.options" :key="option.value" :value="option.value">{{ option.label }}</SelectItem>
          </SelectContent>
        </Select>
        <Input
          v-else
          :aria-label="l.value"
          :type="field.type"
          :model-value="rule.value"
          :placeholder="field.type === 'text' ? l.value : undefined"
          @update:model-value="emit('change', { ...rule, value: String($event) })"
        />
      </template>
    </div>
    <IconButton
      :aria-label="fill(l.remove, { index })"
      class="text-fg-muted @max-[34rem]:col-start-2 @max-[34rem]:row-start-1"
      @click="emit('remove')"
    >
      <CancelStrokeIcon aria-hidden="true" />
    </IconButton>
  </div>
</template>
