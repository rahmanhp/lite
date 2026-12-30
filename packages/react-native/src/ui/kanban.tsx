import { DotsThreeHorizontalStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { useRef, useState, type ComponentRef, type ReactNode } from "react";
import { AccessibilityInfo, ScrollView, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useControlled } from "@/lib/controlled";
import { TONES, type DataTone } from "@/lib/data";
import { fill } from "@/lib/fill";
import type { ViewRef } from "@/lib/trigger";
import { Box, type BoxProps } from "./box";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = {
  board: "Board",
  dropped: "{name} dropped in {column}, at position {position} of {total}.",
  menu: "Move {name} to another column",
  moveTo: "Move to",
  add: "Add a card to {column}",
  empty: "No cards",
  over: "Over the limit",
  count: "{count} cards",
};

export type KanbanColumn = {
  id: string;
  title: string;
  tone?: DataTone;
  /** The most cards that should be here. The count turns red above it; cards can still go in. */
  limit?: number;
};
export type KanbanCard = {
  id: string;
  /** The id of its column. */
  column: string;
  title: string;
  /** Under the title: labels, a date, people. */
  meta?: ReactNode;
};
export type KanbanProps<Card extends KanbanCard> = Omit<BoxProps, "children"> & {
  columns: readonly KanbanColumn[];
  /** All cards, in the order they have in their columns. */
  cards?: readonly Card[];
  defaultCards?: readonly Card[];
  onCardsChange?: (cards: readonly Card[]) => void;
  /** The content of a card, in place of the title and `meta`. */
  renderCard?: (card: Card) => ReactNode;
  onCardSelect?: (card: Card) => void;
  /** Adds a + button to each column. */
  onAdd?: (column: string) => void;
  /** The width of a column, in dp. */
  columnWidth?: number;
  labels?: Partial<typeof LABELS>;
};
type Target = { column: string; before?: string };
type Rect = { x: number; y: number; width: number; height: number };
/** How long to hold a card before it moves, in milliseconds: a quick swipe scrolls. */
const HOLD = 250;
/** Near the edge of the screen the board scrolls along with the card. */
const EDGE = 48;

/** Puts a card in a column, before another card or at the end. */
function put<Card extends KanbanCard>(cards: readonly Card[], id: string, { column, before }: Target) {
  const card = cards.find((one) => one.id === id);
  if (!card || before === id) return cards;
  const rest = cards.filter((one) => one.id !== id);
  const at = before ? rest.findIndex((one) => one.id === before) : -1;
  rest.splice(at < 0 ? rest.length : at, 0, { ...card, column });
  return rest;
}

/** Work in columns from start to done. Hold a card to move it, or use its menu. */
export function Kanban<Card extends KanbanCard>({ columns, cards: cardsProp, defaultCards = [], onCardsChange, renderCard, onCardSelect, onAdd, columnWidth = 272, labels, ...props }: KanbanProps<Card>) {
  const l = { ...LABELS, ...labels };
  const window = useWindowDimensions();
  const [cards, setCards] = useControlled(cardsProp, defaultCards, onCardsChange);
  const [drag, setDrag] = useState<{ id: string; target: Target } | null>(null);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const views = useRef(new Map<string, ViewRef>());
  /** Where everything was when the drag began, and how the finger has gone since. */
  const held = useRef({ rects: new Map<string, Rect>(), offset: 0, finger: { x: 0, y: 0, dx: 0, dy: 0 }, timer: undefined as ReturnType<typeof setInterval> | undefined });
  const view = (key: string) => (node: ViewRef | null) => {
    if (node) views.current.set(key, node);
    else views.current.delete(key);
  };
  const own = (column: string) => cards.filter((card) => card.column === column);
  const drop = (id: string, target: Target) => {
    const next = put(cards, id, target);
    if (next === cards) return;
    setCards(next);
    const there = next.filter((card) => card.column === target.column);
    const column = columns.find((one) => one.id === target.column);
    AccessibilityInfo.announceForAccessibility(fill(l.dropped, { name: next.find((card) => card.id === id)!.title, column: column?.title ?? "", position: there.findIndex((card) => card.id === id) + 1, total: there.length }));
  };

  const follow = (id: string) => {
    const { rects, finger, offset: start } = held.current;
    const scrolled = offset.current - start;
    x.value = finger.dx + scrolled;
    y.value = finger.dy;
    const at = finger.x + scrolled;
    const column = columns.find((one) => {
      const rect = rects.get(`column-${one.id}`);
      return rect && at >= rect.x - 8 && at < rect.x + rect.width + 8;
    });
    if (!column) return;
    const before = own(column.id).find((card) => {
      const rect = rects.get(card.id);
      return card.id !== id && rect && finger.y < rect.y + rect.height / 2;
    })?.id;
    setDrag((old) => (old && old.id === id && old.target.column === column.id && old.target.before === before ? old : { id, target: { column: column.id, before } }));
  };
  const pan = (card: Card) =>
    Gesture.Pan()
      .runOnJS(true)
      .activateAfterLongPress(HOLD)
      .onStart((event) => {
        x.value = 0;
        y.value = 0;
        const rects = new Map<string, Rect>();
        views.current.forEach((node, key) => node.measureInWindow((left, top, width, height) => rects.set(key, { x: left, y: top, width, height })));
        const timer = setInterval(() => {
          const { finger } = held.current;
          const by = finger.x > window.width - EDGE ? 6 : finger.x < EDGE ? -6 : 0;
          const most = columns.length * (columnWidth + 12) + 20 - window.width;
          if (!by || (by < 0 && offset.current <= 0) || (by > 0 && offset.current >= most)) return;
          scroll.current?.scrollTo({ x: offset.current + by, animated: false });
          follow(card.id);
        }, 16);
        held.current = { rects, offset: offset.current, finger: { x: event.absoluteX, y: event.absoluteY, dx: 0, dy: 0 }, timer };
        const list = own(card.column);
        setDrag({ id: card.id, target: { column: card.column, before: list[list.findIndex((one) => one.id === card.id) + 1]?.id } });
      })
      .onUpdate((event) => {
        held.current.finger = { x: event.absoluteX, y: event.absoluteY, dx: event.translationX, dy: event.translationY };
        follow(card.id);
      })
      .onEnd((_, success) => {
        if (success && drag) drop(drag.id, drag.target);
      })
      .onFinalize(() => {
        clearInterval(held.current.timer);
        x.value = 0;
        y.value = 0;
        setDrag(null);
      });
  const float = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { rotate: "2deg" }] }));
  const mark = <Box h={3} radius="full" bg="primary" />;

  return (
    <Box role="region" aria-label={l.board} {...props}>
      <ScrollView
        ref={scroll}
        horizontal
        scrollEnabled={!drag}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(event) => {
          offset.current = event.nativeEvent.contentOffset.x;
        }}
        contentContainerStyle={{ gap: 12 }}
      >
        {columns.map((column) => {
          const list = own(column.id);
          const over = column.limit !== undefined && list.length > column.limit;
          const target = drag?.target.column === column.id ? drag.target : undefined;
          const holds = drag !== null && list.some((card) => card.id === drag.id);
          return (
            <View key={column.id} ref={view(`column-${column.id}`)} collapsable={false} style={{ width: columnWidth, zIndex: holds ? 1 : 0 }}>
              <Box flex gap={2} p={2} radius="card" bg="surface" border={target ? "primary" : true} role="list" aria-label={column.title}>
                <Box row align="center" gap={2} pl={1} h={36}>
                  <Box size={8} radius="full" bg={TONES[column.tone ?? "neutral"].solid} />
                  <Text variant="small" weight="semibold" role="heading" truncate>
                    {column.title}
                  </Text>
                  <Box flex>
                    <Text variant="caption" tabular color={over ? "danger" : "fgMuted"} weight={over ? "semibold" : "regular"} aria-label={`${fill(l.count, { count: list.length })}${over ? `, ${l.over}` : ""}`}>
                      {column.limit === undefined ? list.length : `${list.length}/${column.limit}`}
                    </Text>
                  </Box>
                  {onAdd && (
                    <IconButton size="sm" color="fgMuted" aria-label={fill(l.add, { column: column.title })} onPress={() => onAdd(column.id)}>
                      <PlusStrokeIcon />
                    </IconButton>
                  )}
                </Box>
                {list.length === 0 && !target && (
                  <Text variant="caption" color="fgMuted" align="center" style={{ paddingVertical: 16 }}>
                    {l.empty}
                  </Text>
                )}
                {list.map((card) => {
                  const active = drag?.id === card.id;
                  return (
                    <View key={card.id} role="listitem" style={{ gap: 8, zIndex: active ? 1 : 0 }}>
                      {target?.before === card.id && !active && mark}
                      <GestureDetector gesture={pan(card)}>
                        <Animated.View ref={view(card.id) as never} collapsable={false} style={active && [float, { boxShadow: shadow.lg, borderRadius: 8 }]}>
                          <Pressable p={3} pr={11} gap={2} radius="md" border bg="bg" hitSlop={0} inert={!onCardSelect} onPress={() => onCardSelect?.(card)} style={{ minHeight: 56, justifyContent: "center" }}>
                            {renderCard ? (
                              renderCard(card)
                            ) : (
                              <>
                                <Text variant="small" weight="medium">
                                  {card.title}
                                </Text>
                                {card.meta}
                              </>
                            )}
                          </Pressable>
                          <Box style={{ position: "absolute", top: 4, right: 4 }}>
                            <DropdownMenu>
                              <DropdownMenuTrigger>
                                <IconButton size="sm" color="fgMuted" aria-label={fill(l.menu, { name: card.title })}>
                                  <DotsThreeHorizontalStrokeIcon />
                                </IconButton>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>{l.moveTo}</DropdownMenuLabel>
                                {columns.map((other) => (
                                  <DropdownMenuItem key={other.id} disabled={other.id === card.column} onSelect={() => drop(card.id, { column: other.id })}>
                                    {other.title}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </Box>
                        </Animated.View>
                      </GestureDetector>
                    </View>
                  );
                })}
                {target && !target.before && mark}
              </Box>
            </View>
          );
        })}
      </ScrollView>
    </Box>
  );
}
