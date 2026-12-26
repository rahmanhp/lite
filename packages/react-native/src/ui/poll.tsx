import { CheckCircleSolidIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useControlled } from "@/lib/controlled";
import { fill } from "@/lib/fill";
import { useMoving } from "@/lib/motion";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { CheckMark } from "./checkbox";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { RadioMark } from "./radio-group";
import { Text } from "./text";

const LABELS = { vote: "Vote", change: "Change vote", votes: "{count} votes", oneVote: "1 vote", yours: "Your vote", closed: "Final results" };

export type PollOption = {
  id: string;
  label: string;
  /** Votes of other people. The vote given here is added to it. */
  votes: number;
};
export type PollProps = Omit<BoxProps, "children"> & {
  question: string;
  options: PollOption[];
  /** Ids this person voted for. An empty list shows the choices. */
  value?: string[];
  defaultValue?: string[];
  onVote?: (ids: string[]) => void;
  /** More than one answer can be chosen. */
  multiple?: boolean;
  /** Voting is over: only the results show. */
  closed?: boolean;
  /** Text after the number of votes, such as "2 days left". */
  note?: string;
  labels?: Partial<typeof LABELS>;
};

/** The bar behind an answer. It grows to its share. */
function Share({ share, mine }: { share: number; mine: boolean }) {
  const colors = useColors();
  const width = useMoving(share, "slow", 0);
  const grow = useAnimatedStyle(() => ({ width: `${width.value}%` }));
  return <Animated.View style={[StyleSheet.absoluteFill, { right: undefined, borderRadius: 8, backgroundColor: mine ? colors.primarySubtle : colors.muted }, grow]} />;
}

/** A question people vote on. After the vote, the answers turn into bars that grow to their share. */
export function Poll({ question, options, value: valueProp, defaultValue = [], onVote, multiple = false, closed = false, note, labels, ...props }: PollProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onVote);
  const [chosen, setChosen] = useState(value);
  const [changing, setChanging] = useState(false);
  const results = closed || (value.length > 0 && !changing);
  const counts = options.map((option) => option.votes + (value.includes(option.id) ? 1 : 0));
  const total = counts.reduce((sum, count) => sum + count, 0);
  const most = Math.max(...counts);
  return (
    <Box gap={3} p={4} radius="card" border bg="bg" {...props}>
      <Text weight="medium" role="heading">
        {question}
      </Text>
      <Box gap={1.5} role={results ? "list" : multiple ? "group" : "radiogroup"} aria-label={question}>
        {options.map((option, i) => {
          if (results) {
            const share = total === 0 ? 0 : Math.round((counts[i]! / total) * 100);
            const mine = value.includes(option.id);
            const top = counts[i] === most;
            return (
              <Box key={option.id} row align="center" gap={2} px={3} py={2} radius="md" bg="surface" accessible aria-label={[option.label, `${share}%`, mine && l.yours].filter(Boolean).join(", ")} style={{ minHeight: 44, overflow: "hidden" }}>
                <Share share={share} mine={mine} />
                <Box row flex align="center" gap={2}>
                  <Text variant="small" weight={top ? "medium" : "regular"}>
                    {option.label}
                  </Text>
                  {mine && <Icon as={CheckCircleSolidIcon} size={16} color="link" />}
                </Box>
                <Text variant="small" tabular weight={top ? "medium" : "regular"} color={top ? "fg" : "fgMuted"}>
                  {share}%
                </Text>
              </Box>
            );
          }
          const on = chosen.includes(option.id);
          return (
            <Pressable
              key={option.id}
              row
              align="center"
              gap={3}
              px={3}
              py={2}
              radius="md"
              border={on ? "primary" : "line"}
              bg={on ? "primarySubtle" : undefined}
              pressedBg={on ? undefined : "muted"}
              hitSlop={0}
              role={multiple ? "checkbox" : "radio"}
              aria-checked={on}
              onPress={() => setChosen(multiple ? (on ? chosen.filter((other) => other !== option.id) : [...chosen, option.id]) : [option.id])}
              style={{ minHeight: 44 }}
            >
              {multiple ? <CheckMark checked={on} /> : <RadioMark checked={on} />}
              <Text variant="small">{option.label}</Text>
            </Pressable>
          );
        })}
      </Box>
      <Box row align="center" justify="between" gap={3} style={{ minHeight: 36 }}>
        <Text variant="caption" color="fgMuted">
          {[total === 1 ? l.oneVote : fill(l.votes, { count: total.toLocaleString("en-US") }), closed ? l.closed : note].filter(Boolean).join(" · ")}
        </Text>
        {!results && (
          <Button
            size="sm"
            disabled={chosen.length === 0}
            onPress={() => {
              setValue(chosen);
              setChanging(false);
            }}
          >
            {l.vote}
          </Button>
        )}
        {results && !closed && (
          <Button
            size="sm"
            variant="ghost"
            onPress={() => {
              setChosen(value);
              setChanging(true);
            }}
          >
            {l.change}
          </Button>
        )}
      </Box>
    </Box>
  );
}
