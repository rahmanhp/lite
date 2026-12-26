<script setup lang="ts" generic="Card extends KanbanCard">
import { DragDropProvider, type DragEndEvent, type DragOverEvent, DragOverlay, type DragStartEvent } from "@dnd-kit/vue";
import { DotsThreeHorizontalStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, shallowRef } from "vue";
import { cn } from "@/lib/cn";
import { toneSolid } from "../data-utils";
import { dragPlugins, spaceSensors } from "../drag-utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../dropdown-menu";
import { IconButton } from "../icon-button";
import { fill, useControlled } from "../input-utils";
import { RenderNode } from "../render-node";
import Column from "./Column.vue";
import Item from "./Item.vue";
import { CARD, type KanbanCard, type KanbanColumn, LABELS, put } from "./kanban";

/** Work in columns from start to done. Cards move by mouse, by touch (hold first), with the keys, or from their menu. */

defineOptions({ inheritAttrs: false });
const {
  class: className,
  columns,
  cards: cardsProp,
  defaultCards = [],
  onCardSelect,
  onAdd,
  labels,
} = defineProps<
  {
    class?: HTMLAttributes["class"];
    columns: KanbanColumn[];
    /** All cards, in the order they have in their columns. */
    cards?: Card[];
    defaultCards?: Card[];
    onCardSelect?: (card: Card) => void;
    /** Adds a + button to each column. */
    onAdd?: (column: string) => void;
    labels?: Partial<typeof LABELS>;
  } & /* @vue-ignore */ HTMLAttributes
>();
const emit = defineEmits<{
  "update:cards": [cards: Card[]];
}>();

defineSlots<{
  /** The content of a card, in place of the title and `meta`. */
  card?: (props: { card: Card }) => unknown;
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const cards = useControlled(
  () => cardsProp,
  defaultCards,
  (next) => emit("update:cards", next),
);
/** While a card is held, the board shows where it would land; the parent hears about it at the drop. */
const draft = shallowRef<Card[] | null>(null);
const held = ref<string | null>(null);
const said = ref("");
const shown = computed(() => draft.value ?? cards.value);
const inColumn = (list: Card[], column: string) => list.filter((card) => card.column === column);
const columnOf = (list: Card[], key: string) =>
  columns.find((column) => column.id === key)?.id ?? list.find((card) => card.id === key)?.column;

/** The board after the held card is dropped on `over`. */
const land = (list: Card[], active: string, over: string) => {
  const target = columnOf(list, over);
  if (target === undefined || active === over) return list;
  if (over === target) return columnOf(list, active) === target ? list : put(list, active, target);
  const own = inColumn(list, target).map((card) => card.id);
  const [from, to] = [own.indexOf(active), own.indexOf(over)];
  // Going down in the same column it takes the place after the card under it.
  return put(list, active, target, from >= 0 && from < to ? (own[to + 1] ?? undefined) : over);
};
const say = (text: string, list: Card[], key: string) => {
  const card = list.find((item) => item.id === key);
  if (!card) return "";
  const own = inColumn(list, card.column);
  return fill(text, {
    name: card.title,
    column: columns.find((column) => column.id === card.column)?.title ?? "",
    position: own.indexOf(card) + 1,
    total: own.length,
  });
};

const onDragStart = ({ operation: { source } }: DragStartEvent) => {
  held.value = String(source?.id);
  draft.value = cards.value;
  said.value = say(l.value.picked, cards.value, held.value);
};
const onDragOver = (event: DragOverEvent) => {
  // The cards follow `draft`; without this, dnd-kit would move the elements itself.
  event.preventDefault();
  const { source, target } = event.operation;
  if (!source || !target) return;
  const next = land(shown.value, String(source.id), String(target.id));
  if (next === shown.value) return;
  draft.value = next;
  said.value = say(l.value.moved, next, String(source.id));
};
const onDragEnd = ({ operation: { source }, canceled }: DragEndEvent) => {
  const next = canceled ? cards.value : shown.value;
  if (next.some((card, i) => card.id !== cards.value[i]?.id || card.column !== cards.value[i]?.column)) cards.value = next;
  said.value = say(canceled ? l.value.cancelled : l.value.dropped, next, String(source?.id));
  draft.value = null;
  held.value = null;
};
const moveTo = (card: Card, column: KanbanColumn) => {
  const next = put(cards.value, card.id, column.id);
  cards.value = next;
  said.value = say(l.value.dropped, next, card.id);
};
const heldCard = computed(() => shown.value.find((card) => card.id === held.value));
</script>

<template>
  <DragDropProvider
    :plugins="dragPlugins(l.help)"
    :sensors="spaceSensors"
    @drag-start="onDragStart"
    @drag-over="onDragOver"
    @drag-end="onDragEnd"
  >
    <div
      data-slot="kanban"
      role="region"
      :aria-label="l.board"
      :tabindex="0"
      :class="cn('relative flex w-full items-start gap-4 overflow-x-auto overscroll-x-contain pb-2 text-left', className)"
      v-bind="$attrs"
    >
      <Column v-for="column in columns" :key="column.id" :id="column.id" :label="column.title">
        <div class="flex h-8 items-center gap-2 px-1">
          <span aria-hidden="true" :class="cn('size-2 shrink-0 rounded-full', toneSolid[column.tone ?? 'neutral'])"></span>
          <h3 class="min-w-0 truncate text-small font-semibold text-fg">{{ column.title }}</h3>
          <span
            :class="
              cn(
                'text-caption tabular-nums',
                column.limit !== undefined && inColumn(shown, column.id).length > column.limit
                  ? 'font-semibold text-danger'
                  : 'text-fg-muted',
              )
            "
          >
            <span aria-hidden="true"
              >{{ inColumn(shown, column.id).length }}<template v-if="column.limit !== undefined">{{ `/${column.limit}` }}</template>
            </span>
            <span class="sr-only"
              >{{ fill(l.count, { count: inColumn(shown, column.id).length })
              }}<template v-if="column.limit !== undefined && inColumn(shown, column.id).length > column.limit">{{
                `, ${l.over}`
              }}</template>
            </span>
          </span>
          <IconButton
            v-if="onAdd"
            size="sm"
            :aria-label="fill(l.add, { column: column.title })"
            @click="onAdd(column.id)"
            class="ml-auto text-fg-muted"
          >
            <PlusStrokeIcon aria-hidden="true" />
          </IconButton>
        </div>
        <ul role="list" class="flex min-h-20 flex-col gap-2">
          <Item
            v-for="(card, index) in inColumn(shown, column.id)"
            :key="card.id"
            :id="card.id"
            :index="index"
            :column="column.id"
            :on-select="onCardSelect ? () => onCardSelect(card) : undefined"
          >
            <template #menu
              ><DropdownMenu :modal="false">
                <DropdownMenuTrigger as-child>
                  <IconButton
                    size="sm"
                    :aria-label="fill(l.menu, { name: card.title })"
                    class="absolute top-1.5 right-1.5 size-7 text-fg-muted"
                  >
                    <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
                  </IconButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" class="min-w-40">
                  <DropdownMenuLabel>{{ l.moveTo }}</DropdownMenuLabel>
                  <DropdownMenuItem
                    v-for="other in columns.filter((other) => other.id !== card.column)"
                    :key="other.id"
                    @select="moveTo(card, other)"
                  >
                    <span aria-hidden="true" :class="cn('size-2 rounded-full', toneSolid[other.tone ?? 'neutral'])"></span
                    >{{ other.title }}</DropdownMenuItem
                  >
                </DropdownMenuContent>
              </DropdownMenu></template
            >
            <slot v-if="$slots.card" name="card" :card="card" /><template v-else>
              <span class="pr-7 text-small font-medium text-fg">{{ card.title }}</span>
              <span v-if="card.meta" class="flex flex-wrap items-center gap-2 text-caption text-fg-muted">
                <RenderNode :node="card.meta" />
              </span>
            </template>
          </Item>
          <li
            v-if="inColumn(shown, column.id).length === 0"
            class="flex h-20 items-center justify-center rounded-md border border-dashed border-line-strong text-caption text-fg-muted"
          >
            {{ l.empty }}
          </li>
        </ul>
      </Column>
    </div>
    <DragOverlay>
      <div v-if="heldCard" :class="cn(CARD, 'rotate-2 cursor-grabbing border-line-strong text-left shadow-lg')">
        <slot v-if="$slots.card" name="card" :card="heldCard" /><template v-else>
          <span class="pr-7 text-small font-medium text-fg">{{ heldCard.title }}</span>
          <span v-if="heldCard.meta" class="flex flex-wrap items-center gap-2 text-caption text-fg-muted">
            <RenderNode :node="heldCard.meta" />
          </span>
        </template>
      </div>
    </DragOverlay>
    <span role="status" class="sr-only">{{ said }}</span>
  </DragDropProvider>
</template>
