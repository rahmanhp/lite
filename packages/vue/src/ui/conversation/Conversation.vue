<script setup lang="ts">
import { ArrowDownStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, onMounted, onUpdated, ref, useSlots, useTemplateRef, watch, watchPostEffect } from "vue";
import { childrenOf } from "@/lib/children";
import { cn } from "@/lib/cn";
import { IconButton } from "../icon-button";
import { calm, GAP, LABELS } from "./conversation";

/**
 * Figma `Web / Conversation`: the scrolling list of messages, 20px between turns and 640px wide at most. It fills the
 * height of its parent, follows new text, and stops as soon as the reader scrolls up. A new question moves to the top,
 * so the reply has room to grow under it. Older messages load above without a jump.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Shown when there are no messages: a question and Suggestions. */
  empty?: string;
  /** Follows new text while the end is in view. */
  follow?: boolean;
  /** Called near the first message, to load older ones above it. */
  onReachStart?: () => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, empty, follow = true, onReachStart, labels } = defineProps<Props>();
const slots = useSlots();

const l = computed(() => ({ ...LABELS, ...labels }));
const view = useTemplateRef<HTMLDivElement>("view");
const list = useTemplateRef<HTMLDivElement>("list");
const room = useTemplateRef<HTMLDivElement>("room");
const atEnd = ref(true);
const state = {
  following: true,
  top: 0,
  /** The last question when the list was last measured, and whether a new one was asked since it opened. */
  question: undefined as Element | undefined,
  asked: false,
  /** The first message and its place, to notice older messages that were added above it. */
  first: null as Element | null,
  firstTop: 0,
  loading: false,
};
const isEmpty = () => childrenOf(slots.default).length === 0;

const measure = () => {
  const el = view.value;
  const items = list.value;
  const s = state;
  if (!el || !items) return;

  if (s.first && s.first !== items.firstElementChild && items.contains(s.first)) {
    el.scrollTop += (s.first as HTMLElement).offsetTop - s.firstTop;
    s.loading = false;
  }
  s.first = items.firstElementChild;
  s.firstTop = (s.first as HTMLElement | null)?.offsetTop ?? 0;

  const questions = items.querySelectorAll<HTMLElement>("[data-slot=message][data-from=user]");
  const question = questions[questions.length - 1];
  const isNew = question !== undefined && s.question !== undefined && s.question !== question && !s.loading;
  s.question = question;
  if (isNew) {
    s.asked = true;
    s.following = true;
    atEnd.value = true;
  }
  // Empty room under a short reply, so that the end of the list is where the question sits at the top.
  const height = s.asked && question ? Math.max(0, el.clientHeight - GAP - (items.offsetHeight - question.offsetTop)) : 0;
  if (room.value) room.value.style.height = `${height}px`;
  if (follow && s.following) el.scrollTo?.({ top: el.scrollHeight, behavior: isNew && !calm() ? "smooth" : "auto" });
};

// Every render can add a message; a reply also grows between renders (images, fonts, a resized window).
onMounted(measure);
onUpdated(measure);
watch(() => follow, measure, { flush: "post" });
watchPostEffect((onCleanup) => {
  if (typeof ResizeObserver === "undefined" || !view.value || !list.value) return;
  const observer = new ResizeObserver(measure);
  observer.observe(view.value);
  observer.observe(list.value);
  onCleanup(() => observer.disconnect());
});

const onScroll = () => {
  const el = view.value;
  const s = state;
  if (!el) return;
  const end = el.scrollHeight - el.scrollTop - el.clientHeight < 32;
  // Only a move up stops following: a smooth scroll to the end passes here many times on its way.
  if (end) s.following = true;
  else if (el.scrollTop < s.top - 1) s.following = false;
  atEnd.value = end || s.following;
  if (el.scrollTop < 64 && el.scrollTop < s.top && onReachStart && !s.loading) {
    s.loading = true;
    onReachStart();
  } else if (el.scrollTop >= 64) {
    s.loading = false;
  }
  s.top = el.scrollTop;
};

function onIconButtonClick() {
  const el = view.value;
  if (!el) return;
  state.following = true;
  atEnd.value = true;
  el.focus({ preventScroll: true });
  el.scrollTo({ top: el.scrollHeight, behavior: calm() ? "auto" : "smooth" });
}
</script>

<template>
  <div v-if="isEmpty()" data-slot="conversation" :class="cn('flex h-full min-h-0 flex-col overflow-y-auto bg-bg', className)">
    <div class="m-auto flex w-full max-w-160 flex-col items-center gap-4 p-4">
      <slot name="empty">{{ empty }}</slot>
    </div>
  </div>
  <div v-else data-slot="conversation" :class="cn('relative flex h-full min-h-0 flex-col bg-bg', className)">
    <div
      ref="view"
      role="log"
      :aria-label="l.conversation"
      :tabindex="0"
      @scroll="onScroll"
      class="min-h-0 flex-1 overflow-y-auto [overflow-anchor:none] focus-visible:-outline-offset-2"
    >
      <div ref="list" class="relative mx-auto flex w-full max-w-160 flex-col gap-5 p-4">
        <slot />
      </div>
      <div ref="room" aria-hidden="true"></div>
    </div>
    <IconButton
      v-if="!atEnd"
      size="sm"
      variant="secondary"
      :aria-label="l.latest"
      @click="onIconButtonClick"
      class="absolute bottom-3 left-1/2 -translate-x-1/2 animate-spring-in rounded-full shadow-md"
    >
      <ArrowDownStrokeIcon />
    </IconButton>
  </div>
</template>
