<script setup lang="ts">
import { CheckStrokeIcon, MinusStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { Badge } from "../badge";
import { RenderNode } from "../render-node";
import { type ComparisonColumn, type ComparisonRow, LABELS } from "./comparison-table";

/** Plans or products next to each other, one feature per row. The names of the features stay in view when it scrolls sideways. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** What is compared, read by screen readers. */
  caption: string;
  columns: ComparisonColumn[];
  groups: { title?: string; rows: ComparisonRow[] }[];
  labels?: Partial<typeof LABELS>;
}
const { class: className, caption, columns, groups, labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const first = "sticky left-0 z-10 bg-bg";
</script>

<template>
  <div role="region" :aria-label="caption" :tabindex="0" class="relative w-full overflow-x-auto rounded-lg border border-line bg-bg">
    <table
      data-slot="comparison-table"
      :class="cn('w-full border-separate border-spacing-0 text-left text-small text-fg', className)"
      v-bind="$attrs"
    >
      <caption class="sr-only">
        {{
          caption
        }}
      </caption>
      <thead>
        <tr>
          <td :class="cn(first, 'w-36 min-w-36 border-b border-line sm:w-56')">
            <span class="sr-only">{{ l.feature }}</span>
          </td>
          <th
            v-for="column in columns"
            :key="column.id"
            scope="col"
            :class="cn('min-w-32 border-b border-line p-4 text-center align-top font-regular', column.badge && 'bg-surface')"
          >
            <span class="flex flex-col items-center gap-1">
              <span class="flex min-h-5 flex-wrap items-center justify-center gap-1.5 text-body font-semibold"
                >{{ column.name }}<Badge v-if="column.badge">{{ column.badge }}</Badge>
              </span>
              <span v-if="column.detail" class="text-caption text-fg-muted">
                <RenderNode :node="column.detail" />
              </span>
              <span v-if="column.action" class="mt-2 w-full">
                <RenderNode :node="column.action" />
              </span>
            </span>
          </th>
        </tr>
      </thead>
      <tbody v-for="(group, g) in groups" :key="group.title ?? g">
        <tr v-if="group.title">
          <th scope="rowgroup" :class="cn(first, 'border-b border-line px-4 pt-5 pb-2 text-caption font-semibold text-fg-muted')">
            {{ group.title }}
          </th>
          <td v-for="column in columns" :key="column.id" :class="cn('border-b border-line', column.badge && 'bg-surface')"></td>
        </tr>
        <tr v-for="(row, r) in group.rows" :key="row.label">
          <th
            scope="row"
            :class="
              cn(
                first,
                !(g === groups.length - 1 && r === group.rows.length - 1) && 'border-b border-line',
                'px-4 py-3 align-middle font-regular',
              )
            "
          >
            {{ row.label }}<span v-if="row.detail" class="block text-caption text-fg-muted"><RenderNode :node="row.detail" /></span>
          </th>
          <td
            v-for="column in columns"
            :key="column.id"
            :class="
              cn(
                !(g === groups.length - 1 && r === group.rows.length - 1) && 'border-b border-line',
                'px-4 py-3 text-center align-middle',
                column.badge && 'bg-surface',
              )
            "
          >
            <template v-if="typeof (row.values[column.id] ?? false) === 'boolean'"
              ><CheckStrokeIcon
                v-if="row.values[column.id] ?? false"
                aria-hidden="true"
                class="mx-auto size-4.5 text-link"
              /><MinusStrokeIcon v-else aria-hidden="true" class="mx-auto size-4 text-fg-subtle" />
              <span class="sr-only">{{ (row.values[column.id] ?? false) ? l.yes : l.no }}</span></template
            ><RenderNode v-else :node="row.values[column.id] ?? false" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
