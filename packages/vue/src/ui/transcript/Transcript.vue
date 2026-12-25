<script setup lang="ts">
import { ArrowDownStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { calm, formatTime, LABELS, TONES, type TranscriptSegment } from "./transcript";
import Words from "./Words.vue";

/**
 * What was said, by whom and when. With a recording, it lights up the words as they play, scrolls along, and plays from
 * any line. Live, new lines come in at the end and words that can still change are muted.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  segments: TranscriptSegment[];
  /** Where the recording is, in seconds. Lights up the words up to here. Leave it out for a live transcript. */
  time?: number;
  /** Makes every segment a button that plays from there. */
  onSeek?: (time: number) => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, segments, time, onSeek, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const view = useTemplateRef<HTMLDivElement>("view");
const following = ref(true);
const live = computed(() => time === undefined);
const speakers = computed(() => [...new Set(segments.map((segment) => segment.speaker))]);
const at = computed(() => time ?? 0);
const now = computed(() =>
  live.value ? segments[segments.length - 1] : (segments.findLast((segment) => segment.start <= at.value) ?? segments[0]),
);
const length = computed(() => now.value?.text.length);

const scroll = (id: string | undefined) => {
  const el = view.value;
  const row = id === undefined ? null : el?.querySelector<HTMLElement>(`[data-segment="${CSS.escape(id)}"]`);
  if (!el || !row) return;
  const top = live.value ? el.scrollHeight : row.offsetTop - (el.clientHeight - row.offsetHeight) / 2;
  el.scrollTo?.({ top, behavior: calm() ? "auto" : "smooth" });
};
const id = computed(() => now.value?.id);
// `length`: a live line grows while people talk.
watch(
  [following, id, length],
  () => {
    if (following.value) scroll(id.value);
  },
  { flush: "post", immediate: true },
);

function onDivKeydown(event: KeyboardEvent) {
  if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) following.value = false;
}

function onButtonClick() {
  following.value = true;
  view.value?.focus({ preventScroll: true });
}
</script>

<template>
  <div
    data-slot="transcript"
    :class="cn('relative flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-left', className)"
  >
    <!-- Only a scroll by the reader stops following, not the one this component starts. -->
    <div
      ref="view"
      :role="live ? 'log' : 'region'"
      :aria-label="l.transcript"
      :tabindex="0"
      @wheel="following = false"
      @touchmove="following = false"
      @keydown="onDivKeydown"
      class="relative max-h-90 min-h-0 flex-1 overflow-y-auto p-2 focus-visible:-outline-offset-2"
    >
      <div
        v-for="(segment, i) in segments"
        :key="segment.id"
        :data-segment="segment.id"
        :data-playing="(!live && segment.id === id) || undefined"
        :class="cn('flex animate-message-in gap-2', segments[i - 1]?.speaker !== segment.speaker && i > 0 && 'mt-3')"
      >
        <span
          aria-hidden="true"
          :class="
            cn(
              'mt-1 flex size-7 shrink-0 items-center justify-center rounded-full text-caption font-medium',
              segments[i - 1]?.speaker !== segment.speaker ? TONES[speakers.indexOf(segment.speaker) % TONES.length] : 'h-0',
            )
          "
        >
          <template v-if="segments[i - 1]?.speaker !== segment.speaker">{{ segment.speaker.charAt(0).toUpperCase() }}</template>
        </span>
        <div class="min-w-0 flex-1">
          <p v-if="segments[i - 1]?.speaker !== segment.speaker" class="px-2 pt-1 text-caption font-medium text-fg">
            {{ segment.speaker }}
          </p>
          <button
            v-if="onSeek"
            type="button"
            :aria-current="(!live && segment.id === id) || undefined"
            :title="l.play(formatTime(segment.start))"
            @click="
              () => {
                onSeek(segment.start);
                following = true;
              }
            "
            :class="
              cn(
                'flex w-full gap-3 rounded-md px-2 py-1.5 text-left transition-colors',
                'cursor-pointer hover:bg-surface focus-visible:-outline-offset-2',
                !live && segment.id === id && 'bg-surface',
              )
            "
          >
            <span class="flex min-w-0 flex-1 flex-col">
              <span :class="cn('text-small', segment.interim || (!live && segment.start > at) ? 'text-fg-muted' : 'text-fg')">
                <Words v-if="!live && segment.id === id" :segment="segment" :time="at" /><template v-else>{{ segment.text }}</template>
                <span
                  v-if="segment.interim"
                  aria-hidden="true"
                  class="ml-1 inline-block h-3.5 w-0.5 animate-blink bg-link align-middle"
                ></span>
              </span>
            </span>
            <span class="shrink-0 pt-0.5 text-caption text-fg-muted tabular-nums">{{ formatTime(segment.start) }}</span>
          </button>
          <div
            v-else
            :class="cn('flex w-full gap-3 rounded-md px-2 py-1.5 text-left transition-colors', !live && segment.id === id && 'bg-surface')"
          >
            <span class="flex min-w-0 flex-1 flex-col">
              <span :class="cn('text-small', segment.interim || (!live && segment.start > at) ? 'text-fg-muted' : 'text-fg')">
                <Words v-if="!live && segment.id === id" :segment="segment" :time="at" /><template v-else>{{ segment.text }}</template>
                <span
                  v-if="segment.interim"
                  aria-hidden="true"
                  class="ml-1 inline-block h-3.5 w-0.5 animate-blink bg-link align-middle"
                ></span>
              </span>
            </span>
            <span class="shrink-0 pt-0.5 text-caption text-fg-muted tabular-nums">{{ formatTime(segment.start) }}</span>
          </div>
        </div>
      </div>
    </div>
    <Button
      v-if="!following"
      size="sm"
      variant="secondary"
      @click="onButtonClick"
      class="absolute bottom-3 left-1/2 -translate-x-1/2 animate-spring-in rounded-full shadow-md"
    >
      <ArrowDownStrokeIcon aria-hidden="true" />{{ l.follow }}</Button
    >
  </div>
</template>
