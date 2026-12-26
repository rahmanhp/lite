import { CheckCircleStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useRef, useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips";
import { Icon } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import { Rating } from "@/components/ui/rating";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";

/** Example content: replace it with your own. */
const content = {
  progress: (step: number, total: number) => `Question ${step} of ${total}`,
  score: "How was your first month with us?",
  scoreHint: "1 is bad, 5 is great.",
  low: "What went wrong?",
  high: "What did you like most?",
  reasonsHint: "Choose as many as you want.",
  lowReasons: ["Too slow", "Hard to find things", "Something was missing", "The price", "Something else"],
  highReasons: ["Easy to start", "Fast", "Looks good", "Helpful people", "Something else"],
  text: "Is there anything we should know?",
  textHint: "You can leave this empty.",
  back: "Back",
  next: "Next",
  send: "Send",
  thanks: "Thank you",
  thanksText: "We read every answer. Yours helps us decide what to make next.",
  again: "Change my answers",
};
const STEPS = 3;

/** Three short questions, one at a time. The second one depends on the score, and the last one is free to skip. */
export function FeedbackSurvey() {
  const [step, setStep] = useState(1);
  const [score, setScore] = useState(0);
  const [reasons, setReasons] = useState<string[]>([]);
  const [text, setText] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  // The next question takes the focus, so keyboard and screen reader users start at the top of it.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);
  const go = (to: number) => {
    moved.current = true;
    setStep(to);
  };
  const happy = score >= 4;
  const title = step === 1 ? content.score : step === 2 ? (happy ? content.high : content.low) : step === 3 ? content.text : content.thanks;
  const hint = step === 1 ? content.scoreHint : step === 2 ? content.reasonsHint : step === 3 ? content.textHint : content.thanksText;
  return (
    <Card w="100%" maxW={480} gap={6} p={6}>
      {step <= STEPS && (
        <Box gap={2}>
          <Text variant="caption" color="fgMuted">
            {content.progress(step, STEPS)}
          </Text>
          <Progress value={((step - 1) / STEPS) * 100} aria-label={content.progress(step, STEPS)} />
        </Box>
      )}
      <Box align={step > STEPS ? "center" : undefined} gap={step > STEPS ? 6 : 6} py={step > STEPS ? 6 : undefined}>
        <Box align={step > STEPS ? "center" : undefined} gap={step > STEPS ? 1 : 1}>
          {step > STEPS && <Icon as={CheckCircleStrokeIcon} size={40} color="success" />}
          <Text align={step > STEPS ? "center" : undefined} variant="h5" ref={heading}>
            {title}
          </Text>
          <Text align={step > STEPS ? "center" : undefined} variant="small" color="fgMuted">
            {hint}
          </Text>
        </Box>
        {step === 1 && (
          <Rating
            size="lg"
            value={score}
            onValueChange={(value) => {
              setScore(value);
              setReasons([]);
            }}
          />
        )}
        {step === 2 && (
          <FilterChips aria-label={title}>
            {(happy ? content.highReasons : content.lowReasons).map((reason) => (
              <FilterChip
                key={reason}
                pressed={reasons.includes(reason)}
                onPressedChange={(on) => setReasons(on ? [...reasons, reason] : reasons.filter((other) => other !== reason))}
              >
                {reason}
              </FilterChip>
            ))}
          </FilterChips>
        )}
        {step === 3 && <Textarea rows={4} value={text} onValueChange={(value) => setText(value)} />}
        {step > STEPS ? (
          <Button size="sm" variant="ghost" onPress={() => go(1)}>
            {content.again}
          </Button>
        ) : (
          <Box row justify="between" gap={2}>
            {step > 1 ? (
              <Button variant="ghost" onPress={() => go(step - 1)}>
                {content.back}
              </Button>
            ) : (
              <Box shrink></Box>
            )}
            <Button
              disabled={step === 1 && score === 0}
              onPress={() => {
                go(step + 1);
              }}
            >
              {step === STEPS ? content.send : content.next}
            </Button>
          </Box>
        )}
      </Box>
    </Card>
  );
}
