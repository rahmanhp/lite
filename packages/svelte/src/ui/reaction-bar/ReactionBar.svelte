<script lang="ts">
  import { DotsThreeHorizontalStrokeIcon, SmileyStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { EmojiPicker } from "../emoji-picker";
  import { fill } from "../input-utils";
  import { Popover, PopoverContent, PopoverTrigger } from "../popover";
  import { LABELS, type Reaction, type ReactionBarProps } from "./reaction-bar";

  /** Emoji under a message or a post. Press one to join or to take yours back. */
  let {
    ref = $bindable(null),
    defaultValue = [],
    onValueChange,
    quick = ["👍", "❤️", "😂", "🎉", "👀"],
    canAdd = true,
    labels,
    class: className,
    value = $bindable(defaultValue),
    ...rest
  }: WithRef<ReactionBarProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setValue = (next: Reaction[]) => {
    value = next;
    onValueChange?.(next);
  };
  let open = $state(false);
  let all = $state(false);
  const toggle = (emoji: string) => {
    const old = value.find((item) => item.emoji === emoji);
    if (!old) return setValue([...value, { emoji, count: 1, mine: true }]);
    const count = old.count + (old.mine ? -1 : 1);
    setValue(
      count === 0 ? value.filter((item) => item !== old) : value.map((item) => (item === old ? { ...old, count, mine: !old.mine } : item)),
    );
  };
  const choose = (emoji: string) => {
    // Choosing one again in the panel keeps it: people expect "add" to add.
    if (!value.find((item) => item.emoji === emoji)?.mine) toggle(emoji);
    open = false;
  };
  const who = (reaction: Reaction) => {
    const names = [...(reaction.mine ? [l.you] : []), ...(reaction.people ?? [])];
    if (names.length === reaction.count) return fill(l.who, { emoji: reaction.emoji, names: names.join(", ") });
    return fill(reaction.count === 1 ? l.one : l.many, { emoji: reaction.emoji, count: reaction.count });
  };
</script>

<div
  bind:this={ref}
  data-slot="reaction-bar"
  role="group"
  aria-label={l.reactions}
  class={cn("flex flex-wrap items-center gap-1.5", className)}
  {...rest}
>
  {#each value as reaction (reaction.emoji)}
    <button
      type="button"
      aria-pressed={reaction.mine ?? false}
      title={who(reaction)}
      onclick={() => toggle(reaction.emoji)}
      class={cn(
        "relative inline-flex h-7 animate-spring-in cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-caption font-medium tabular-nums transition-colors select-none active:scale-95",
        reaction.mine
          ? "border-primary bg-primary-subtle text-link"
          : "border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg",
      )}
    >
      <span class="sr-only">{who(reaction)}</span>
      <span aria-hidden="true" class="text-small leading-none">{reaction.emoji}</span>
      <!-- A new number slides in. -->
      {#key reaction.count}
        <span aria-hidden="true" class="animate-message-in">{reaction.count}</span>
      {/key}
    </button>
  {/each}
  {#if canAdd}
    <Popover
      {open}
      onOpenChange={(next) => {
        open = next;
        if (next) all = false;
      }}
    >
      <PopoverTrigger>
        {#snippet child({ props })}
          <button
            {...props}
            type="button"
            aria-label={l.add}
            class="inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-line text-fg-muted transition-colors hover:border-line-strong hover:bg-muted hover:text-fg data-[state=open]:bg-muted"
          >
            <SmileyStrokeIcon aria-hidden="true" class="size-4" />
          </button>
        {/snippet}
      </PopoverTrigger>
      <PopoverContent
        aria-label={l.add}
        collisionPadding={8}
        class={all ? "w-auto p-0" : "w-auto flex-row items-center gap-0.5 rounded-full p-1"}
      >
        {#if all}
          <EmojiPicker onSelect={choose} />
        {:else}
          {#each quick as emoji (emoji)}
            <button
              type="button"
              aria-label={emoji}
              onclick={() => choose(emoji)}
              class="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-h4 leading-none transition-transform hover:scale-120 hover:bg-muted"
            >
              {emoji}
            </button>
          {/each}
          <button
            type="button"
            aria-label={l.more}
            onclick={() => (all = true)}
            class="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-muted hover:text-fg"
          >
            <DotsThreeHorizontalStrokeIcon aria-hidden="true" class="size-5" />
          </button>
        {/if}
      </PopoverContent>
    </Popover>
  {/if}
</div>
