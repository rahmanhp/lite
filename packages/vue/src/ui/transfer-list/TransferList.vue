<script setup lang="ts">
import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon, ChevronsLeftStrokeIcon, ChevronsRightStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, shallowRef } from "vue";
import { cn } from "@/lib/cn";
import { IconButton } from "../icon-button";
import { fill, useControlled } from "../input-utils";
import Pane from "./Pane.vue";
import { LABELS, type TransferItem } from "./transfer-list";

/**
 * Two lists side by side, or one above the other where it is narrow. Check items and move them with the buttons
 * between the lists, press Enter, or double-click one.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  items: TransferItem[];
  /** Ids in the second list, in their order. */
  modelValue?: string[];
  defaultValue?: string[];
  /** Shows a search field above each list. */
  searchable?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { class: className, items, modelValue: valueProp, defaultValue = [], searchable = true, labels } = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [ids: string[]];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const picked = shallowRef<string[]>([]);
const said = ref("");
const chosen = computed(() => value.value.flatMap((itemId) => items.find((item) => item.id === itemId) ?? []));
const available = computed(() => items.filter((item) => !value.value.includes(item.id)));
const pickedIn = (list: TransferItem[]) => list.filter((item) => picked.value.includes(item.id)).map((item) => item.id);
const freeIn = (list: TransferItem[]) => list.filter((item) => !item.disabled).map((item) => item.id);

const move = (ids: string[], to: "available" | "chosen") => {
  if (ids.length === 0) return;
  value.value = to === "chosen" ? [...value.value, ...ids] : value.value.filter((itemId) => !ids.includes(itemId));
  picked.value = picked.value.filter((itemId) => !ids.includes(itemId));
  said.value = fill(l.value.moved, { count: ids.length, list: l.value[to] });
};
const actions = computed(
  () =>
    [
      { label: fill(l.value.addAll, { list: l.value.chosen }), ids: freeIn(available.value), to: "chosen", Icon: ChevronsRightStrokeIcon },
      { label: fill(l.value.add, { list: l.value.chosen }), ids: pickedIn(available.value), to: "chosen", Icon: ChevronRightStrokeIcon },
      { label: fill(l.value.add, { list: l.value.available }), ids: pickedIn(chosen.value), to: "available", Icon: ChevronLeftStrokeIcon },
      {
        label: fill(l.value.addAll, { list: l.value.available }),
        ids: freeIn(chosen.value),
        to: "available",
        Icon: ChevronsLeftStrokeIcon,
      },
    ] as const,
);
</script>

<template>
  <div data-slot="transfer-list" :class="cn('@container w-full', className)">
    <div class="flex flex-col gap-3 @[30rem]:flex-row @[30rem]:items-center">
      <div class="flex min-w-0 flex-1 *:flex-1">
        <Pane
          :title="l.available"
          :items="available"
          :picked="pickedIn(available)"
          @pick="picked = [...picked.filter((itemId) => !available.some((item) => item.id === itemId)), ...$event]"
          @move="move($event, 'chosen')"
          :searchable="searchable"
          :labels="l"
        />
      </div>
      <div class="flex justify-center gap-1 @[30rem]:flex-col">
        <IconButton
          v-for="{ label, ids, to, Icon } in actions"
          :key="label"
          size="sm"
          variant="secondary"
          :aria-label="label"
          :aria-disabled="ids.length === 0 || undefined"
          @click="move([...ids], to)"
        >
          <component :is="Icon" class="rotate-90 @[30rem]:rotate-0" />
        </IconButton>
      </div>
      <div class="flex min-w-0 flex-1 *:flex-1">
        <Pane
          :title="l.chosen"
          :items="chosen"
          :picked="pickedIn(chosen)"
          @pick="picked = [...picked.filter((itemId) => !chosen.some((item) => item.id === itemId)), ...$event]"
          @move="move($event, 'available')"
          :searchable="searchable"
          :labels="l"
        />
      </div>
    </div>
    <span role="status" class="sr-only">{{ said }}</span>
  </div>
</template>
