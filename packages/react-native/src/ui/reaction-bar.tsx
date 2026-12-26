import { SmileyStrokeIcon } from "@liteds/icons-react-native";
import { useRef, useState } from "react";
import { ScrollView } from "react-native";
import { useControlled } from "@/lib/controlled";
import { fill } from "@/lib/fill";
import { Anchored, EdgePanel } from "@/lib/overlay";
import type { ViewRef } from "@/lib/trigger";
import { Box, type BoxProps } from "./box";
import { EmojiPicker } from "./emoji-picker";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = { reactions: "Reactions", add: "Add a reaction", more: "More emoji", one: "{emoji} 1 person", many: "{emoji} {count} people", who: "{emoji} {names}", you: "You" };

export type Reaction = {
  emoji: string;
  /** Everyone who chose it, this person too. */
  count: number;
  /** This person chose it. */
  mine?: boolean;
  /** Names of the others, shown when people hold it. */
  people?: readonly string[];
};
export type ReactionBarProps = Omit<BoxProps, "children"> & {
  value?: readonly Reaction[];
  defaultValue?: readonly Reaction[];
  onValueChange?: (value: Reaction[]) => void;
  /** The emoji offered first. The button after them opens all emoji. */
  quick?: readonly string[];
  /** Turn it off to show only the reactions that are there. */
  canAdd?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** Emoji under a message or a post. Press one to join or to take yours back; hold it to see who chose it. */
export function ReactionBar({ value: valueProp, defaultValue = [], onValueChange, quick = ["👍", "❤️", "😂", "🎉", "👀"], canAdd = true, labels, ...props }: ReactionBarProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled<readonly Reaction[]>(valueProp, defaultValue, onValueChange as (value: readonly Reaction[]) => void);
  const [open, setOpen] = useState<"quick" | "all" | "who" | null>(null);
  const [asked, setAsked] = useState<Reaction>();
  const anchor = useRef<ViewRef>(null);
  const toggle = (emoji: string) => {
    const old = value.find((item) => item.emoji === emoji);
    if (!old) return setValue([...value, { emoji, count: 1, mine: true }]);
    const count = old.count + (old.mine ? -1 : 1);
    setValue(count === 0 ? value.filter((item) => item !== old) : value.map((item) => (item === old ? { ...old, count, mine: !old.mine } : item)));
  };
  const choose = (emoji: string) => {
    // Choosing one again in the panel keeps it: people expect "add" to add.
    if (!value.find((item) => item.emoji === emoji)?.mine) toggle(emoji);
    setOpen(null);
  };
  const who = (reaction: Reaction) => {
    const names = [...(reaction.mine ? [l.you] : []), ...(reaction.people ?? [])];
    if (names.length === reaction.count) return fill(l.who, { emoji: reaction.emoji, names: names.join(", ") });
    return fill(reaction.count === 1 ? l.one : l.many, { emoji: reaction.emoji, count: reaction.count });
  };
  return (
    <Box ref={anchor} collapsable={false} row wrap gap={1.5} role="group" aria-label={l.reactions} {...props}>
      {value.map((reaction) => (
        <Pressable
          key={reaction.emoji}
          row
          align="center"
          gap={1.5}
          h={32}
          px={2.5}
          radius="full"
          border={reaction.mine ? "primary" : true}
          bg={reaction.mine ? "primarySubtle" : "bg"}
          hitSlop={{ top: 6, bottom: 6 }}
          aria-pressed={Boolean(reaction.mine)}
          aria-label={who(reaction)}
          onPress={() => toggle(reaction.emoji)}
          onLongPress={() => {
            setAsked(reaction);
            setOpen("who");
          }}
        >
          <Text variant="small">{reaction.emoji}</Text>
          <Text variant="caption" weight="medium" tabular color={reaction.mine ? "link" : "fg"}>
            {reaction.count}
          </Text>
        </Pressable>
      ))}
      {canAdd && (
        <Pressable align="center" justify="center" h={32} w={40} radius="full" border hitSlop={{ top: 6, bottom: 6 }} pressedBg="muted" aria-label={l.add} aria-expanded={open === "quick"} onPress={() => setOpen("quick")}>
          <Icon as={SmileyStrokeIcon} size={18} color="fgMuted" />
        </Pressable>
      )}
      <Anchored open={open === "quick" || open === "who"} onClose={() => setOpen(null)} anchor={anchor} label={open === "who" ? l.reactions : l.add}>
        {open === "who" && asked ? (
          <Box px={3} py={2}>
            <Text variant="small">{who(asked)}</Text>
          </Box>
        ) : (
          <Box row p={1}>
            {quick.map((emoji) => (
              <Pressable key={emoji} size={44} align="center" justify="center" radius="full" pressedBg="muted" hitSlop={0} aria-label={emoji} onPress={() => choose(emoji)}>
                <Text variant="h3" role="none">
                  {emoji}
                </Text>
              </Pressable>
            ))}
            <Pressable size={44} align="center" justify="center" radius="full" pressedBg="muted" hitSlop={0} aria-label={l.more} onPress={() => setOpen("all")}>
              <Icon as={SmileyStrokeIcon} size={22} color="fgMuted" />
            </Pressable>
          </Box>
        )}
      </Anchored>
      <EdgePanel open={open === "all"} onClose={() => setOpen(null)} label={l.add} scroll={false}>
        <ScrollView keyboardShouldPersistTaps="handled">
          <EmojiPicker onSelect={choose} style={{ borderWidth: 0 }} />
        </ScrollView>
      </EdgePanel>
    </Box>
  );
}
