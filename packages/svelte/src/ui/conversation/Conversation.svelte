<script lang="ts">
  import { ArrowDownStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { IconButton } from "../icon-button";
  import { calm, type ConversationProps, GAP, LABELS } from "./conversation";

  /**
   * Figma `Web / Conversation`: the scrolling list of messages, 20px between turns and 640px wide at most. It fills the
   * height of its parent, follows new text, and stops as soon as the reader scrolls up. A new question moves to the top,
   * so the reply has room to grow under it. Older messages load above without a jump.
   */
  let {
    ref = $bindable(null),
    empty,
    isEmpty = false,
    follow = true,
    onReachStart,
    labels,
    class: className,
    children,
    ...rest
  }: WithRef<ConversationProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let view = $state<HTMLDivElement | null>(null);
  let list = $state<HTMLDivElement | null>(null);
  let room = $state<HTMLDivElement | null>(null);
  let atEnd = $state(true);
  const s = {
    following: true,
    top: 0,
    /** The last question when the list was last measured, and whether a new one was asked since it opened. */
    question: undefined as Element | undefined,
    asked: false,
    /** The first message and its place, to notice older messages that were added above it. */
    first: null as Element | null,
    firstTop: 0,
    loading: false,
  };
  const measure = () => {
    const el = view;
    const items = list;
    if (!el || !items) return;

    if (s.first && s.first !== items.firstElementChild && items.contains(s.first)) {
      el.scrollTop += (s.first as HTMLElement).offsetTop - s.firstTop;
      s.loading = false;
    }
    s.first = items.firstElementChild;
    s.firstTop = (s.first as HTMLElement | null)?.offsetTop ?? 0;

    const questions = items.querySelectorAll<HTMLElement>("[data-slot=message][data-from=user]");
    const question = questions[questions.length - 1];
    const isNew = question !== undefined && s.question !== undefined && s.question !== question && !s.loading;
    s.question = question;
    if (isNew) {
      s.asked = true;
      s.following = true;
      atEnd = true;
    }
    // Empty room under a short reply, so that the end of the list is where the question sits at the top.
    const height = s.asked && question ? Math.max(0, el.clientHeight - GAP - (items.offsetHeight - question.offsetTop)) : 0;
    if (room) room.style.height = `${height}px`;
    if (follow && s.following) el.scrollTo?.({ top: el.scrollHeight, behavior: isNew && !calm() ? "smooth" : "auto" });
  };
  // Any change can add a message; a reply also grows by itself (images, fonts, a resized window).
  $effect(() => {
    if (!view || !list) return;
    untrack(measure);
    const messages = new MutationObserver(measure);
    messages.observe(list, { childList: true, subtree: true, characterData: true });
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    sizes?.observe(view);
    sizes?.observe(list);
    return () => {
      messages.disconnect();
      sizes?.disconnect();
    };
  });
  const onScroll = () => {
    const el = view;
    if (!el) return;
    const end = el.scrollHeight - el.scrollTop - el.clientHeight < 32;
    // Only a move up stops following: a smooth scroll to the end passes here many times on its way.
    if (end) s.following = true;
    else if (el.scrollTop < s.top - 1) s.following = false;
    atEnd = end || s.following;
    if (el.scrollTop < 64 && el.scrollTop < s.top && onReachStart && !s.loading) {
      s.loading = true;
      onReachStart();
    } else if (el.scrollTop >= 64) {
      s.loading = false;
    }
    s.top = el.scrollTop;
  };
</script>

{#if isEmpty}
  <div bind:this={ref} data-slot="conversation" class={cn("flex h-full min-h-0 flex-col overflow-y-auto bg-bg", className)} {...rest}>
    <div class="m-auto flex w-full max-w-160 flex-col items-center gap-4 p-4">
      <Render node={empty} />
    </div>
  </div>
{:else}
  <div bind:this={ref} data-slot="conversation" class={cn("relative flex h-full min-h-0 flex-col bg-bg", className)} {...rest}>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div
      bind:this={view}
      role="log"
      aria-label={l.conversation}
      tabindex={0}
      onscroll={onScroll}
      class="min-h-0 flex-1 overflow-y-auto [overflow-anchor:none] focus-visible:-outline-offset-2"
    >
      <div bind:this={list} class="relative mx-auto flex w-full max-w-160 flex-col gap-5 p-4">
        {@render children?.()}
      </div>
      <div bind:this={room} aria-hidden="true"></div>
    </div>
    {#if !atEnd}
      <IconButton
        size="sm"
        variant="secondary"
        aria-label={l.latest}
        onclick={() => {
          const el = view;
          if (!el) return;
          s.following = true;
          atEnd = true;
          el.focus({ preventScroll: true });
          el.scrollTo({ top: el.scrollHeight, behavior: calm() ? "auto" : "smooth" });
        }}
        class="absolute bottom-3 left-1/2 -translate-x-1/2 animate-spring-in rounded-full shadow-md"
      >
        <ArrowDownStrokeIcon />
      </IconButton>
    {/if}
  </div>
{/if}
