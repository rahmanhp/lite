<script lang="ts" generics="Card extends KanbanCard">
  import { DragDropProvider, DragOverlay } from "@dnd-kit/svelte";
  import { DotsThreeHorizontalStrokeIcon, PlusStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { toneSolid } from "../data-utils";
  import { dragSetup, spaceSensors } from "../drag-utils";
  import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../dropdown-menu";
  import { IconButton } from "../icon-button";
  import { fill } from "../input-utils";
  import Column from "./Column.svelte";
  import Item from "./Item.svelte";
  import { CARD, type KanbanCard, type KanbanColumn, type KanbanProps, LABELS, put } from "./kanban";

  /** Work in columns from start to done. Cards move by mouse, by touch (hold first), with the keys, or from their menu. */
  let {
    ref = $bindable(null),
    columns,
    defaultCards = [],
    onCardsChange,
    renderCard,
    onCardSelect,
    onAdd,
    labels,
    class: className,
    cards = $bindable(defaultCards),
    ...rest
  }: WithRef<KanbanProps<Card>, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const drag = untrack(() => dragSetup(l.help, { sensors: spaceSensors }));
  const setCards = (next: Card[]) => {
    cards = next;
    onCardsChange?.(next);
  };
  // While a card is held, the board shows where it would land; the parent hears about it at the drop.
  let draft = $state.raw<Card[] | null>(null);
  let held = $state<string | null>(null);
  let said = $state("");
  const shown = $derived(draft ?? cards);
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
  const moveTo = (card: Card, column: KanbanColumn) => {
    const next = put(cards, card.id, column.id);
    setCards(next);
    said = say(l.dropped, next, card.id);
  };
  const heldCard = $derived(shown.find((card) => card.id === held));
</script>

{#snippet body(card: Card)}
  {#if renderCard}
    {@render renderCard(card)}
  {:else}
    <span class="pr-7 text-small font-medium text-fg">{card.title}</span>
    {#if card.meta}
      <span class="flex flex-wrap items-center gap-2 text-caption text-fg-muted">
        <Render node={card.meta} />
      </span>
    {/if}
  {/if}
{/snippet}

<DragDropProvider
  {...drag}
  onDragStart={({ operation: { source } }) => {
    held = String(source?.id);
    draft = cards;
    said = say(l.picked, cards, held);
  }}
  onDragOver={(event) => {
    // The cards follow `draft`; without this, dnd-kit would move the elements itself.
    event.preventDefault();
    const { source, target } = event.operation;
    if (!source || !target) return;
    const next = land(shown, String(source.id), String(target.id));
    if (next === shown) return;
    draft = next;
    said = say(l.moved, next, String(source.id));
  }}
  onDragEnd={({ operation: { source }, canceled }) => {
    const next = canceled ? cards : shown;
    if (next.some((card, i) => card.id !== cards[i]?.id || card.column !== cards[i]?.column)) setCards(next);
    said = say(canceled ? l.cancelled : l.dropped, next, String(source?.id));
    draft = null;
    held = null;
  }}
>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    bind:this={ref}
    data-slot="kanban"
    role="region"
    aria-label={l.board}
    tabindex={0}
    class={cn("relative flex w-full items-start gap-4 overflow-x-auto overscroll-x-contain pb-2 text-left", className)}
    {...rest}
  >
    {#each columns as column (column.id)}
      {@const own = inColumn(shown, column.id)}
      {@const over = column.limit !== undefined && own.length > column.limit}
      <Column id={column.id} label={column.title}>
        <div class="flex h-8 items-center gap-2 px-1">
          <span aria-hidden="true" class={cn("size-2 shrink-0 rounded-full", toneSolid[column.tone ?? "neutral"])}></span>
          <h3 class="min-w-0 truncate text-small font-semibold text-fg">{column.title}</h3>
          <span class={cn("text-caption tabular-nums", over ? "font-semibold text-danger" : "text-fg-muted")}>
            <span aria-hidden="true">
              {own.length}{#if column.limit !== undefined}
                {`/${column.limit}`}
              {/if}
            </span><span class="sr-only">
              {fill(l.count, { count: own.length })}{#if over}
                {`, ${l.over}`}
              {/if}
            </span>
          </span>
          {#if onAdd}
            <IconButton
              size="sm"
              aria-label={fill(l.add, { column: column.title })}
              onclick={() => onAdd(column.id)}
              class="ml-auto text-fg-muted"
            >
              <PlusStrokeIcon aria-hidden="true" />
            </IconButton>
          {/if}
        </div>
        <ul role="list" class="flex min-h-20 flex-col gap-2">
          {#each own as card, index (card.id)}
            <Item id={card.id} {index} column={column.id} onSelect={onCardSelect && (() => onCardSelect(card))}>
              {#snippet menu()}
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    {#snippet child({ props })}
                      <IconButton
                        {...props}
                        size="sm"
                        aria-label={fill(l.menu, { name: card.title })}
                        class="absolute top-1.5 right-1.5 size-7 text-fg-muted"
                      >
                        <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
                      </IconButton>
                    {/snippet}
                  </DropdownMenuTrigger>
                  <DropdownMenuContent preventScroll={false} align="end" class="min-w-40">
                    <DropdownMenuLabel>
                      {l.moveTo}
                    </DropdownMenuLabel>
                    {#each columns.filter((other) => other.id !== card.column) as other (other.id)}
                      <DropdownMenuItem onSelect={() => moveTo(card, other)}>
                        <span aria-hidden="true" class={cn("size-2 rounded-full", toneSolid[other.tone ?? "neutral"])}></span>
                        {other.title}
                      </DropdownMenuItem>
                    {/each}
                  </DropdownMenuContent>
                </DropdownMenu>
              {/snippet}
              {@render body(card)}
            </Item>
          {/each}
          {#if own.length === 0}
            <li class="flex h-20 items-center justify-center rounded-md border border-dashed border-line-strong text-caption text-fg-muted">
              {l.empty}
            </li>
          {/if}
        </ul>
      </Column>
    {/each}
  </div>
  <!-- Out of the flow, so its empty box takes no gap in a flex parent. -->
  <div class="absolute">
    <DragOverlay>
      {#if heldCard}
        <div class={cn(CARD, "rotate-2 cursor-grabbing border-line-strong text-left shadow-lg")}>{@render body(heldCard)}</div>
      {/if}
    </DragOverlay>
  </div>
  <span role="status" class="sr-only">{said}</span>
</DragDropProvider>
