<script setup lang="ts">
import { computed, type HTMLAttributes, ref } from "vue";
import { cn } from "@/lib/cn";
import { RenderNode } from "../render-node";
import { formatDuration, KINDS, LABELS, type RunKind, type RunSpan, ticks } from "./run-timeline";

/**
 * Every step of a run on one time axis, so the slow ones stand out. The bar shows when a step ran and for how long, and
 * its color and icon say what kind it was. A step that still runs grows with `now`. Rows with details open in place.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  spans: RunSpan[];
  /** How long the run has taken so far, in milliseconds. Needed while a step has no end. */
  now?: number;
  labels?: Partial<typeof LABELS>;
}
const { class: className, spans, now, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const open = ref<string | null>(null);
const total = computed(() => Math.max(1, now ?? 0, ...spans.map((span) => span.end ?? span.start)));
const at = (ms: number) => `${(ms / total.value) * 100}%`;
const kinds = computed(() => (Object.keys(KINDS) as RunKind[]).filter((kind) => spans.some((span) => (span.kind ?? "tool") === kind)));
const axis = computed(() => ticks(total.value));
// Name, track and time; on a small width the name and time sit above the track.
const grid = "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 @min-[30rem]:grid-cols-[11rem_1fr_3.5rem]";
const track = "col-span-2 @min-[30rem]:col-span-1 @min-[30rem]:col-start-2 @min-[30rem]:row-start-1";
</script>

<template>
  <div
    data-slot="run-timeline"
    role="group"
    :aria-label="l.run"
    :class="cn('@container w-full rounded-lg border border-line bg-bg text-left', className)"
  >
    <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-line px-4 py-3 text-caption text-fg-muted">
      <span v-for="kind in kinds" :key="kind" class="inline-flex items-center gap-1.5">
        <span aria-hidden="true" :class="cn('size-2 rounded-full', KINDS[kind][0])"></span>
        {{ l.kinds[kind] }}
      </span>
      <span class="ml-auto">
        {{ l.total }}
        <span class="font-medium text-fg tabular-nums">{{ formatDuration(total) }}</span>
      </span>
    </div>
    <div class="px-2 pb-2">
      <div aria-hidden="true" :class="cn(grid, 'px-2 pt-2 pb-1')">
        <span :class="cn('relative h-4', track)">
          <span v-for="ms in axis" :key="ms" class="absolute top-0 text-caption-sm text-fg-muted tabular-nums" :style="{ left: at(ms) }">
            {{ ms === 0 ? "0" : formatDuration(ms) }}
          </span>
        </span>
      </div>
      <ul role="list" class="flex flex-col">
        <li v-for="span in spans" :key="span.id">
          <button
            v-if="span.details"
            type="button"
            :aria-expanded="open === span.id"
            @click="open = open === span.id ? null : span.id"
            :class="
              cn(
                grid,
                'w-full cursor-pointer rounded-md px-2 py-1.5 text-left transition-colors hover:bg-surface focus-visible:-outline-offset-2',
                open === span.id && 'bg-surface',
              )
            "
          >
            <span class="flex min-w-0 items-center gap-2" :style="{ paddingLeft: `${(span.depth ?? 0) * 0.875}rem` }">
              <component
                :is="KINDS[span.kind ?? 'tool'][2]"
                aria-hidden="true"
                :class="cn('size-4 shrink-0', span.error ? 'text-danger' : KINDS[span.kind ?? 'tool'][1])"
              />
              <span class="truncate text-small text-fg">{{ span.name }}</span>
              <span class="sr-only">
                , {{ l.kinds[span.kind ?? "tool"] }}{{ span.end === undefined ? `, ${l.running}` : ""
                }}{{ span.error ? `, ${l.failed}` : "" }},
              </span>
            </span>
            <span :class="cn('text-right text-caption tabular-nums', span.error ? 'text-danger' : 'text-fg-muted')">
              {{ formatDuration((span.end ?? total) - span.start) }}
            </span>
            <span aria-hidden="true" :class="cn('relative h-5', track)">
              <span v-for="ms in axis" :key="ms" class="absolute -inset-y-1.5 w-px bg-line" :style="{ left: at(ms) }"></span>
              <span
                class="absolute inset-y-1 min-w-1 transition-[left,width] duration-(--duration-slow)"
                :style="{ left: at(span.start), width: at((span.end ?? total) - span.start) }"
              >
                <span
                  :class="
                    cn(
                      'block size-full origin-left animate-bar-in rounded-sm',
                      span.error ? 'bg-danger' : KINDS[span.kind ?? 'tool'][0],
                      span.end === undefined && 'bg-stripes',
                    )
                  "
                ></span>
              </span>
            </span>
          </button>
          <div v-else :class="cn(grid, 'px-2 py-1.5')">
            <span class="flex min-w-0 items-center gap-2" :style="{ paddingLeft: `${(span.depth ?? 0) * 0.875}rem` }">
              <component
                :is="KINDS[span.kind ?? 'tool'][2]"
                aria-hidden="true"
                :class="cn('size-4 shrink-0', span.error ? 'text-danger' : KINDS[span.kind ?? 'tool'][1])"
              />
              <span class="truncate text-small text-fg">{{ span.name }}</span>
              <span class="sr-only">
                , {{ l.kinds[span.kind ?? "tool"] }}{{ span.end === undefined ? `, ${l.running}` : ""
                }}{{ span.error ? `, ${l.failed}` : "" }},
              </span>
            </span>
            <span :class="cn('text-right text-caption tabular-nums', span.error ? 'text-danger' : 'text-fg-muted')">
              {{ formatDuration((span.end ?? total) - span.start) }}
            </span>
            <span aria-hidden="true" :class="cn('relative h-5', track)">
              <span v-for="ms in axis" :key="ms" class="absolute -inset-y-1.5 w-px bg-line" :style="{ left: at(ms) }"></span>
              <span
                class="absolute inset-y-1 min-w-1 transition-[left,width] duration-(--duration-slow)"
                :style="{ left: at(span.start), width: at((span.end ?? total) - span.start) }"
              >
                <span
                  :class="
                    cn(
                      'block size-full origin-left animate-bar-in rounded-sm',
                      span.error ? 'bg-danger' : KINDS[span.kind ?? 'tool'][0],
                      span.end === undefined && 'bg-stripes',
                    )
                  "
                ></span>
              </span>
            </span>
          </div>
          <div
            v-if="open === span.id"
            class="mx-2 mt-1 mb-2 animate-message-in rounded-md bg-surface px-3 py-2.5 text-caption text-fg-muted"
          >
            <RenderNode :node="span.details" />
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
