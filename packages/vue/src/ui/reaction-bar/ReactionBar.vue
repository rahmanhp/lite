<script setup lang="ts">
import { DotsThreeHorizontalStrokeIcon, SmileyStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref } from "vue";
import { cn } from "@/lib/cn";
import { EmojiPicker } from "../emoji-picker";
import { fill, useControlled } from "../input-utils";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { LABELS, type Reaction } from "./reaction-bar";

/** Emoji under a message or a post. Press one to join or to take yours back. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  modelValue?: Reaction[];
  defaultValue?: Reaction[];
  /** The emoji offered first. The button after them opens all emoji. */
  quick?: string[];
  /** Only the reactions that are there, without the button to add one. */
  canAdd?: boolean;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  modelValue: valueProp,
  defaultValue = [],
  quick = ["👍", "❤️", "😂", "🎉", "👀"],
  canAdd = true,
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: Reaction[]];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const open = ref(false);
const all = ref(false);

const toggle = (emoji: string) => {
  const old = value.value.find((item) => item.emoji === emoji);
  if (!old) return (value.value = [...value.value, { emoji, count: 1, mine: true }]);
  const count = old.count + (old.mine ? -1 : 1);
  value.value =
    count === 0
      ? value.value.filter((item) => item !== old)
      : value.value.map((item) => (item === old ? { ...old, count, mine: !old.mine } : item));
};
const choose = (emoji: string) => {
  // Choosing one again in the panel keeps it: people expect "add" to add.
  if (!value.value.find((item) => item.emoji === emoji)?.mine) toggle(emoji);
  open.value = false;
};
const who = (reaction: Reaction) => {
  const names = [...(reaction.mine ? [l.value.you] : []), ...(reaction.people ?? [])];
  if (names.length === reaction.count) return fill(l.value.who, { emoji: reaction.emoji, names: names.join(", ") });
  return fill(reaction.count === 1 ? l.value.one : l.value.many, { emoji: reaction.emoji, count: reaction.count });
};

function onPopoverUpdateOpen(next: boolean) {
  open.value = next;
  if (next) all.value = false;
}
</script>

<template>
  <div data-slot="reaction-bar" role="group" :aria-label="l.reactions" :class="cn('flex flex-wrap items-center gap-1.5', className)">
    <button
      v-for="reaction in value"
      :key="reaction.emoji"
      type="button"
      :aria-pressed="reaction.mine ?? false"
      :title="who(reaction)"
      @click="toggle(reaction.emoji)"
      :class="
        cn(
          'relative inline-flex h-7 animate-spring-in cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-caption font-medium tabular-nums transition-colors select-none active:scale-95',
          reaction.mine
            ? 'border-primary bg-primary-subtle text-link'
            : 'border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg',
        )
      "
    >
      <span class="sr-only">{{ who(reaction) }}</span>
      <span aria-hidden="true" class="text-small leading-none">{{ reaction.emoji }}</span>
      <!-- A new number slides in. -->
      <span :key="reaction.count" aria-hidden="true" class="animate-message-in">{{ reaction.count }}</span>
    </button>
    <Popover v-if="canAdd" :open="open" @update:open="onPopoverUpdateOpen">
      <PopoverTrigger as-child>
        <button
          type="button"
          :aria-label="l.add"
          class="inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-line text-fg-muted transition-colors hover:border-line-strong hover:bg-muted hover:text-fg data-[state=open]:bg-muted"
        >
          <SmileyStrokeIcon aria-hidden="true" class="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        :aria-label="l.add"
        :collision-padding="8"
        :class="all ? 'w-auto p-0' : 'w-auto flex-row items-center gap-0.5 rounded-full p-1'"
      >
        <EmojiPicker v-if="all" @select="choose" />
        <template v-else>
          <button
            v-for="emoji in quick"
            :key="emoji"
            type="button"
            :aria-label="emoji"
            @click="choose(emoji)"
            class="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-h4 leading-none transition-transform hover:scale-120 hover:bg-muted"
          >
            {{ emoji }}
          </button>
          <button
            type="button"
            :aria-label="l.more"
            @click="all = true"
            class="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-muted hover:text-fg"
          >
            <DotsThreeHorizontalStrokeIcon aria-hidden="true" class="size-5" />
          </button>
        </template>
      </PopoverContent>
    </Popover>
  </div>
</template>
