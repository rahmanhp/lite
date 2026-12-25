<script setup lang="ts">
import { BrainStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-vue";
import { CollapsibleContent, CollapsibleRoot, type CollapsibleRootProps, CollapsibleTrigger } from "reka-ui";
import { computed, type HTMLAttributes, ref } from "vue";
import { cn } from "@/lib/cn";
import { Spinner } from "../spinner";
import { LABELS } from "./reasoning";

/**
 * Figma `Web / Reasoning`: a quiet header (28px) that says the assistant is thinking, then how long it took, and opens
 * the steps next to a 2px line. Closed by default, so the reply comes first.
 */

interface Props extends /* @vue-ignore */ CollapsibleRootProps {
  class?: HTMLAttributes["class"];
  open?: boolean;
  onOpenchange?: (open: boolean) => void;
  status?: "thinking" | "done";
  /** Time shown in the label once it is done. */
  seconds?: number;
  /** Open while it thinks. It closes by itself when it is done, unless the person used the header. */
  defaultOpen?: boolean;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  open = undefined,
  onOpenchange: onOpenChange,
  status = "done",
  seconds,
  defaultOpen = false,
  labels,
} = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const thinking = computed(() => status === "thinking");
const choice = ref<boolean | null>(null);
const isOpen = computed(() => open ?? choice.value ?? (thinking.value && defaultOpen));
const row = "flex min-h-7 w-fit items-center gap-2 rounded-sm text-left text-small text-fg-muted";

function onCollapsibleRootUpdateOpen(next: boolean) {
  choice.value = next;
  onOpenChange?.(next);
}
</script>

<template>
  <CollapsibleRoot
    data-slot="reasoning"
    :data-status="status"
    :open="isOpen"
    @update:open="onCollapsibleRootUpdateOpen"
    :class="cn('w-full', className)"
  >
    <CollapsibleTrigger v-if="$slots.default" :class="cn(row, 'group cursor-pointer transition-colors hover:text-fg')">
      <Spinner v-if="thinking" :size="16" /><BrainStrokeIcon v-else aria-hidden="true" class="size-4 shrink-0" />{{
        thinking ? l.thinking : l.done(seconds)
      }}<ChevronDownStrokeIcon
        aria-hidden="true"
        class="size-3.5 shrink-0 transition-transform duration-(--duration-slow) group-data-[state=open]:rotate-180"
      />
    </CollapsibleTrigger>
    <div v-else :class="row">
      <Spinner v-if="thinking" :size="16" /><BrainStrokeIcon v-else aria-hidden="true" class="size-4 shrink-0" />{{
        thinking ? l.thinking : l.done(seconds)
      }}
    </div>
    <!-- The steps are never read out loud while they are written; only the start is announced. -->
    <span role="status" class="sr-only">{{ thinking ? l.thinking : "" }}</span>
    <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapse-out data-[state=open]:animate-collapse-in">
      <div class="mt-2 flex flex-col gap-2.5 border-l-2 border-line pl-4 text-small text-fg-muted">
        <slot />
      </div>
    </CollapsibleContent>
  </CollapsibleRoot>
</template>
