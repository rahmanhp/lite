<script setup lang="ts">
import { ArrowClockwiseStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, shallowRef } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { RenderNode } from "../render-node";
import { StatusMark } from "../status-mark";
import { BAR, formatTime, LABELS, MARKS, ORDER, type TestStatus, type TestSuite } from "./test-results";

/**
 * How a test run went: one sentence, a bar with the share of each result, and the tests by file. Failed tests open to
 * their error. The filters only show up for results that exist.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  suites: TestSuite[];
  /** Shows the button after a failed run. */
  onRerun?: () => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, suites, onRerun, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const tests = computed(() => suites.flatMap((suite) => suite.tests));
const count = (status: TestStatus) => tests.value.filter((test) => test.status === status).length;
const filter = shallowRef<TestStatus | "all">("all");
const toggled = shallowRef<Record<string, boolean>>({});
const firstFailed = computed(() => tests.value.find((test) => test.status === "failed")?.id);
const failed = computed(() => count("failed"));
const running = computed(() => count("running"));
const present = computed(() => ORDER.filter((status) => count(status) > 0));
// A filter without tests, after a new run, falls back to all.
const shown = computed(() => (filter.value === "all" || present.value.includes(filter.value) ? filter.value : "all"));
const time = computed(() => tests.value.reduce((sum, test) => sum + (test.time ?? 0), 0));
/** Only the suites that have something to show with this filter. */
const visible = computed(() =>
  suites
    .map((suite) => ({ ...suite, tests: suite.tests.filter((test) => shown.value === "all" || test.status === shown.value) }))
    .filter((suite) => suite.tests.length > 0),
);
</script>

<template>
  <section
    data-slot="test-results"
    :aria-label="l.title"
    :class="cn('w-full overflow-hidden rounded-lg border border-line bg-bg text-left', className)"
  >
    <header class="flex flex-col gap-3 p-4">
      <div class="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-2">
        <StatusMark :status="running ? 'running' : failed ? 'error' : 'done'" />
        <p role="status" class="text-small font-medium text-fg">{{ l.summary(failed, running, tests.length) }}</p>
        <span v-if="time > 0" class="text-caption text-fg-muted tabular-nums">{{ formatTime(time) }}</span>
        <Button v-if="onRerun && failed > 0 && running === 0" size="sm" variant="secondary" @click="onRerun" class="ml-auto">
          <ArrowClockwiseStrokeIcon aria-hidden="true" />{{ l.rerun }}</Button
        >
      </div>
      <div aria-hidden="true" class="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
        <span
          v-for="status in ORDER"
          :key="status"
          :class="cn('h-full transition-[flex-grow] duration-(--duration-slower)', BAR[status], count(status) === 0 && '-mr-0.5')"
          :style="{ flexGrow: count(status), flexBasis: 0 }"
        ></span>
      </div>
      <div v-if="present.length > 1" role="group" :aria-label="l.show" class="flex flex-wrap gap-1.5">
        <button
          v-for="status in ['all', ...present] as const"
          :key="status"
          type="button"
          :aria-pressed="shown === status"
          @click="filter = status"
          class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-line px-2.5 text-caption text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-pressed:border-transparent aria-pressed:bg-inverse aria-pressed:text-bg"
        >
          {{ l[status] }}<span class="tabular-nums">{{ status === "all" ? tests.length : count(status) }}</span>
        </button>
      </div>
    </header>
    <div v-for="suite in visible" :key="suite.name" class="border-t border-line py-2">
      <p class="px-4 py-1 font-mono text-caption wrap-anywhere text-fg-muted">{{ suite.name }}</p>
      <ul role="list">
        <li v-for="test in suite.tests" :key="test.id">
          <template v-if="test.error">
            <button
              type="button"
              :aria-expanded="toggled[test.id] ?? test.id === firstFailed"
              @click="toggled = { ...toggled, [test.id]: !(toggled[test.id] ?? test.id === firstFailed) }"
              :class="
                cn(
                  'flex w-full items-center gap-3 px-4 py-1.5 text-left',
                  'cursor-pointer transition-colors hover:bg-surface focus-visible:-outline-offset-2',
                )
              "
            >
              <StatusMark :status="MARKS[test.status]" :label="l[test.status]" />
              <span class="min-w-0 flex-1 text-small text-fg">{{ test.name }}</span>
              <span v-if="test.time !== undefined" class="shrink-0 text-caption text-fg-muted tabular-nums">{{
                formatTime(test.time)
              }}</span>
              <ChevronRightStrokeIcon
                aria-hidden="true"
                :class="
                  cn(
                    'size-3.5 shrink-0 text-fg-muted transition-transform duration-(--duration-slow)',
                    (toggled[test.id] ?? test.id === firstFailed) && 'rotate-90',
                  )
                "
              />
            </button>
            <pre
              v-if="toggled[test.id] ?? test.id === firstFailed"
              class="mt-1 mr-4 mb-2 ml-12 animate-fade-in rounded-md bg-danger-subtle px-3 py-2 font-mono text-caption wrap-anywhere whitespace-pre-wrap text-fg"
            >
<RenderNode :node="test.error" />
</pre>
          </template>
          <div v-else :class="'flex w-full items-center gap-3 px-4 py-1.5 text-left'">
            <StatusMark :status="MARKS[test.status]" :label="l[test.status]" />
            <span class="min-w-0 flex-1 text-small text-fg">{{ test.name }}</span>
            <span v-if="test.time !== undefined" class="shrink-0 text-caption text-fg-muted tabular-nums">{{ formatTime(test.time) }}</span>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>
