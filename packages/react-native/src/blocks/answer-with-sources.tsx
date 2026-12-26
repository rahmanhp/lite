import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { Message } from "@/components/ui/message";
import { MessageActions, type MessageRating } from "@/components/ui/message-actions";
import { Reasoning } from "@/components/ui/reasoning";
import { SourceMark, Sources, type Source } from "@/components/ui/sources";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { Text } from "@/components/ui/text";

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
    <Card w="100%" maxW={640} gap={5} p={4}>
      <Message from="user">{content.question}</Message>
      <Message
        actions={
          <Box row wrap align="center" gap={2}>
            <Sources items={sources} />
            <MessageActions text={answer.map((part) => part.text).join(" ")} rating={rating} onRatingChange={setRating} />
          </Box>
        }
      >
        <Reasoning seconds={content.seconds}>
          {content.steps.map((step) => (
            <Box key={step}>
              <Text>{step}</Text>
            </Box>
          ))}
        </Reasoning>
        {answer.map((part) => (
          <Box key={part.text}>
            <Text>{part.text}</Text>
            <SourceMark source={sources[part.source]} number={part.source + 1} />
          </Box>
        ))}
      </Message>
      <Box gap={2} borderTop pt={4}>
        <Text variant="caption" weight="medium" color="fgMuted">
          {content.more}
        </Text>
        <Suggestions layout="list" aria-label={content.more}>
          {content.suggestions.map((text) => (
            <Suggestion key={text} onSelect={(question) => setAsked(content.asked(question))}>
              {text}
            </Suggestion>
          ))}
        </Suggestions>
        <Text variant="caption" color="fgMuted" aria-live="polite">
          {asked || null}
        </Text>
      </Box>
    </Card>
  );
}
