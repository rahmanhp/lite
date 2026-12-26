<script lang="ts">
  import { ArrowCounterClockwiseStrokeIcon, CheckCircleStrokeIcon, DotsThreeHorizontalStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Button } from "../button";
  import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu";
  import { IconButton } from "../icon-button";
  import { fill } from "../input-utils";
  import { MentionInput } from "../mention-input";
  import { PersonAvatar } from "../people-picker";
  import { ReactionBar } from "../reaction-bar";
  import { type CommentThreadProps, LABELS, type ThreadComment, withMentions } from "./comment-thread";
  import EditForm from "./EditForm.svelte";

  /** A talk about one thing on the page: the first comment, the replies, and a way to close it when it is settled. */
  let {
    ref = $bindable(null),
    comments,
    me,
    people = [],
    quote,
    maxReplies = 4,
    onReply,
    onEdit,
    onDelete,
    onReact,
    onResolvedChange,
    labels,
    class: className,
    resolved = $bindable(false),
    ...rest
  }: WithRef<CommentThreadProps, "section"> = $props();

  const setResolved = (next: boolean) => {
    resolved = next;
    onResolvedChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  let all = $state(false);
  let editing = $state<string | null>(null);
  let text = $state("");
  let mentioned = $state.raw<string[]>([]);
  let form = $state<HTMLFormElement | null>(null);
  const [first, ...replies] = $derived(comments);
  // The newest replies stay: the middle folds away.
  const hidden = $derived(all || replies.length <= maxReplies ? 0 : replies.length - Math.max(1, maxReplies - 1));
  const known = $derived([...people, ...comments.map((comment) => comment.author)]);
  const send = () => {
    if (!text.trim()) return;
    onReply?.(text.trim(), mentioned);
    text = "";
    mentioned = [];
    form?.querySelector("textarea")?.focus();
  };
</script>

{#snippet row(comment: ThreadComment | undefined)}
  {#if comment}
    <li class="group/comment flex animate-message-in gap-2.5">
      <PersonAvatar person={comment.author} class="size-8 text-caption font-semibold" />
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <div class="flex min-h-7 items-center gap-2">
          <span class="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <span class="text-small font-semibold text-fg">{comment.author.name}</span>
            <span class="text-caption text-fg-muted">
              <time datetime={comment.dateTime}>{comment.time}</time>{#if comment.edited}
                {` · ${l.edited}`}
              {/if}
            </span>
          </span>
          {#if comment.mine && (onEdit || onDelete) && editing !== comment.id}
            <DropdownMenu>
              <DropdownMenuTrigger>
                {#snippet child({ props })}
                  <IconButton
                    {...props}
                    size="sm"
                    aria-label={fill(l.actions, { name: comment.author.name })}
                    class="ml-auto size-7 text-fg-muted"
                  >
                    <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
                  </IconButton>
                {/snippet}
              </DropdownMenuTrigger>
              <DropdownMenuContent preventScroll={false} align="end" class="min-w-32">
                {#if onEdit}
                  <DropdownMenuItem onSelect={() => (editing = comment.id)}>
                    {l.edit}
                  </DropdownMenuItem>
                {/if}
                {#if onDelete}
                  <DropdownMenuItem tone="danger" onSelect={() => onDelete(comment.id)}>
                    {l.remove}
                  </DropdownMenuItem>
                {/if}
              </DropdownMenuContent>
            </DropdownMenu>
          {/if}
        </div>
        {#if editing === comment.id}
          <EditForm
            text={comment.text}
            {people}
            {l}
            onCancel={() => (editing = null)}
            onSave={(next) => {
              editing = null;
              if (next !== comment.text) onEdit?.(comment.id, next);
            }}
          />
        {:else}
          <p class="text-small wrap-anywhere whitespace-pre-wrap text-fg">
            {#each withMentions(comment.text, known) as part, i}{#if i % 2}<span class="font-medium text-link">
                  {part}
                </span>{:else}{part}{/if}{/each}
          </p>
        {/if}
        {#if comment.reactions?.length || onReact}
          <ReactionBar
            value={comment.reactions ?? []}
            canAdd={onReact !== undefined}
            onValueChange={(next) => onReact?.(comment.id, next)}
            class="mt-1"
          />
        {/if}
      </div>
    </li>
  {/if}
{/snippet}

<section
  bind:this={ref}
  data-slot="comment-thread"
  aria-label={l.thread}
  class={cn("flex w-full flex-col gap-4 rounded-lg border border-line bg-bg p-4 text-left", className)}
  {...rest}
>
  {#if quote || resolved || onResolvedChange}
    <div class="flex items-start gap-2">
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        {#if quote}
          <blockquote class="border-l-2 border-warning py-1 pl-3 text-small text-fg-muted">{quote}</blockquote>
        {/if}
        {#if resolved}
          <span class="flex h-8 animate-fade-in items-center gap-1.5 text-small font-medium text-success">
            <CheckCircleStrokeIcon aria-hidden="true" class="size-4" />
            {l.resolved}
          </span>
        {/if}
      </div>
      {#if onResolvedChange}
        <Button size="sm" variant="ghost" onclick={() => setResolved(!resolved)} class="text-fg-muted">
          {#if resolved}
            <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
          {:else}
            <CheckCircleStrokeIcon aria-hidden="true" />
          {/if}
          {resolved ? l.reopen : l.resolve}
        </Button>
      {/if}
    </div>
  {/if}
  <ul role="list" class="flex flex-col gap-4">
    {@render row(first)}
    {#if hidden > 0}
      <li>
        <Button size="sm" variant="ghost" onclick={() => (all = true)} class="ml-8 text-link">
          {hidden === 1 ? l.oneMore : fill(l.more, { count: hidden })}
        </Button>
      </li>
    {/if}
    {#each replies.slice(hidden) as reply (reply.id)}{@render row(reply)}{/each}
  </ul>
  {#if onReply && !resolved}
    <form
      bind:this={form}
      onsubmit={(event) => {
        event.preventDefault();
        send();
      }}
      class="flex gap-2.5 border-t border-line pt-4"
    >
      {#if me}
        <PersonAvatar person={me} class="mt-0.5 size-8 text-caption font-semibold" />
      {/if}
      <div class="flex min-w-0 flex-1 flex-col gap-2">
        <MentionInput
          id={`${id}-reply`}
          aria-label={l.reply}
          placeholder={l.placeholder}
          rows={1}
          {people}
          value={text}
          onValueChange={(next, ids) => {
            text = next;
            mentioned = ids;
          }}
          onkeydown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              send();
            }
          }}
        />
        {#if text.trim()}
          <div class="flex animate-fade-in justify-end">
            <Button type="submit" size="sm">
              {l.send}
            </Button>
          </div>
        {/if}
      </div>
    </form>
  {/if}
</section>
