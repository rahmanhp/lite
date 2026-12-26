<script lang="ts">
  import { DotsThreeHorizontalStrokeIcon, PlusStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../dropdown-menu";
  import { IconButton } from "../icon-button";
  import { type ConversationListProps, group, LABELS } from "./conversation-list";

  /**
   * Figma `Web / Conversation List`: earlier conversations by date, with New chat on top. 260px on `surface`, 32px rows;
   * the open one is `muted`. Arrow keys move between rows; the menu of a row shows on hover, on focus and when it is open.
   */
  let {
    items,
    onValueChange,
    onNew,
    menu,
    now,
    locale = "en-US",
    labels,
    class: className,
    value = $bindable(),
    ...rest
  }: ConversationListProps = $props();

  const setValue = (next: string) => {
    value = next;
    onValueChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  let root = $state<HTMLElement | null>(null);
  const onKeyDown = (event: KeyboardEvent & { currentTarget: HTMLElement }) => {
    const rows = [...(root?.querySelectorAll<HTMLElement>("[data-slot=conversation-row]") ?? [])];
    const at = rows.indexOf(event.target as HTMLElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[event.key];
    if (at < 0 || to === undefined) return;
    event.preventDefault();
    rows[to]?.focus();
  };
</script>

<nav
  bind:this={root}
  data-slot="conversation-list"
  aria-label={l.conversations}
  onkeydown={onKeyDown}
  class={cn("flex w-65 max-w-full flex-col gap-2 bg-surface p-2", className)}
  {...rest}
>
  {#if onNew}
    <button
      type="button"
      onclick={onNew}
      class="flex h-9 shrink-0 cursor-pointer items-center gap-2.5 rounded-md border border-line bg-bg px-2.5 text-small text-fg transition-colors hover:bg-muted"
    >
      <PlusStrokeIcon aria-hidden="true" class="size-4 shrink-0" />
      {l.new}
    </button>
  {/if}
  {#if items.length === 0}
    <div class="flex flex-col items-center gap-1 px-4 py-10 text-center">
      <p class="text-small font-medium text-fg">{l.emptyTitle}</p>
      <p class="text-caption text-fg-muted">{l.emptyText}</p>
    </div>
  {:else}
    {#each group(items, now ?? new Date(), locale, l) as [name, list], i (name)}
      <div class="flex flex-col gap-0.5">
        <p id={`${id}-${i}`} class="px-2.5 py-1.5 text-caption font-medium text-fg-muted">{name}</p>
        <ul role="list" aria-labelledby={`${id}-${i}`} class="flex flex-col gap-0.5">
          {#each list as item (item.id)}
            {@const open = item.id === value}
            <li class={cn("group/row relative flex items-center rounded-md transition-colors", open ? "bg-muted" : "hover:bg-muted")}>
              <button
                type="button"
                data-slot="conversation-row"
                aria-current={open || undefined}
                onclick={() => setValue(item.id)}
                class={cn(
                  "h-8 min-w-0 flex-1 cursor-pointer rounded-md px-2.5 text-left text-small text-fg",
                  open && "font-medium",
                  menu && "pr-9",
                )}
              >
                <span class="block truncate">{item.title}</span>
              </button>
              {#if menu}
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    {#snippet child({ props })}
                      <IconButton
                        {...props}
                        size="sm"
                        aria-label={l.menu(item.title)}
                        class={cn(
                          "absolute right-1 size-6 rounded-sm text-fg-muted hover:text-fg pointer-coarse:opacity-100",
                          !open && "opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100",
                        )}
                      >
                        <DotsThreeHorizontalStrokeIcon />
                      </IconButton>
                    {/snippet}
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {@render menu(item)}
                  </DropdownMenuContent>
                </DropdownMenu>
              {/if}
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  {/if}
</nav>
