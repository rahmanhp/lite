<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { fill } from "../input-utils";
import { RenderNode } from "../render-node";
import CopyAction from "./CopyAction.vue";
import { type KeyValueItem, LABELS } from "./key-value-list";

/** The facts about one thing, such as an order or a server: each name with its value. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "layout"> {
  class?: HTMLAttributes["class"];
  items: KeyValueItem[];
  /** `rows` has the name left and the value right, `stacked` has the value under the name, `grid` sets those in columns. */
  layout?: "rows" | "stacked" | "grid";
  labels?: Partial<typeof LABELS>;
}
const { class: className, items, layout = "rows", labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
</script>

<template>
  <div class="@container w-full">
    <dl
      data-slot="key-value-list"
      :class="
        cn(
          'w-full text-left',
          layout === 'rows' && 'divide-y divide-line',
          layout === 'stacked' && 'flex flex-col gap-4',
          layout === 'grid' && 'grid grid-cols-1 gap-x-6 gap-y-4 @min-[22rem]:grid-cols-2 @min-[40rem]:grid-cols-3',
          className,
        )
      "
      v-bind="$attrs"
    >
      <div
        v-for="item in items"
        :key="item.label"
        :class="
          cn(
            'flex min-w-0',
            layout === 'rows'
              ? 'min-h-11 flex-col justify-center gap-0.5 py-2 @min-[22rem]:flex-row @min-[22rem]:items-center @min-[22rem]:justify-between @min-[22rem]:gap-4'
              : 'flex-col gap-1',
          )
        "
      >
        <dt class="flex shrink-0 items-center gap-2 text-small text-fg-muted [&_svg]:size-4 [&_svg]:shrink-0">
          <RenderNode :node="item.icon" />
          {{ item.label }}
        </dt>
        <dd
          :class="
            cn(
              'flex min-w-0 items-center gap-1 text-small font-medium text-fg',
              layout === 'rows' && '@min-[22rem]:justify-end @min-[22rem]:text-right',
            )
          "
        >
          <span v-if="item.value === undefined || item.value === null || item.value === ''" class="font-regular text-fg-muted">
            {{ l.empty }}
          </span>
          <span v-else class="min-w-0 wrap-anywhere">
            <RenderNode :node="item.value" />
          </span>
          <CopyAction v-if="item.copy !== undefined" :text="item.copy" :label="fill(l.copy, { name: item.label })" :done="l.copied" />
        </dd>
      </div>
    </dl>
  </div>
</template>
