import { useRef, useState, type ReactNode } from "react";
import { Linking } from "react-native";
import { useControlled } from "@/lib/controlled";
import { Anchored } from "@/lib/overlay";
import { Tile } from "@/lib/tile";
import type { ViewRef } from "@/lib/trigger";
import { Box, type BoxProps } from "./box";
import { Pressable, type PressableProps } from "./pressable";
import { Text } from "./text";

export type Source = {
  /** The name of the page or file. */
  title: string;
  /** Where it opens. Leave it out for a source without a link. */
  href?: string;
  /** Where it lives, such as "brief.pdf, page 4". Taken from `href` when left out. */
  address?: string;
  /** Icon of the site. The first letter of the title when left out. */
  icon?: ReactNode;
};

const LABELS = {
  count: (count: number) => (count === 1 ? "1 source" : `${count} sources`),
  list: "Sources",
  mark: (number: number, title: string) => `Source ${number}, ${title}`,
};
type Common = { labels?: Partial<typeof LABELS>; /** Opens a source in your own way, such as an in-app browser. */ onOpen?: (source: Source) => void };

const TONES = [
  ["primarySubtle", "link"],
  ["successSubtle", "success"],
  ["warningSubtle", "warning"],
] as const;

const SourceIcon = ({ source, index, size }: { source: Source; index: number; size: number }) => {
  const [bg, color] = TONES[index % TONES.length]!;
  return (
    <Tile size={size} iconSize={12} radius="full" bg={bg} color={color}>
      {source.icon ?? source.title.charAt(0).toUpperCase()}
    </Tile>
  );
};

function SourceRow({ source, index, showIndex, onOpen }: { source: Source; index: number; showIndex: boolean; onOpen?: (source: Source) => void }) {
  const address = source.address ?? source.href?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const inside = (
    <>
      <SourceIcon source={source} index={index} size={24} />
      <Box flex gap={0.5}>
        <Text variant="small" weight="medium" truncate>
          {source.title}
        </Text>
        {address && (
          <Text variant="caption" color="fgMuted" truncate>
            {address}
          </Text>
        )}
      </Box>
      {showIndex && (
        <Text variant="caption" color="fgMuted" tabular aria-hidden>
          {index + 1}
        </Text>
      )}
    </>
  );
  const row = { row: true, align: "center", gap: 3, px: 2, py: 1.5, radius: "md", style: { minHeight: 48 } } as const;
  if (!source.href) return <Box {...row}>{inside}</Box>;
  return (
    <Pressable {...row} role="link" pressedBg="muted" aria-label={[source.title, address].filter(Boolean).join(", ")} onPress={() => (onOpen ? onOpen(source) : void Linking.openURL(source.href!))}>
      {inside}
    </Pressable>
  );
}

export type SourceListProps = Omit<BoxProps, "children"> & Common & { items: Source[] };

/** Icon, title and address of each source, in the order of the marks. */
export function SourceList({ items, labels, onOpen, ...props }: SourceListProps) {
  return (
    <Box role="list" aria-label={labels?.list ?? LABELS.list} gap={0.5} p={2} radius="card" border bg="bg" {...props}>
      {items.map((source, i) => (
        <SourceRow key={`${i}-${source.title}`} source={source} index={i} showIndex onOpen={onOpen} />
      ))}
    </Box>
  );
}

export type SourcesProps = Omit<PressableProps, "children"> & Common & { items: Source[]; open?: boolean; onOpenChange?: (open: boolean) => void };

/** Up to three site icons and the count, opening the list. */
export function Sources({ items, open, onOpenChange, labels, onOpen, ...props }: SourcesProps) {
  const l = { ...LABELS, ...labels };
  const anchor = useRef<ViewRef>(null);
  const [now, setOpen] = useControlled(open, false, onOpenChange);
  if (items.length === 0) return null;
  return (
    <>
      <Pressable ref={anchor} row align="center" self="start" gap={2} h={36} px={3} radius="full" border pressedBg="muted" aria-expanded={now} onPress={() => setOpen(true)} {...props}>
        <Box row aria-hidden>
          {items.slice(0, 3).map((source, i) => (
            <Box key={`${i}-${source.title}`} radius="full" bg="bg" p={0.25} ml={i ? -1.5 : 0}>
              <SourceIcon source={source} index={i} size={20} />
            </Box>
          ))}
        </Box>
        <Text variant="caption">{l.count(items.length)}</Text>
      </Pressable>
      <Anchored open={now} onClose={() => setOpen(false)} anchor={anchor} width={320} label={l.list}>
        <SourceList items={items} labels={labels} onOpen={onOpen} border={false} />
      </Anchored>
    </>
  );
}

export type SourceMarkProps = Omit<PressableProps, "children"> & Common & { source: Source; /** The place of the source in the list, from 1. */ number?: number };

/** A small number after the sentence it supports; it opens that one source. */
export function SourceMark({ source, number = 1, labels, onOpen, ...props }: SourceMarkProps) {
  const l = { ...LABELS, ...labels };
  const anchor = useRef<ViewRef>(null);
  const [open, setOpen] = useState(false);
  const name = l.mark(number, source.title);
  return (
    <>
      <Pressable ref={anchor} align="center" justify="center" size={20} radius="sm" bg="muted" aria-label={name} aria-expanded={open} onPress={() => setOpen(true)} {...props}>
        <Text variant="caption" weight="medium" color="fgMuted" tabular allowFontScaling={false}>
          {number}
        </Text>
      </Pressable>
      <Anchored open={open} onClose={() => setOpen(false)} anchor={anchor} width={280} label={name} style={{ padding: 8 }}>
        <SourceRow source={source} index={number - 1} showIndex={false} onOpen={onOpen} />
      </Anchored>
    </>
  );
}
