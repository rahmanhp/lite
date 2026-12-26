<script lang="ts">
  import { CancelStrokeIcon, SparkleStrokeIcon } from "@liteds/icons-svelte";
  import { Button } from "@/components/ui/button";
  import { Conversation } from "@/components/ui/conversation";
  import { IconButton } from "@/components/ui/icon-button";
  import { Message } from "@/components/ui/message";
  import { PromptInput } from "@/components/ui/prompt-input";
  import { Suggestion, Suggestions } from "@/components/ui/suggestions";
  import { TypingIndicator } from "@/components/ui/typing-indicator";

  /** Example content: replace it with your own. */
  const content = {
    title: "Q3 report",
    text: [
      "Revenue grew 12% compared with the second quarter, mostly from teams that moved to the yearly plan.",
      "Support answered faster: the first reply now takes 2 hours, down from 5. The number of questions stayed the same.",
      "Next quarter we focus on the first week after sign-up, where one in three new teams still stops.",
    ],
    open: "Ask about this page",
    panel: "Assistant",
    close: "Close assistant",
    welcome: "Ask about this page",
    suggestionsLabel: "Suggestions",
    suggestions: ["Summarize it", "What needs attention?"],
    thinking: "Reading the page",
    reply: "Revenue is up 12% and support answers faster. The weak spot is the first week: one in three new teams stops there.",
  } as const;

  /** An assistant beside the page it talks about. It opens on demand and covers the page on narrow screens. */

  let open = $state(true);
  let draft = $state("");
  let turns = $state.raw<{ from: "user" | "assistant"; text: string }[]>([]);
  let thinking = $state(false);
  let opener = $state<HTMLButtonElement | null>(null);
  // The example answers after a moment. Call your model here instead.
  $effect(() => {
    if (!thinking) return;
    const timer = setTimeout(() => {
      turns = [...turns, { from: "assistant", text: content.reply }];
      thinking = false;
    }, 1200);
    return () => clearTimeout(timer);
  });
  const send = (text: string) => {
    if (thinking) return;
    turns = [...turns, { from: "user", text }];
    thinking = true;
    draft = "";
  };
</script>

<div class="w-full @container">
  <div class="relative flex h-120 overflow-hidden rounded-lg border border-line bg-bg">
    <article class="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-4 @sm:p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-h4 font-semibold">{content.title}</h2>
        <Button bind:ref={opener} size="sm" variant="secondary" aria-expanded={open} onclick={() => (open = !open)}>
          <SparkleStrokeIcon aria-hidden="true" />
          {content.open}
        </Button>
      </div>
      {#each content.text as text (text)}
        <p class="text-small text-fg-muted">{text}</p>
      {/each}
    </article>
    {#if open}
      <aside
        aria-label={content.panel}
        class="absolute inset-0 flex flex-col bg-bg @sm:static @sm:w-75 @sm:shrink-0 @sm:border-l @sm:border-line"
      >
        <div class="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-line pr-2 pl-4">
          <h3 class="text-small font-semibold">{content.panel}</h3>
          <IconButton
            size="sm"
            aria-label={content.close}
            onclick={() => {
              open = false;
              opener?.focus();
            }}
          >
            <CancelStrokeIcon />
          </IconButton>
        </div>
        <Conversation isEmpty={turns.length === 0} class="flex-1">
          {#snippet empty()}
            <p class="text-small font-medium">{content.welcome}</p>
            <Suggestions aria-label={content.suggestionsLabel} class="justify-center">
              {#each content.suggestions as text (text)}
                <Suggestion onSelect={send}>
                  {text}
                </Suggestion>
              {/each}
            </Suggestions>
          {/snippet}
          {#each turns as turn, i}
            <Message from={turn.from} text={turn.text} />
          {/each}
          {#if thinking}
            <Message status="writing">
              <TypingIndicator label={content.thinking} />
            </Message>
          {/if}
        </Conversation>
        <div class="shrink-0 p-3 pt-0">
          <PromptInput
            bind:value={draft}
            status={thinking ? "writing" : "ready"}
            onSend={() => send(draft.trim())}
            onStop={() => (thinking = false)}
          />
        </div>
      </aside>
    {/if}
  </div>
</div>
