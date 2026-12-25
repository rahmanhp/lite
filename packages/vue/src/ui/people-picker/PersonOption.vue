<script setup lang="ts">
import { CheckStrokeIcon } from "@liteds/icons-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuItem } from "../overlay-styles";
import type { PickablePerson } from "./people-picker";
import PersonAvatar from "./PersonAvatar.vue";

/** One person in a list of options: avatar, name and detail. Shared by People Picker and Mention Input. */

/** Passed on as they are. */
interface Inherited {
  id: string;
}
interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "id">, /* @vue-ignore */ Inherited {
  person: PickablePerson;
  selected: boolean;
  active: boolean;
}
const { person, selected, active } = defineProps<Props>();
</script>

<template>
  <li role="option" :aria-selected="selected" :data-highlighted="active ? '' : undefined" :class="cn(menuItem, 'h-auto min-h-10 py-1')">
    <PersonAvatar :person="person" />
    <span class="flex min-w-0 flex-1 flex-col">
      <span class="truncate">{{ person.name }}</span>
      <span v-if="person.detail" class="truncate text-caption text-fg-muted">{{ person.detail }}</span>
    </span>
    <CheckStrokeIcon v-if="selected" aria-hidden="true" class="text-fg!" />
  </li>
</template>
