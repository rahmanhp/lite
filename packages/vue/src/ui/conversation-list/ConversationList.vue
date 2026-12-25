<script setup lang="ts">
import { DotsThreeHorizontalStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, useId, useTemplateRef, type VNodeChild } from "vue";
import { cn } from "@/lib/cn";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../dropdown-menu";
import { IconButton } from "../icon-button";
import { RenderNode } from "../render-node";
import { type ConversationItem, group, LABELS } from "./conversation-list";

/**
 * Figma `Web / Conversation List`: earlier conversations by date, with New chat on top. 260px on `surface`, 32px rows;
 * the open one is `muted`. Arrow keys move between rows; the menu of a row shows on hover, on focus and when it is open.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  items: ConversationItem[];
  /** Id of the open conversation. */
  modelValue?: string;
  /** Shows New chat when set. */
  onNew?: () => void;
  /** Rows of the menu of a conversation (DropdownMenuItem): rename, share, delete. */
  menu?: (item: ConversationItem) => VNodeChild;
  /** The day that counts as today. */
  now?: Date;
  /** Language of the month names, such as "en-US". */
  locale?: string;
  labels?: Partial<typeof LABELS>;
}
const { class: className, items, modelValue: value, onNew, menu, now, locale = "en-US", labels } = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [id: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const root = useTemplateRef<HTMLElement>("root");

const onKeyDown = (event: KeyboardEvent) => {
  const rows = [...(root.value?.querySelectorAll<HTMLElement>("[data-slot=conversation-row]") ?? [])];
  const at = rows.indexOf(event.target as HTMLElement);
  const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[event.key];
  if (at < 0 || to === undefined) return;
  event.preventDefault();
  rows[to]?.focus();
};
</script>

<template>
  <nav
    ref="root"
    data-slot="conversation-list"
    :aria-label="l.conversations"
    @keydown="onKeyDown"
    :class="cn('flex w-65 max-w-full flex-col gap-2 bg-surface p-2', className)"
  >
    <button
      v-if="onNew"
      type="button"
      @click="onNew"
      class="flex h-9 shrink-0 cursor-pointer items-center gap-2.5 rounded-md border border-line bg-bg px-2.5 text-small text-fg transition-colors hover:bg-muted"
    >
      <PlusStrokeIcon aria-hidden="true" class="size-4 shrink-0" />
      {{ l.new }}
    </button>
    <div v-if="items.length === 0" class="flex flex-col items-center gap-1 px-4 py-10 text-center">
      <p class="text-small font-medium text-fg">{{ l.emptyTitle }}</p>
      <p class="text-caption text-fg-muted">{{ l.emptyText }}</p>
    </div>
    <template v-else>
      <div v-for="([name, list], i) in group(items, now ?? new Date(), locale, l)" :key="name" class="flex flex-col gap-0.5">
        <p :id="`${id}-${i}`" class="px-2.5 py-1.5 text-caption font-medium text-fg-muted">{{ name }}</p>
        <ul role="list" :aria-labelledby="`${id}-${i}`" class="flex flex-col gap-0.5">
          <li
            v-for="item in list"
            :key="item.id"
            :class="
              cn('group/row relative flex items-center rounded-md transition-colors', item.id === value ? 'bg-muted' : 'hover:bg-muted')
            "
          >
            <button
              type="button"
              data-slot="conversation-row"
              :aria-current="item.id === value || undefined"
              @click="emit('update:modelValue', item.id)"
              :class="
                cn(
                  'h-8 min-w-0 flex-1 cursor-pointer rounded-md px-2.5 text-left text-small text-fg',
                  item.id === value && 'font-medium',
                  menu && 'pr-9',
                )
              "
            >
              <span class="block truncate">{{ item.title }}</span>
            </button>
            <DropdownMenu v-if="menu">
              <DropdownMenuTrigger as-child>
                <IconButton
                  size="sm"
                  :aria-label="l.menu(item.title)"
                  :class="
                    cn(
                      'absolute right-1 size-6 rounded-sm text-fg-muted hover:text-fg pointer-coarse:opacity-100',
                      !(item.id === value) &&
                        'opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100',
                    )
                  "
                >
                  <DotsThreeHorizontalStrokeIcon />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <RenderNode :node="menu(item)" />
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        </ul>
      </div>
    </template>
  </nav>
</template>
