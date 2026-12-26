<script lang="ts">
  import { tick, untrack } from "svelte";
  import { flip } from "svelte/animate";
  import { fly } from "svelte/transition";
  import { cn } from "@/lib/cn";
  import { useCalm } from "../effect-utils";
  import { LABELS, type QueueItem, type QueueProps } from "./queue";
  import Row from "./Row.svelte";

  /**
   * Messages people wrote while the assistant was busy, in the order they will be sent. Drag the handle, or use the arrow
   * keys on it, to change the order. Sits above Prompt Input and goes away when it is empty.
   */
  let { title, onItemsChange, onSendNow, onEdit, labels, class: className, items = $bindable(), ...rest }: QueueProps = $props();

  const setItems = (next: QueueItem[]) => {
    items = next;
    onItemsChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  let root = $state<HTMLElement | null>(null);
  const hint = $props.id();
  let focus: { id: string; action: string } | null = null;
  let news = $state("");
  // A moved row keeps the focus on its handle; after Remove it goes to the row that took the place.
  $effect(() => {
    void items;
    untrack(() => {
      if (!focus) return;
      const { id, action } = focus;
      focus = null;
      root?.querySelector<HTMLElement>(`[data-queue-item="${CSS.escape(id)}"] [data-action=${action}]`)?.focus();
    });
  });
  const move = (index: number, by: -1 | 1) => {
    const to = index + by;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    [next[index], next[to]] = [next[to], next[index]];
    focus = { id: items[index].id, action: "move" };
    news = l.moved(to + 1, items.length);
    setItems(next);
  };
  const remove = (index: number) => {
    const next = items.filter((_, i) => i !== index);
    const neighbor = next[Math.min(index, next.length - 1)];
    if (neighbor) focus = { id: neighbor.id, action: "remove" };
    setItems(next);
  };

  const calm = useCalm();
  const time = (duration: number) => (calm.current ? 0 : duration);
  let list = $state<HTMLElement | null>(null);
  let held = $state<{ id: string; pointer: number; start: number } | null>(null);
  let shift = $state(0);
  /** The held row follows the pointer; it changes places with a neighbor once it covers half of it. */
  const drag = async (event: PointerEvent) => {
    if (!held || !list) return;
    const rows = [...list.children] as HTMLElement[];
    const index = items.findIndex((item) => item.id === held?.id);
    const row = rows[index];
    if (!row) return;
    const top = held.start + event.clientY - held.pointer;
    const [above, below] = [rows[index - 1], rows[index + 1]];
    const to =
      above && top < above.offsetTop + above.offsetHeight / 2
        ? index - 1
        : below && top + row.offsetHeight > below.offsetTop + below.offsetHeight / 2
          ? index + 1
          : index;
    if (to !== index) {
      const next = [...items];
      [next[index], next[to]] = [next[to], next[index]];
      setItems(next);
      await tick();
    }
    shift = top - row.offsetTop;
  };
</script>

<svelte:window onpointermove={drag} onpointerup={() => (held = null)} onpointercancel={() => (held = null)} />

{#if !(items.length === 0)}
  <section
    bind:this={root}
    data-slot="queue"
    aria-label={title ?? l.title}
    class={cn("w-full rounded-lg border border-line bg-bg p-1.5 text-left", className)}
    {...rest}
  >
    <header class="flex items-center justify-between gap-3 px-2 pt-1 pb-1.5 text-caption">
      <span class="font-medium text-fg">{title ?? l.title}</span>
      <span role="status" class="text-fg-muted">{l.count(items.length)}</span>
    </header>
    <ul bind:this={list} class="relative flex flex-col">
      {#each items as item, i (item.id)}
        <li
          animate:flip={{ duration: held?.id === item.id ? 0 : time(250) }}
          in:fly={{ y: 8, duration: time(250) }}
          out:fly={{ x: 16, duration: time(150) }}
          style:transform={held?.id === item.id ? `translateY(${shift}px)` : undefined}
          data-queue-item={item.id}
          class={cn(
            "relative flex items-center gap-2 rounded-md bg-bg py-1 pr-1 pl-1 transition-shadow",
            held?.id === item.id ? "z-10 shadow-lg ring-1 ring-line" : "hover:bg-surface",
          )}
        >
          <Row
            {item}
            labels={l}
            {hint}
            dragging={held?.id === item.id}
            onGrab={(event) => {
              const row = event.currentTarget.closest("li");
              if (!row || event.button !== 0) return;
              shift = 0;
              held = { id: item.id, pointer: event.clientY, start: row.offsetTop };
            }}
            onMove={(by) => move(i, by)}
            onRemove={() => remove(i)}
            onSendNow={onSendNow && (() => onSendNow(item))}
            onEdit={onEdit && (() => onEdit(item))}
          />
        </li>
      {/each}
    </ul>
    <span id={hint} hidden>{l.moveHint}</span>
    <span role="status" class="sr-only">{news}</span>
  </section>
{/if}
