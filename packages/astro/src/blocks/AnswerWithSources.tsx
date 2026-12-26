/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Card } from "@/components/ui/card/preact";
import type { MessageRating } from "@/components/ui/message-actions/message-actions";
import { MessageActions } from "@/components/ui/message-actions/preact";
import { Message } from "@/components/ui/message/preact";
import { Reasoning } from "@/components/ui/reasoning/preact";
import { SourceMark, Sources } from "@/components/ui/sources/preact";
import type { Source } from "@/components/ui/sources/sources";
import { Suggestion, Suggestions } from "@/components/ui/suggestions/preact";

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
export function AnswerWithSources() {
  const [rating, setRating] = useState<MessageRating>(null);
  const [asked, setAsked] = useState("");
  const { answer, sources } = content;
  return (
    <Card className="w-full max-w-160 gap-5 p-4 sm:p-6">
      <Message from="user">{content.question}</Message>
      <Message
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Sources items={sources} />
            <MessageActions text={answer.map((part) => part.text).join(" ")} rating={rating} onRatingChange={setRating} />
          </div>
        }
      >
        <Reasoning seconds={content.seconds}>
          {content.steps.map((step) => (
            <p key={step}>{step}</p>
          ))}
        </Reasoning>
        {answer.map((part) => (
          <p key={part.text}>
            {part.text} <SourceMark source={sources[part.source]} number={part.source + 1} />
          </p>
        ))}
      </Message>
      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <p className="text-caption font-medium text-fg-muted">{content.more}</p>
        <Suggestions layout="list" aria-label={content.more}>
          {content.suggestions.map((text) => (
            <Suggestion key={text} onSelect={(question) => setAsked(content.asked(question))}>
              {text}
            </Suggestion>
          ))}
        </Suggestions>
        <p role="status" className="text-caption text-fg-muted empty:hidden">
          {asked || null}
        </p>
      </div>
    </Card>
  );
}
