<script lang="ts">
  import { ArrowLeftStrokeIcon, PaperPlaneRightStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { Avatar, AvatarFallback } from "@/components/ui/avatar";
  import { IconButton } from "@/components/ui/icon-button";
  import { Input } from "@/components/ui/input";
  import { cn } from "@/lib/cn";

  /** Example content: replace it with your own. */
  const content = {
    title: "Messages",
    unread: "unread",
    back: "Back to messages",
    field: (name: string) => `Message ${name}`,
    placeholder: "Write a message",
    send: "Send",
    you: "You",
    now: "Now",
    chats: [
      {
        id: "dina",
        initials: "DK",
        name: "Dina Kusuma",
        time: "9:12",
        unread: true,
        messages: [
          { mine: false, text: "The new header is live on the test site.", time: "9:10" },
          { mine: false, text: "Can you check it on your phone?", time: "9:12" },
        ],
      },
      {
        id: "bima",
        initials: "BS",
        name: "Bima Surya",
        time: "Yesterday",
        unread: false,
        messages: [
          { mine: true, text: "Could you send me the numbers for the report?", time: "16:40" },
          { mine: false, text: "Sent. The totals are on the second page.", time: "16:52" },
        ],
      },
      {
        id: "nadia",
        initials: "NL",
        name: "Nadia Lestari",
        time: "Monday",
        unread: false,
        messages: [
          { mine: false, text: "Lunch on Thursday?", time: "11:03" },
          { mine: true, text: "Yes, see you at 12.", time: "11:20" },
        ],
      },
    ],
  } as const;

  type Message = { mine: boolean; text: string; time: string };

  /** Conversations between people: the list and the open chat side by side, or one at a time on narrow screens. */

  let open = $state<string>(content.chats[0].id);
  // On narrow screens only one side shows: the list, or the open chat.
  let reading = $state(false);
  let read = $state.raw<readonly string[]>([]);
  let sent = $state.raw<Record<string, Message[]>>({});
  let draft = $state("");
  let end = $state<HTMLDivElement | null>(null);
  const chat = $derived(content.chats.find((item) => item.id === open) ?? content.chats[0]);
  const messages: Message[] = $derived([...chat.messages, ...(sent[open] ?? [])]);
  $effect(() => {
    void [messages.length, open];
    return untrack(() => {
      if (end) end.scrollTop = end.scrollHeight;
    });
  });
</script>

<div class="w-full @container">
  <div class="flex h-120 overflow-hidden rounded-lg border border-line bg-bg">
    <div class={cn("w-full flex-col border-line @sm:flex @sm:w-65 @sm:shrink-0 @sm:border-r", reading ? "hidden" : "flex")}>
      <h2 class="flex h-14 shrink-0 items-center border-b border-line px-4 text-body font-semibold">
        {content.title}
      </h2>
      <ul class="flex-1 overflow-y-auto p-2">
        {#each content.chats as item (item.id)}
          {@const last = sent[item.id]?.at(-1) ?? item.messages[item.messages.length - 1]}
          {@const unread = item.unread && !read.includes(item.id)}
          <li>
            <button
              type="button"
              aria-current={item.id === open ? "true" : undefined}
              onclick={() => {
                open = item.id;
                read = [...read, item.id];
                reading = true;
                draft = "";
              }}
              class="flex w-full cursor-pointer items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-muted aria-[current=true]:@sm:bg-muted"
            >
              <Avatar aria-hidden="true" size={40}>
                <AvatarFallback>
                  {item.initials}
                </AvatarFallback>
              </Avatar>
              <span class="min-w-0 flex-1">
                <span class="flex items-baseline justify-between gap-2">
                  <span class="truncate text-small font-semibold">{item.name}</span>
                  <span class="shrink-0 text-caption text-fg-muted">{sent[item.id] ? content.now : item.time}</span>
                </span>
                <span class="flex items-center gap-2">
                  <span class={cn("min-w-0 flex-1 truncate text-caption", unread ? "font-semibold text-fg" : "text-fg-muted")}>
                    {last.text}
                  </span>
                  {#if unread}
                    <span class="size-2 shrink-0 rounded-full bg-primary"><span class="sr-only">{content.unread}</span></span>
                  {/if}
                </span>
              </span>
            </button>
          </li>
        {/each}
      </ul>
    </div>
    <section aria-label={chat.name} class={cn("min-w-0 flex-1 flex-col @sm:flex", reading ? "flex" : "hidden")}>
      <header class="flex h-14 shrink-0 items-center gap-2 border-b border-line px-4">
        <IconButton size="sm" aria-label={content.back} class="-ml-2 @sm:hidden" onclick={() => (reading = false)}>
          <ArrowLeftStrokeIcon />
        </IconButton>
        <h3 class="truncate text-small font-semibold">{chat.name}</h3>
      </header>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div
        bind:this={end}
        role="log"
        aria-label={chat.name}
        tabindex={0}
        class="flex-1 overflow-y-auto p-4 focus-visible:-outline-offset-2"
      >
        <ul class="flex flex-col gap-3">
          {#each messages as message, i}
            <li class={cn("flex max-w-4/5 flex-col gap-1", message.mine ? "items-end self-end" : "items-start")}>
              <span class="sr-only">{message.mine ? content.you : chat.name}</span>
              <p class={cn("rounded-lg px-3 py-2 text-small wrap-anywhere", message.mine ? "bg-primary text-primary-fg" : "bg-muted")}>
                {message.text}
              </p>
              <span class="text-caption text-fg-muted">{message.time}</span>
            </li>
          {/each}
        </ul>
      </div>
      <form
        class="flex shrink-0 gap-2 border-t border-line p-3"
        onsubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (!text) return;
          sent = { ...sent, [open]: [...(sent[open] ?? []), { mine: true, text, time: content.now }] };
          draft = "";
        }}
      >
        <Input
          aria-label={content.field(chat.name)}
          placeholder={content.placeholder}
          autocomplete="off"
          value={draft}
          oninput={(event) => (draft = event.currentTarget.value)}
          class="min-w-0 flex-1"
        />
        <IconButton type="submit" variant="primary" aria-label={content.send}>
          <PaperPlaneRightStrokeIcon />
        </IconButton>
      </form>
    </section>
  </div>
</div>
