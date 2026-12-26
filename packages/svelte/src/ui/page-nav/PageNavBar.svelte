<script lang="ts">
  import { ChevronDownStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { CLOSE, OPEN, type PageNavBarProps, SCROLL_SLOP } from "./page-nav";

  /** The floating card: closes on page scroll, Escape (focus goes back to the button), a tap outside or a pick. */
  let { items, label, active, class: className, ...rest }: PageNavBarProps = $props();

  let open = $state(false);
  // Height of the open list, measured when it opens (the list stays laid out inside the closed, zero-height panel).
  let height = $state(0);
  let root = $state<HTMLDivElement | null>(null);
  let button = $state<HTMLButtonElement | null>(null);
  let list = $state<HTMLElement | null>(null);
  const listId = $props.id();
  const activeLabel = $derived(items.find((item) => item.id === active)?.label ?? items[0]?.label);
  const toggle = () => {
    if (!open && list) height = list.offsetHeight;
    open = !open;
  };
  $effect(() => {
    if (!open) return;
    // Opening never scrolls the page, so a real page scroll means the reader moved on. Small shifts (scroll anchoring,
    // a mobile address bar) do not count.
    const start = window.scrollY;
    const close = () => {
      if (Math.abs(window.scrollY - start) > SCROLL_SLOP) open = false;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      open = false;
      button?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!root?.contains(event.target as Node)) open = false;
    };
    window.addEventListener("scroll", close, { passive: true });
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("scroll", close);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  });
</script>

<div
  bind:this={root}
  data-slot="page-nav-bar"
  data-state={open ? "open" : "closed"}
  class={cn(
    "fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-120 overflow-hidden rounded-xl border border-line bg-surface text-fg shadow-md wide:hidden",
    className,
  )}
  {...rest}
>
  <div
    inert={!open}
    style:height={`${open ? height : 0}px`}
    style:transition={open ? OPEN : CLOSE}
    class={cn("overflow-hidden", open ? "visible" : "invisible")}
  >
    <nav
      bind:this={list}
      id={listId}
      aria-label={label}
      class="max-h-[min(60dvh,27.5rem)] overflow-y-auto overscroll-contain border-b border-line p-2"
    >
      <ul>
        {#each items as item (item.id)}
          <li>
            <a
              href={`#${item.id}`}
              aria-current={item.id === active ? "location" : undefined}
              onclick={() => (open = false)}
              class="group flex h-10 items-center gap-3 rounded-lg px-3 text-small text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=location]:bg-muted aria-[current=location]:font-medium aria-[current=location]:text-fg"
            >
              <span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-transparent group-aria-[current=location]:bg-fg"></span>
              {item.label}
            </a>
          </li>
        {/each}
      </ul>
    </nav>
  </div>
  <button
    bind:this={button}
    type="button"
    onclick={toggle}
    aria-expanded={open}
    aria-controls={listId}
    class="flex h-12 w-full items-center gap-3 rounded-xl px-4 text-left"
  >
    <span class="shrink-0 text-caption font-medium text-fg-muted">{label}</span>
    <span class="min-w-0 flex-1 truncate text-small font-medium">
      {activeLabel}
    </span>
    <ChevronDownStrokeIcon
      aria-hidden="true"
      class={cn("size-4 shrink-0 text-fg-muted transition-transform duration-slow ease-in-out", open && "rotate-180")}
    />
  </button>
</div>
