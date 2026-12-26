<script setup lang="ts">
import { ArrowCounterClockwiseStrokeIcon, TagStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { Button } from "../button";
import { useControlled } from "../input-utils";
import { PersonAvatar } from "../people-picker";
import { Switch } from "../switch";
import { LABELS, type Version } from "./version-history";

/** Earlier versions of a document: who changed it and when. Choose one to look at it, then bring it back if it was better. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  defaultValue?: string | (readonly string[] & string);
  class?: HTMLAttributes["class"];
  /** Newest first. The first one is the current version. */
  versions: Version[];
  /** The version in view, by id. Show it next to the list. */
  modelValue?: string;
  /** Adds a button to the chosen version, unless it is the current one. */
  onRestore?: (version: Version) => void;
  labels?: Partial<typeof LABELS>;
}
const { defaultValue, class: className, versions, modelValue: valueProp, onRestore, labels } = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [id: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const current = computed(() => versions[0]?.id ?? "");
const value = useControlled(
  () => valueProp,
  defaultValue ?? current.value,
  (next) => emit("update:modelValue", next),
);
const named = ref(false);
const list = useTemplateRef<HTMLDivElement>("list");
const shown = computed(() => versions.filter((version) => !named.value || version.name));
const groups = computed(() => {
  const days: { day?: string; versions: Version[] }[] = [];
  for (const version of shown.value) {
    const last = days[days.length - 1];
    if (last && last.day === version.day) last.versions.push(version);
    else days.push({ day: version.day, versions: [version] });
  }
  return days;
});
const onKeyDown = (event: KeyboardEvent) => {
  const by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  const buttons = Array.from(list.value?.querySelectorAll<HTMLElement>("[data-version]") ?? []);
  const at = buttons.indexOf(event.target as HTMLElement);
  if (!by || at < 0) return;
  event.preventDefault();
  buttons[Math.min(buttons.length - 1, Math.max(0, at + by))]!.focus();
};
</script>

<template>
  <section
    data-slot="version-history"
    :aria-label="l.history"
    :class="cn('flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-left', className)"
  >
    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-3">
      <h3 class="text-small font-semibold text-fg">{{ l.history }}</h3>
      <label class="flex cursor-pointer items-center gap-2 text-caption text-fg-muted">{{ l.named }}<Switch v-model="named" /> </label>
    </div>
    <div ref="list" @keydown="onKeyDown" class="flex max-h-96 flex-col gap-3 overflow-y-auto p-2">
      <p v-if="shown.length === 0" class="py-8 text-center text-small text-fg-muted">{{ l.none }}</p>
      <div v-for="(group, g) in groups" :key="group.day ?? g" class="flex flex-col gap-1">
        <h4 v-if="group.day" class="px-2 pt-1 text-caption font-medium text-fg-muted">{{ group.day }}</h4>
        <ul role="list" class="flex flex-col gap-1">
          <li
            v-for="version in group.versions"
            :key="version.id"
            :class="cn('rounded-md transition-colors', version.id === value ? 'bg-primary-subtle' : 'hover:bg-muted')"
          >
            <button
              type="button"
              data-version=""
              :aria-current="version.id === value || undefined"
              @click="value = version.id"
              class="flex w-full cursor-pointer flex-col gap-1.5 rounded-md p-2.5 text-left"
            >
              <span class="flex w-full items-center gap-2 text-small font-medium text-fg">
                <TagStrokeIcon v-if="version.name" aria-hidden="true" class="size-4 shrink-0 text-link" />
                <span class="min-w-0 truncate">{{ version.name ?? version.time }}</span>
                <Badge v-if="version.id === current" :variant="version.id === value ? 'default' : 'secondary'">{{ l.current }}</Badge>
                <time v-if="version.name" :datetime="version.dateTime" class="ml-auto shrink-0 text-caption font-regular text-fg-muted">{{
                  version.time
                }}</time>
              </span>
              <span v-if="version.summary" class="text-caption text-fg-muted">{{ version.summary }}</span>
              <span class="flex min-w-0 max-w-full items-center gap-1.5 text-caption text-fg-muted">
                <span class="flex shrink-0 -space-x-1.5">
                  <PersonAvatar
                    v-for="author in version.authors.slice(0, 3)"
                    :key="author.id"
                    :person="author"
                    class="size-5 ring-2 ring-bg"
                  />
                </span>
                <span class="truncate">{{ version.authors.map((author) => author.name).join(", ") }}</span>
              </span>
            </button>
            <div v-if="version.id === value && onRestore && version.id !== current" class="animate-fade-in px-2.5 pb-2.5">
              <Button
                size="sm"
                variant="secondary"
                :aria-label="`${l.restore}: ${version.name ?? version.time}`"
                @click="onRestore(version)"
              >
                <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />{{ l.restore }}</Button
              >
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
