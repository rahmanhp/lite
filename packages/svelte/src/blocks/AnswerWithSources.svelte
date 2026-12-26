<script lang="ts">
  import { Card } from "@/components/ui/card";
  import { Message } from "@/components/ui/message";
  import { MessageActions, type MessageRating } from "@/components/ui/message-actions";
  import { Reasoning } from "@/components/ui/reasoning";
  import { type Source, SourceMark, Sources } from "@/components/ui/sources";
  import { Suggestion, Suggestions } from "@/components/ui/suggestions";

  /** Example content: replace it with your own. */
  const content = {
    question: "How many vacation days can I move to next year?",
    steps: ["Looked for the leave policy of 2026.", "Checked if the rule is different for your office."],
    seconds: 6,
    answer: [
      { text: "You can move up to 5 unused days to next year.", source: 0 },
      { text: "Use them before 31 March, or they expire.", source: 0 },
      { text: "In the Jakarta office your manager has to agree by 15 December.", source: 1 },
    ],
    sources: [
      { title: "Leave policy 2026", address: "Handbook, page 12" },
      { title: "Jakarta office guide", address: "Handbook, page 4" },
      { title: "Leave calendar", address: "People team" },
    ] as Source[],
    more: "Ask next",
    suggestions: ["How many days do I have left?", "Who approves my leave?"],
    asked: (text: string) => `Asked: “${text}”`,
  };

  /** An answer people can check: a number after each claim opens its source, with feedback and the next questions. */

  let rating = $state<MessageRating>(null);
  let asked = $state("");
  const { answer, sources } = content;
</script>

<Card class="w-full max-w-160 gap-5 p-4 sm:p-6">
  <Message from="user" text={content.question} />
  <Message>
    {#snippet actions()}
      <div class="flex flex-wrap items-center gap-2">
        <Sources items={sources} />
        <MessageActions text={answer.map((part) => part.text).join(" ")} {rating} onRatingChange={(next) => (rating = next)} />
      </div>
    {/snippet}
    <Reasoning seconds={content.seconds}>
      {#each content.steps as step (step)}
        <p>{step}</p>
      {/each}
    </Reasoning>
    {#each answer as part (part.text)}
      <p>{part.text} <SourceMark source={sources[part.source]} number={part.source + 1} /></p>
    {/each}
  </Message>
  <div class="flex flex-col gap-2 border-t border-line pt-4">
    <p class="text-caption font-medium text-fg-muted">{content.more}</p>
    <Suggestions layout="list" aria-label={content.more}>
      {#each content.suggestions as text (text)}
        <Suggestion onSelect={(question) => (asked = content.asked(question))}>
          {text}
        </Suggestion>
      {/each}
    </Suggestions>
    <p role="status" class="text-caption text-fg-muted empty:hidden">{asked || null}</p>
  </div>
</Card>
