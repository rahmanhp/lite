import { BasketballStrokeIcon, CakeStrokeIcon, CarSimpleStrokeIcon, HandWavingStrokeIcon, HeartStrokeIcon, LeafStrokeIcon, LightbulbStrokeIcon, SmileyStrokeIcon, type LiteIcon } from "@liteds/icons-react-native";
import { useMemo, useRef, useState } from "react";
import { FlatList } from "react-native";
import { EMOJI_GROUPS, type Emoji, type EmojiGroup } from "@/lib/emoji-data";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { SearchInput } from "./search-input";
import { Text } from "./text";

export { EMOJI_GROUPS, type Emoji, type EmojiGroup };

const LABELS = { search: "Search emoji", groups: "Groups", empty: "No emoji found", results: "Results" };
const ICONS: Record<string, LiteIcon> = {
  smileys: SmileyStrokeIcon,
  people: HandWavingStrokeIcon,
  nature: LeafStrokeIcon,
  food: CakeStrokeIcon,
  activities: BasketballStrokeIcon,
  travel: CarSimpleStrokeIcon,
  objects: LightbulbStrokeIcon,
  symbols: HeartStrokeIcon,
};
const COLUMNS = 8;
const ROW = 44;

export type EmojiPickerProps = Omit<BoxProps, "children"> & {
  onSelect: (emoji: string) => void;
  /** Your own groups, or `EMOJI_GROUPS` with one of recent emoji in front. */
  groups?: EmojiGroup[];
  /** The height of the list, in dp. */
  listHeight?: number;
  labels?: Partial<typeof LABELS>;
};
type Row = { key: string; group: string; title?: string; emojis?: Emoji[] };

/** Emoji in groups, with a search. Put it in a Sheet or a Popover to open it from a button. */
export function EmojiPicker({ onSelect, groups = EMOJI_GROUPS, listHeight = 280, labels, ...props }: EmojiPickerProps) {
  const l = { ...LABELS, ...labels };
  const list = useRef<FlatList<Row>>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState(groups[0]?.id);
  const rows = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = groups;
    if (words.length > 0) {
      const found = groups.flatMap((g) => g.emojis).filter(({ name, words: more }) => words.every((word) => `${name} ${more ?? ""}`.includes(word)));
      shown = found.length > 0 ? [{ id: "results", label: l.results, emojis: found.filter((e, i) => found.findIndex((other) => other.emoji === e.emoji) === i) }] : [];
    }
    return shown.flatMap((g): Row[] => [
      { key: g.id, group: g.id, title: g.label },
      ...Array.from({ length: Math.ceil(g.emojis.length / COLUMNS) }, (_, i) => ({ key: `${g.id}-${i}`, group: g.id, emojis: g.emojis.slice(i * COLUMNS, (i + 1) * COLUMNS) })),
    ]);
  }, [groups, query, l.results]);
  const searching = rows[0]?.group === "results" || rows.length === 0;
  return (
    <Box {...props}>
      <Box px={3} pt={3} pb={2}>
        <SearchInput aria-label={l.search} placeholder={l.search} value={query} onValueChange={setQuery} />
      </Box>
      {!searching && (
        <Box row role="tablist" aria-label={l.groups} px={2}>
          {groups.map((g) => {
            const on = g.id === group;
            return (
              <Pressable
                key={g.id}
                flex
                align="center"
                justify="center"
                h={40}
                hitSlop={0}
                radius="md"
                role="tab"
                aria-label={g.label}
                aria-selected={on}
                bg={on ? "muted" : undefined}
                pressedBg="muted"
                onPress={() => {
                  setGroup(g.id);
                  list.current?.scrollToIndex({ index: rows.findIndex((row) => row.key === g.id), animated: true });
                }}
              >
                {ICONS[g.id] ? <Icon as={ICONS[g.id]!} size={20} color={on ? "fg" : "fgMuted"} /> : <Text>{g.emojis[0]?.emoji}</Text>}
              </Pressable>
            );
          })}
        </Box>
      )}
      <FlatList
        ref={list}
        data={rows}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        style={{ height: listHeight }}
        contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 8 }}
        getItemLayout={(_, index) => ({ length: ROW, offset: ROW * index, index })}
        initialNumToRender={8}
        scrollEventThrottle={100}
        onScroll={(event) => {
          const row = rows[Math.round(event.nativeEvent.contentOffset.y / ROW)];
          if (row && row.group !== group && !searching) setGroup(row.group);
        }}
        ListEmptyComponent={
          <Text variant="small" color="fgMuted" align="center" aria-live="polite" style={{ paddingVertical: 32 }}>
            {l.empty}
          </Text>
        }
        renderItem={({ item }) =>
          item.emojis ? (
            <Box row h={ROW}>
              {Array.from({ length: COLUMNS }, (_, i) => {
                const one = item.emojis![i];
                return one ? (
                  <Pressable key={one.emoji} flex align="center" justify="center" radius="md" hitSlop={0} pressedBg="muted" aria-label={one.name} onPress={() => onSelect(one.emoji)}>
                    <Text allowFontScaling={false} style={{ fontSize: 26, lineHeight: 34 }}>
                      {one.emoji}
                    </Text>
                  </Pressable>
                ) : (
                  <Box key={i} flex />
                );
              })}
            </Box>
          ) : (
            <Box h={ROW} justify="end" px={1.5} pb={1.5}>
              <Text variant="caption" weight="medium" color="fgMuted" role="heading">
                {item.title}
              </Text>
            </Box>
          )
        }
      />
    </Box>
  );
}
