<script setup lang="ts">
import { ChevronDownStrokeIcon, WarningCircleStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, shallowRef } from "vue";
import { cn } from "@/lib/cn";
import { CopyButton } from "../code-block";
import Frame from "./Frame.vue";
import { LABELS, parseStack, type StackExcerpt, type StackFrame } from "./stack-trace";

/**
 * An error people can act on: its name and message, the code that failed, then the calls that led to it. Calls inside
 * packages are folded, so your own files stand out. It reads the plain text of `error.stack`.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** The `stack` of an error, as V8 (Chrome, Node.js), Firefox or Safari writes it. */
  stack: string;
  /** The code around the place that failed. */
  excerpt?: StackExcerpt;
  /** Makes the places of your own code buttons, for opening them in an editor. */
  onOpen?: (frame: StackFrame) => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, stack, excerpt, onOpen, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const error = computed(() => parseStack(stack));
const open = shallowRef<number[]>([]);
// Library calls next to each other become one row.
const groups = computed(() =>
  error.value.frames.reduce<{ from: number; library: boolean; frames: StackFrame[] }[]>((list, frame, i) => {
    const last = list[list.length - 1];
    if (last && last.library === Boolean(frame.library)) last.frames.push(frame);
    else list.push({ from: i, library: Boolean(frame.library), frames: [frame] });
    return list;
  }, []),
);
</script>

<template>
  <section
    data-slot="stack-trace"
    :aria-label="error.name"
    :class="cn('w-full overflow-hidden rounded-lg border border-line bg-bg text-left', className)"
  >
    <header class="flex items-start gap-3 py-3 pr-2 pl-4">
      <span aria-hidden="true" class="flex size-8 shrink-0 items-center justify-center rounded-md bg-danger-subtle text-danger">
        <WarningCircleStrokeIcon class="size-4" />
      </span>
      <span class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="text-caption font-medium text-danger">{{ error.name }}</span>
        <span class="text-small font-medium wrap-anywhere whitespace-pre-line text-fg">{{ error.message }}</span>
      </span>
      <CopyButton :text="stack" :label="l.copy" :copied-label="l.copied" />
    </header>
    <div
      v-if="excerpt"
      :tabindex="0"
      role="group"
      :aria-label="`${l.frames}, ${excerpt.line}`"
      class="overflow-x-auto border-t border-line bg-surface py-2 font-mono text-code focus-visible:-outline-offset-2"
    >
      <pre class="w-fit min-w-full"><span
        v-for="(text, i) in excerpt.code.split('\n')"
        :key="i"
        :class="cn('flex pr-4', excerpt.start + i === excerpt.line && 'bg-danger-subtle')"
      ><span
        aria-hidden="true"
        :class="cn('w-13 shrink-0 border-l-2 pr-3 text-right text-caption leading-5 tabular-nums select-none', excerpt.start + i === excerpt.line ? 'border-danger text-danger' : 'border-transparent text-fg-muted')"
      >{{ excerpt.start + i }}</span><span class="text-fg">{{ text || " " }}</span></span></pre>
    </div>
    <ol v-if="error.frames.length > 0" role="list" :aria-label="l.frames" class="border-t border-line py-1.5">
      <template v-for="group in groups" :key="group.from">
        <template v-if="!group.library">
          <li v-for="(frame, i) in group.frames" :key="group.from + i">
            <Frame :frame="frame" :labels="l" :on-open="onOpen" />
          </li>
        </template>
        <li v-else>
          <button
            type="button"
            :aria-expanded="open.includes(group.from)"
            @click="open = open.includes(group.from) ? open.filter((from) => from !== group.from) : [...open, group.from]"
            class="flex w-full cursor-pointer items-center gap-1.5 px-4 py-1.5 text-left text-caption text-fg-muted transition-colors hover:bg-surface hover:text-fg focus-visible:-outline-offset-2"
          >
            {{ l.library(group.frames.length)
            }}<ChevronDownStrokeIcon
              aria-hidden="true"
              :class="cn('size-3 transition-transform duration-(--duration-slow)', open.includes(group.from) && 'rotate-180')"
            />
          </button>
          <ol v-if="open.includes(group.from)" class="animate-fade-in">
            <li v-for="(frame, i) in group.frames" :key="group.from + i">
              <Frame :frame="frame" :labels="l" :on-open="onOpen" />
            </li>
          </ol>
        </li>
      </template>
    </ol>
  </section>
</template>
