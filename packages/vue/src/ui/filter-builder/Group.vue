<script setup lang="ts">
import { CancelStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { IconButton } from "../icon-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select";
import { emptyRule, type FilterBuilderLabels, type FilterField, type FilterGroup, type FilterRule, isGroup, newId } from "./filter-builder";
import Rule from "./Rule.vue";

/** One group of conditions; the groups inside it are drawn by this same file. */

const { group, root, depth, fields, maxDepth, l } = defineProps<{
  group: FilterGroup;
  /** The whole tree, so that new ids stay unique. */
  root: FilterGroup;
  depth: number;
  fields: readonly FilterField[];
  maxDepth: number;
  l: FilterBuilderLabels;
}>();
const emit = defineEmits<{ change: [group: FilterGroup]; remove: [] }>();

const setRule = (id: string, next: FilterRule | FilterGroup | null) =>
  emit("change", { ...group, rules: group.rules.flatMap((rule) => (rule.id !== id ? [rule] : next ? [next] : [])) });
const addRule = () => emit("change", { ...group, rules: [...group.rules, emptyRule(newId(root), fields)] });
const addGroup = () => {
  const id = newId(root);
  emit("change", { ...group, rules: [...group.rules, { id, match: "any", rules: [emptyRule(`${id}-1`, fields)] }] });
};
</script>

<template>
  <div
    role="group"
    :aria-label="depth === 1 ? l.builder : l.group"
    :class="cn('flex flex-col gap-3 rounded-lg border border-line p-3', depth % 2 ? 'bg-bg' : 'animate-message-in bg-surface')"
  >
    <div class="flex items-center gap-2 text-small text-fg-muted">
      <span aria-hidden="true">{{ l.match }}</span>
      <Select :model-value="group.match" @update:model-value="emit('change', { ...group, match: $event as FilterGroup['match'] })">
        <SelectTrigger size="sm" :aria-label="l.match" class="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{{ l.all }}</SelectItem>
          <SelectItem value="any">{{ l.any }}</SelectItem>
        </SelectContent>
      </Select>
      <IconButton v-if="depth > 1" size="sm" :aria-label="l.removeGroup" class="ml-auto" @click="emit('remove')">
        <CancelStrokeIcon aria-hidden="true" />
      </IconButton>
    </div>
    <p v-if="group.rules.length === 0" class="text-small text-fg-muted">{{ l.empty }}</p>
    <template v-for="(rule, i) in group.rules" :key="rule.id">
      <Group
        v-if="isGroup(rule)"
        :group="rule"
        :root="root"
        :depth="depth + 1"
        :fields="fields"
        :max-depth="maxDepth"
        :l="l"
        @change="setRule(rule.id, $event)"
        @remove="setRule(rule.id, null)"
      />
      <Rule
        v-else
        :rule="rule"
        :index="i + 1"
        :fields="fields"
        :l="l"
        @change="setRule(rule.id, $event)"
        @remove="setRule(rule.id, null)"
      />
    </template>
    <div class="flex flex-wrap gap-1">
      <Button variant="ghost" size="sm" @click="addRule"><PlusStrokeIcon aria-hidden="true" />{{ l.addCondition }}</Button>
      <Button v-if="depth < maxDepth" variant="ghost" size="sm" @click="addGroup"
        ><PlusStrokeIcon aria-hidden="true" />{{ l.addGroup }}</Button
      >
    </div>
  </div>
</template>
