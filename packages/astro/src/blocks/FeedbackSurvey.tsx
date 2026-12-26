/** @jsxImportSource preact */
import { checkCircleStrokeIcon } from "@liteds/icons";
import { useEffect, useRef, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { FilterChip, FilterChips } from "@/components/ui/filter-chips/preact";
import { Progress } from "@/components/ui/progress/preact";
import { Rating } from "@/components/ui/rating/preact";
import { Textarea } from "@/components/ui/textarea/preact";
import { createIcon } from "@/lib/icon";

const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);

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
    <Card className="w-full max-w-120 gap-6 p-6">
      {step <= STEPS && (
        <div className="flex flex-col gap-2">
          <p className="text-caption text-fg-muted">{content.progress(step, STEPS)}</p>
          <Progress value={((step - 1) / STEPS) * 100} aria-label={content.progress(step, STEPS)} />
        </div>
      )}
      <form
        className={step > STEPS ? "flex flex-col items-center gap-6 py-6 text-center" : "flex flex-col gap-6"}
        onSubmit={(event) => {
          event.preventDefault();
          go(step + 1);
        }}
      >
        <div className={step > STEPS ? "flex flex-col items-center gap-1" : "flex flex-col gap-1"}>
          {step > STEPS && <CheckCircleStrokeIcon aria-hidden="true" className="mb-2 size-10 text-success" />}
          <h2 ref={heading} id="feedback-survey-title" tabIndex={-1} className="text-h5 font-semibold outline-none">
            {title}
          </h2>
          <p id="feedback-survey-hint" className="text-small text-fg-muted">
            {hint}
          </p>
        </div>
        {step === 1 && (
          <Rating
            size="lg"
            aria-labelledby="feedback-survey-title"
            aria-describedby="feedback-survey-hint"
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
        {step === 3 && (
          <Textarea
            rows={4}
            aria-labelledby="feedback-survey-title"
            aria-describedby="feedback-survey-hint"
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
          />
        )}
        {step > STEPS ? (
          <Button type="button" size="sm" variant="ghost" onClick={() => go(1)}>
            {content.again}
          </Button>
        ) : (
          <div className="flex justify-between gap-2">
            {step > 1 ? (
              <Button type="button" variant="ghost" onClick={() => go(step - 1)}>
                {content.back}
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" disabled={step === 1 && score === 0}>
              {step === STEPS ? content.send : content.next}
            </Button>
          </div>
        )}
      </form>
    </Card>
  );
}
