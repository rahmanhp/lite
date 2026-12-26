<script lang="ts">
  import { MenuStrokeIcon } from "@liteds/icons-svelte";
  import { Conversation } from "@/components/ui/conversation";
  import { ConversationList } from "@/components/ui/conversation-list";
  import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
  import { IconButton } from "@/components/ui/icon-button";
  import { AssistantMark, Message } from "@/components/ui/message";
  import { MessageActions } from "@/components/ui/message-actions";
  import { ModelPicker } from "@/components/ui/model-picker";
  import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
  import { PromptInput } from "@/components/ui/prompt-input";
  import { Suggestion, Suggestions } from "@/components/ui/suggestions";
  import { TypingIndicator } from "@/components/ui/typing-indicator";

  type Turn = { from: "user" | "assistant"; text: string };

  /** Example content: replace it with your own. */
  const content = {
    chats: "Conversations",
    open: "Open conversations",
    untitled: "New chat",
    delete: "Delete",
    models: [
      { id: "fast", name: "Fast", description: "Quick answers for daily work" },
      { id: "deep", name: "Deep", description: "Takes longer, thinks further" },
    ],
    welcome: "What are we working on?",
    suggestionsLabel: "Suggestions",
    suggestions: ["Plan a launch week", "Rewrite a paragraph", "Compare two options"],
    thinking: "Thinking",
    reply:
      "Start with the one thing people should remember, then plan each day around it: a teaser, the launch, a closer look, a customer story and a thank-you.",
    now: new Date(2026, 11, 24, 12),
    conversations: [
      { id: "launch", title: "Launch week plan", date: new Date(2026, 11, 24, 9) },
      { id: "names", title: "Names for the new plan", date: new Date(2026, 11, 23, 15) },
      { id: "survey", title: "Survey questions", date: new Date(2026, 11, 20, 11) },
    ],
    turns: {
      launch: [
        { from: "user", text: "We launch on Tuesday. What should I post on Monday?" },
        {
          from: "assistant",
          text: "Post one picture and one line that says what changes for people. Keep the name and the price for Tuesday, so the launch still has news.",
        },
      ],
      names: [
        { from: "user", text: "Give me three names for our team plan." },
        { from: "assistant", text: "Team, Studio and Together. Team is the clearest: people know what it is before they read more." },
      ],
      survey: [
        { from: "user", text: "What should I ask after someone cancels?" },
        {
          from: "assistant",
          text: "Ask one thing: what made you decide today? Leave the field open, and offer four short answers under it.",
        },
      ],
    } as Record<string, Turn[]>,
  };

  /** A whole chat app: earlier conversations, the open one, and the field to write in. The list is a drawer on narrow screens. */

  let chats = $state.raw(content.conversations);
  let turns = $state.raw(content.turns);
  let open = $state("launch");
  let drawer = $state(false);
  let draft = $state("");
  let model = $state(content.models[0].id);
  // The reply being written: how many words are on screen. The example plays it; stream your model here instead.
  let reply = $state.raw<{ chat: string; words: number } | null>(null);
  let count = 0;
  const words = content.reply.split(" ");
  const total = words.length;
  $effect(() => {
    const now = reply;
    if (!now) return;
    const timer = setTimeout(
      () => {
        if (now.words < total) {
          reply = { ...now, words: now.words + 1 };
          return;
        }
        turns = { ...turns, [now.chat]: [...(turns[now.chat] ?? []), { from: "assistant", text: content.reply }] };
        reply = null;
      },
      now.words === 0 ? 900 : 45,
    );
    return () => clearTimeout(timer);
  });
  const stop = () => {
    if (!reply) return;
    if (reply.words > 0) {
      const text = words.slice(0, reply.words).join(" ");
      turns = { ...turns, [reply.chat]: [...(turns[reply.chat] ?? []), { from: "assistant", text }] };
    }
    reply = null;
  };
  const show = (id: string) => {
    stop();
    open = id;
    drawer = false;
  };
  const send = (text: string) => {
    if (reply) return;
    let chat = open;
    if (!chats.some((item) => item.id === chat)) {
      count += 1;
      chat = `new-${count}`;
      chats = [{ id: chat, title: text, date: content.now }, ...chats];
      open = chat;
    }
    turns = { ...turns, [chat]: [...(turns[chat] ?? []), { from: "user", text }] };
    reply = { chat, words: 0 };
    draft = "";
  };
  const current = $derived(turns[open] ?? []);
</script>

{#snippet list()}
  <ConversationList
    items={chats}
    now={content.now}
    value={open}
    onValueChange={show}
    onNew={() => show("")}
    class="h-full w-full overflow-y-auto"
  >
    {#snippet menu(item)}
      <DropdownMenuItem
        tone="danger"
        onSelect={() => {
          chats = chats.filter((other) => other.id !== item.id);
          if (item.id === open) show("");
        }}
      >
        {content.delete}
      </DropdownMenuItem>
    {/snippet}
  </ConversationList>
{/snippet}

<div class="w-full @container">
  <div class="flex h-140 overflow-hidden rounded-lg border border-line bg-bg">
    <div class="hidden w-55 shrink-0 border-r border-line @sm:block">{@render list()}</div>
    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex h-12 shrink-0 items-center gap-2 border-b border-line px-4">
        <NavDrawer open={drawer} onOpenChange={(next) => (drawer = next)} title={content.chats} closeWhenWide={false}>
          {#snippet trigger()}
            <NavDrawerTrigger>
              {#snippet child({ props })}
                <IconButton {...props} size="sm" aria-label={content.open} class="-ml-2 @sm:hidden">
                  <MenuStrokeIcon />
                </IconButton>
              {/snippet}
            </NavDrawerTrigger>
          {/snippet}
          {@render list()}
        </NavDrawer>
        <h2 class="truncate text-small font-semibold">{chats.find((item) => item.id === open)?.title ?? content.untitled}</h2>
      </header>
      {#key open}
        <Conversation isEmpty={current.length === 0 && reply?.chat !== open} class="flex-1">
          {#snippet empty()}
            <AssistantMark class="size-11" />
            <p class="text-h5 font-semibold">{content.welcome}</p>
            <Suggestions aria-label={content.suggestionsLabel} class="justify-center">
              {#each content.suggestions as text (text)}
                <Suggestion onSelect={send}>
                  {text}
                </Suggestion>
              {/each}
            </Suggestions>
          {/snippet}
          {#each current as turn, i}
            {#snippet actions()}
              <MessageActions text={turn.text} />
            {/snippet}<Message from={turn.from} actions={turn.from === "assistant" ? actions : undefined} text={turn.text} />
          {/each}
          {#if reply && reply.chat === open}
            {#if reply.words === 0}
              <Message status="writing"><TypingIndicator label={content.thinking} /></Message>
            {:else}
              <Message status="writing" text={words.slice(0, reply.words).join(" ")} />
            {/if}
          {/if}
        </Conversation>
      {/key}
      <div class="shrink-0 px-4 pb-4">
        <PromptInput
          bind:value={draft}
          status={reply ? "writing" : "ready"}
          onSend={() => send(draft.trim())}
          onStop={stop}
          class="mx-auto max-w-160"
        >
          {#snippet toolbar()}
            <ModelPicker bind:value={model} models={content.models} />
          {/snippet}
        </PromptInput>
      </div>
    </div>
  </div>
</div>
