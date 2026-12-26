<script lang="ts">
  import { type Turn } from "./live-chat";
  import { onMount, untrack } from "svelte";
  import { ContextMeter } from "@/components/ui/context-meter";
  import { Conversation } from "@/components/ui/conversation";
  import { AssistantMark, Message } from "@/components/ui/message";
  import { PromptInput } from "@/components/ui/prompt-input";
  import { Suggestion, Suggestions } from "@/components/ui/suggestions";
  import { TypingIndicator } from "@/components/ui/typing-indicator";
  import { chatDemo as c } from "@/content/chat-demo";

  /** A whole chat: type a message and a reply is written word by word. `empty` starts with the welcome. */
  let { empty = false }: { empty?: boolean } = $props();

  let turns = $state.raw<Turn[]>(untrack(() => (empty ? [] : c.conversation.messages.map((message, id) => ({ id, ...message })))));
  let value = $state("");
  let replies = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  onMount(() => () => clearTimeout(timer));
  const last = $derived(turns[turns.length - 1]);
  const writing = $derived(last?.status !== undefined);
  const send = (text: string) => {
    const words = c.conversation.replies[replies % c.conversation.replies.length].split(" ");
    replies += 1;
    const id = turns.length;
    turns = [...turns, { id, from: "user", text }, { id: id + 1, from: "assistant", text: "", status: "waiting" }];
    value = "";
    const write = (count: number) => {
      const status = count < words.length ? ("writing" as const) : undefined;
      turns = turns.map((turn) => (turn.id === id + 1 ? { ...turn, text: words.slice(0, count).join(" "), status } : turn));
      if (status) timer = setTimeout(() => write(count + 1), 70);
    };
    timer = setTimeout(() => write(1), 1200);
  };
  const stop = () => {
    clearTimeout(timer);
    turns = turns.filter((turn) => turn.text !== "").map((turn) => ({ ...turn, status: undefined }));
  };
</script>

<div class="flex h-105 w-full max-w-160 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left">
  <Conversation isEmpty={turns.length === 0} class="h-auto flex-1" labels={{ conversation: c.conversation.height }}>
    {#snippet empty()}
      <div class="flex flex-col items-center gap-3">
        <AssistantMark class="size-11" />
        <p class="text-h5 text-fg">{c.conversation.welcome}</p>
      </div>
      <Suggestions layout="list" aria-label={c.suggestionsLabel}>
        {#each c.suggestions as text (text)}
          <Suggestion onSelect={send}>
            {text}
          </Suggestion>
        {/each}
      </Suggestions>
    {/snippet}
    {#each turns as turn (turn.id)}
      {#if turn.status === "waiting"}
        <TypingIndicator label={c.thinking} />
      {:else}
        <Message from={turn.from} status={turn.status ?? "done"} text={turn.text} />
      {/if}
    {/each}
  </Conversation>
  <PromptInput bind:value status={writing ? "writing" : "ready"} onSend={() => send(value.trim())} onStop={stop} class="gap-0 px-3 pb-3">
    {#snippet toolbar()}
      <ContextMeter used={64_000} total={200_000} class="px-2" />
    {/snippet}
  </PromptInput>
</div>
