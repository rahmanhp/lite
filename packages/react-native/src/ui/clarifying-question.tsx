import { CheckStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Tile } from "@/lib/tile";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = { send: "Send", skip: "Skip", skipped: "Skipped" };

export type ClarifyingQuestionProps = Omit<BoxProps, "children"> & {
  question: string;
  /** Two to four ready answers, the recommended one first. */
  answers: string[];
  /** More than one answer can be on. */
  multiple?: boolean;
  /** The answer that was given. Leave it out to let the card keep it; an empty list means it was skipped. */
  answer?: string[];
  onSend?: (answers: string[]) => void;
  /** Shows Skip when set: the assistant chooses. */
  onSkip?: () => void;
  labels?: Partial<typeof LABELS>;
};

/** A question with ready answers. After Send only the answer stays. */
export function ClarifyingQuestion({ question, answers, multiple = false, answer, onSend, onSkip, labels, ...props }: ClarifyingQuestionProps) {
  const l = { ...LABELS, ...labels };
  const [chosen, setChosen] = useState<string[]>([]);
  const [given, setGiven] = useState<string[] | null>(null);
  const final = answer ?? given;
  const pick = (value: string) =>
    setChosen((now) => {
      if (!multiple) return [value];
      return now.includes(value) ? now.filter((other) => other !== value) : answers.filter((other) => other === value || now.includes(other));
    });
  return (
    <Box gap={3} p={4} radius="card" border bg="bg" {...props}>
      <Text variant="small" weight="medium">
        {question}
      </Text>
      {final ? (
        <Box row align="center" gap={2} aria-live="polite">
          {final.length > 0 && <Icon as={CheckStrokeIcon} size={18} color="success" />}
          <Text variant="small" color="fgMuted">
            {final.length > 0 ? final.join(", ") : l.skipped}
          </Text>
        </Box>
      ) : (
        <>
          <Box gap={1.5} role={multiple ? "group" : "radiogroup"} aria-label={question}>
            {answers.map((text, i) => {
              const on = chosen.includes(text);
              return (
                <Pressable key={text} row align="center" gap={2.5} px={3} py={2} radius="control" border={on ? "primary" : "line"} bg={on ? "primarySubtle" : undefined} pressedBg={on ? "primarySubtle" : "muted"} role={multiple ? "checkbox" : "radio"} aria-checked={on} aria-label={text} hitSlop={0} onPress={() => pick(text)} style={{ minHeight: 44 }}>
                  <Tile size={20} radius="sm" bg={on ? "bg" : "muted"}>
                    {String(i + 1)}
                  </Tile>
                  <Box flex>
                    <Text variant="small">{text}</Text>
                  </Box>
                  {on && <Icon as={CheckStrokeIcon} size={18} color="link" />}
                </Pressable>
              );
            })}
          </Box>
          <Box row justify={onSkip ? "between" : "end"} gap={2}>
            {onSkip && (
              <Button
                size="sm"
                variant="ghost"
                onPress={() => {
                  setGiven([]);
                  onSkip();
                }}
              >
                {l.skip}
              </Button>
            )}
            <Button
              size="sm"
              disabled={chosen.length === 0}
              onPress={() => {
                setGiven(chosen);
                onSend?.(chosen);
              }}
            >
              {l.send}
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
}
