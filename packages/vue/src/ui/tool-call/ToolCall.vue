<script setup lang="ts">
import { ChevronDownStrokeIcon, WarningCircleStrokeIcon, WrenchStrokeIcon } from "@liteds/icons-vue";
import { CollapsibleContent, CollapsibleRoot, type CollapsibleRootProps, CollapsibleTrigger } from "reka-ui";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { Spinner } from "../spinner";
import Data from "./Data.vue";
import { LABELS } from "./tool-call";

/**
 * Figma `Web / Tool Call`: one thing the assistant does with a tool. A bordered card (radius lg) with a 32px icon tile,
 * the name and one line of details; the header opens the input and output. Closed by default, also after an error.
 */

interface Props extends /* @vue-ignore */ CollapsibleRootProps {
  class?: HTMLAttributes["class"];
  /** What the tool does, for people: a verb and an object, such as "Search files". */
  name: string;
  status?: "running" | "done" | "error";
  /** One line: what it is doing, what came out, or what went wrong. */
  details?: string;
  /** The exact data, shown when it is open. Objects are written as JSON. */
  input?: string | object;
  output?: string | object;
  /** Icon of the tool. A wrench when left out. */
  icon?: string;
  /** Shows Try again after an error. */
  onRetry?: () => void;
  labels?: Partial<typeof LABELS>;
}
const { class: className, name, status = "running", details, input, output, icon, onRetry, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const failed = computed(() => status === "error");
const hasData = computed(() => input !== undefined || output !== undefined);
const row = "flex min-w-0 flex-1 items-center gap-3";
</script>

<template>
  <CollapsibleRoot
    data-slot="tool-call"
    :data-status="status"
    :class="cn('w-full rounded-lg border border-line bg-bg px-3 py-2.5', className)"
  >
    <div class="flex items-center gap-3">
      <CollapsibleTrigger v-if="hasData" :class="cn(row, 'group cursor-pointer rounded-md')">
        <span
          aria-hidden="true"
          :class="
            cn(
              'flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4',
              failed ? 'bg-danger-subtle text-danger' : 'bg-muted text-fg-muted',
            )
          "
        >
          <Spinner v-if="status === 'running'" :size="16" class="[&_circle]:stroke-line-strong" />
          <WarningCircleStrokeIcon v-else-if="failed" />
          <template v-else>
            <slot name="icon">
              <template v-if="icon">{{ icon }}</template>
              <WrenchStrokeIcon v-else />
            </slot>
          </template>
        </span>
        <span class="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
          <span class="text-small font-medium text-fg">{{ name }}</span>
          <span v-if="details" :class="cn('text-caption', failed ? 'text-danger' : 'text-fg-muted')">{{ details }}</span>
        </span>
        <ChevronDownStrokeIcon
          aria-hidden="true"
          class="size-4 shrink-0 text-fg-muted transition-transform duration-(--duration-slow) group-data-[state=open]:rotate-180"
        />
      </CollapsibleTrigger>
      <div v-else :class="row">
        <span
          aria-hidden="true"
          :class="
            cn(
              'flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4',
              failed ? 'bg-danger-subtle text-danger' : 'bg-muted text-fg-muted',
            )
          "
        >
          <Spinner v-if="status === 'running'" :size="16" class="[&_circle]:stroke-line-strong" />
          <WarningCircleStrokeIcon v-else-if="failed" />
          <template v-else>
            <slot name="icon">
              <template v-if="icon">{{ icon }}</template>
              <WrenchStrokeIcon v-else />
            </slot>
          </template>
        </span>
        <span class="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
          <span class="text-small font-medium text-fg">{{ name }}</span>
          <span v-if="details" :class="cn('text-caption', failed ? 'text-danger' : 'text-fg-muted')">{{ details }}</span>
        </span>
      </div>
      <Button v-if="failed && onRetry" size="sm" variant="secondary" @click="onRetry">{{ l.retry }}</Button>
    </div>
    <!-- Announces the start and the result once, not every change of the details. -->
    <span role="status" class="sr-only">{{ status === "running" ? name : [name, details].filter(Boolean).join(", ") }}</span>
    <CollapsibleContent
      v-if="hasData"
      class="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in"
    >
      <div class="flex flex-col gap-3 pt-3">
        <Data v-if="input !== undefined" :label="l.input" :value="input" />
        <Data v-if="output !== undefined" :label="l.output" :value="output" />
      </div>
    </CollapsibleContent>
  </CollapsibleRoot>
</template>
