<script setup lang="ts">
import { CheckStrokeIcon, ColumnsStrokeIcon, FileCodeStrokeIcon, RowsStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, shallowRef } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { IconButton } from "../icon-button";
import { CODE, diff, fold, LABELS, NUMBER, pairs, ROW, SIGN, SIGN_TONE } from "./diff-viewer";
import Text from "./Text.vue";

/**
 * What changed in a file. It compares two texts line by line and marks the changed part of a line; long stretches
 * without changes are folded. One column by default, or side by side where there is room.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Path of the file. */
  name: string;
  before: string;
  after: string;
  view?: "unified" | "split";
  /** Shows the switch between the two views when set. */
  "onUpdate:view"?: (view: "unified" | "split") => void;
  /** Lines without changes that stay visible around a change. */
  context?: number;
  /** Shows Accept and Reject. After an answer, the header says which one. */
  status?: "waiting" | "accepted" | "rejected";
  onAccept?: () => void;
  onReject?: () => void;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  name,
  before,
  after,
  view = "unified",
  "onUpdate:view": onViewChange,
  context = 3,
  status,
  onAccept,
  onReject,
  labels,
} = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const lines = computed(() => diff(before, after));
const parts = computed(() => fold(lines.value, context));
const open = shallowRef<number[]>([]);
const added = computed(() => lines.value.filter((line) => line.kind === "add").length);
const removed = computed(() => lines.value.filter((line) => line.kind === "remove").length);
</script>

<template>
  <figure
    data-slot="diff-viewer"
    :data-view="view"
    :class="cn('w-full overflow-hidden rounded-lg border border-line bg-bg text-left', className)"
  >
    <figcaption class="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-line bg-surface py-1.5 pr-1.5 pl-3">
      <span class="flex min-w-0 flex-1 items-center gap-2">
        <FileCodeStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
        <span :title="name" class="truncate font-mono text-caption text-fg">{{ name }}</span>
        <span class="flex shrink-0 gap-1.5 font-mono text-caption font-medium">
          <span class="text-success">
            <span aria-hidden="true">+{{ added }}</span>
            <span class="sr-only">{{ l.added(added) }}</span>
          </span>
          <span class="text-danger">
            <span aria-hidden="true">−{{ removed }}</span>
            <span class="sr-only">{{ l.removed(removed) }}</span>
          </span>
        </span>
      </span>
      <span class="flex shrink-0 items-center gap-1.5">
        <IconButton
          v-if="onViewChange"
          size="sm"
          :aria-label="view === 'split' ? l.unified : l.split"
          @click="onViewChange(view === 'split' ? 'unified' : 'split')"
        >
          <RowsStrokeIcon v-if="view === 'split'" />
          <ColumnsStrokeIcon v-else />
        </IconButton>
        <template v-if="status === 'waiting'">
          <Button size="sm" variant="ghost" @click="onReject">{{ l.reject }}</Button>
          <Button size="sm" @click="onAccept">{{ l.accept }}</Button>
        </template>
        <span role="status" class="text-caption font-medium empty:hidden">
          <span
            v-if="status && status !== 'waiting'"
            :class="cn('mr-1.5 inline-flex animate-spring-in items-center gap-1', status === 'accepted' ? 'text-success' : 'text-fg-muted')"
          >
            <CheckStrokeIcon v-if="status === 'accepted'" aria-hidden="true" class="size-3.5" />
            {{ l[status] }}
          </span>
        </span>
      </span>
    </figcaption>
    <p v-if="added + removed === 0" class="px-4 py-6 text-center text-small text-fg-muted">{{ l.same }}</p>
    <table v-else :class="cn('w-full border-collapse font-mono text-code text-fg', view === 'split' && 'table-fixed')">
      <colgroup v-if="view === 'split'">
        <col class="w-10" />
        <col />
        <col class="w-10" />
        <col />
      </colgroup>
      <tbody>
        <template v-for="part in parts" :key="part.from">
          <tr v-if="part.hidden && !open.includes(part.from)">
            <td :colspan="4" class="p-0">
              <button
                type="button"
                @click="open = [...open, part.from]"
                class="flex h-8 w-full cursor-pointer items-center justify-center bg-surface font-sans text-caption text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:-outline-offset-2"
              >
                {{ l.hidden(part.lines.length) }}
              </button>
            </td>
          </tr>
          <template v-else-if="view === 'split'">
            <tr v-for="[left, right] in pairs(part.lines)" :key="`${left?.old}-${right?.new}`">
              <td :class="cn(NUMBER, left ? ROW[left.kind] : 'bg-surface')">
                {{ left?.old }}
              </td>
              <td :class="cn(CODE, 'pl-2', left ? ROW[left.kind] : 'bg-surface')">
                <span v-if="left && left.kind !== 'same'" class="sr-only">{{ left.kind === "add" ? l.add : l.remove }}</span>
                <Text v-if="left" :line="left" />
              </td>
              <td :class="cn(NUMBER, right ? ROW[right.kind] : 'bg-surface', 'border-l border-line')">
                {{ right?.new }}
              </td>
              <td :class="cn(CODE, 'pl-2', right ? ROW[right.kind] : 'bg-surface')">
                <span v-if="right && right.kind !== 'same'" class="sr-only">{{ right.kind === "add" ? l.add : l.remove }}</span>
                <Text v-if="right" :line="right" />
              </td>
            </tr>
          </template>
          <template v-else>
            <tr v-for="line in part.lines" :key="`${line.old}-${line.new}`" :data-kind="line.kind" :class="ROW[line.kind]">
              <td :class="NUMBER">{{ line.old }}</td>
              <td :class="NUMBER">{{ line.new }}</td>
              <td :class="cn('w-5 pl-1 text-center align-top select-none', SIGN_TONE[line.kind])">
                <span aria-hidden="true">{{ SIGN[line.kind] }}</span>
                <span v-if="line.kind !== 'same'" class="sr-only">{{ line.kind === "add" ? l.add : l.remove }}</span>
              </td>
              <td :class="CODE">
                <Text :line="line" />
              </td>
            </tr>
          </template>
        </template>
      </tbody>
    </table>
  </figure>
</template>
