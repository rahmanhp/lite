import { useState } from "react";
import { ScrollView } from "react-native";
import { fill } from "@/lib/fill";
import type { Color } from "@/lib/theme";
import { useColors } from "@/lib/theme";
import { TurningChevron } from "./accordion";
import { Box, type BoxProps } from "./box";
import { CopyButton } from "./code-block";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = {
  json: "JSON",
  copy: "Copy JSON",
  copied: "Copied",
  expand: "Open all",
  collapse: "Close all",
  items: "{count} items",
  oneItem: "1 item",
  keys: "{count} keys",
  oneKey: "1 key",
  more: "Show {count} more",
};
type Labels = typeof LABELS;

export type JsonViewerProps = Omit<BoxProps, "children"> & {
  /** Anything `JSON.stringify` can write. */
  value: unknown;
  /** Levels that are open at the start. */
  defaultDepth?: number;
  /** Entries of a list or an object shown at first; a button shows more. */
  pageSize?: number;
  /** In the bar on top, such as a file name. */
  title?: string;
  /** The most height it takes, in dp. Longer data scrolls. */
  maxHeight?: number;
  labels?: Partial<Labels>;
};
const isBranch = (value: unknown): value is object => typeof value === "object" && value !== null;

/** Data as a tree that opens and closes, colored by kind, with a button that copies all of it. */
export function JsonViewer({ value, defaultDepth = 1, pageSize = 50, title, maxHeight = 384, labels, ...props }: JsonViewerProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  // "Open all" and "Close all" build the tree again with another depth.
  const [depth, setDepth] = useState({ levels: defaultDepth, run: 0 });
  const all = depth.levels === Infinity;
  return (
    <Box radius="card" border style={{ overflow: "hidden" }} {...props}>
      <Box row align="center" gap={2} pl={4} pr={1} bg="surface" style={{ minHeight: 44, borderBottomWidth: 1, borderColor: colors.line }}>
        <Box flex>
          <Text variant="caption" weight="medium" color="fgMuted" truncate>
            {title ?? l.json}
          </Text>
        </Box>
        <Pressable h={36} px={2} justify="center" onPress={() => setDepth({ levels: all ? 1 : Infinity, run: depth.run + 1 })}>
          <Text variant="caption" weight="medium" color="link">
            {all ? l.collapse : l.expand}
          </Text>
        </Pressable>
        <CopyButton text={JSON.stringify(value, null, 2) ?? ""} label={l.copy} copiedLabel={l.copied} />
      </Box>
      <ScrollView nestedScrollEnabled style={{ maxHeight }}>
        <ScrollView horizontal contentContainerStyle={{ padding: 8 }}>
          <Box key={depth.run} role="list">
            <Node value={value} level={0} open={depth.levels} pageSize={pageSize} l={l} />
          </Box>
        </ScrollView>
      </ScrollView>
    </Box>
  );
}

function Node({ name, value, level, open: openTo, pageSize, l }: { name?: string; value: unknown; level: number; open: number; pageSize: number; l: Labels }) {
  const colors = useColors();
  const [open, setOpen] = useState(level < openTo);
  const [shown, setShown] = useState(pageSize);
  const key = name !== undefined && (
    <>
      {name}
      <Text variant="code" color="fgMuted">
        {": "}
      </Text>
    </>
  );
  const line = { minHeight: 28, justifyContent: "center", paddingLeft: 22 } as const;
  const branch = isBranch(value);
  const list = Array.isArray(value);
  const entries: [string, unknown][] = !branch ? [] : list ? value.map((item, i) => [String(i), item]) : Object.entries(value);
  const [start, end] = list ? "[]" : "{}";
  const count = entries.length;
  if (count === 0) {
    const [text, color] = branch ? [`${start}${end}`, "fgMuted" as const] : leaf(value);
    return (
      <Box role="listitem" style={line}>
        <Text variant="code">
          {key}
          <Text variant="code" color={color}>
            {text}
          </Text>
        </Text>
      </Box>
    );
  }
  const size = fill(list ? (count === 1 ? l.oneItem : l.items) : count === 1 ? l.oneKey : l.keys, { count });
  return (
    <Box role="listitem">
      <Pressable row self="start" align="center" gap={1} pr={2} radius="sm" pressedBg="muted" hitSlop={{ top: 4, bottom: 4 }} aria-expanded={open} aria-label={[name, size].filter(Boolean).join(", ")} onPress={() => setOpen(!open)} style={{ minHeight: 28 }}>
        <TurningChevron tree open={open} size={18} />
        <Text variant="code">
          {key}
          <Text variant="code" color="fgMuted">
            {start}
            {!open && `…${end}`} {size}
          </Text>
        </Text>
      </Pressable>
      {open && (
        <>
          <Box ml={2} pl={2} style={{ borderLeftWidth: 1, borderColor: colors.line }}>
            {entries.slice(0, shown).map(([child, item]) => (
              <Node key={child} name={child} value={item} level={level + 1} open={openTo} pageSize={pageSize} l={l} />
            ))}
            {count > shown && (
              <Pressable self="start" h={36} justify="center" pl={5.5} onPress={() => setShown(shown + pageSize)}>
                <Text variant="caption" weight="medium" color="link">
                  {fill(l.more, { count: Math.min(pageSize, count - shown) })}
                </Text>
              </Pressable>
            )}
          </Box>
          <Text variant="code" color="fgMuted" aria-hidden style={{ paddingLeft: 22 }}>
            {end}
          </Text>
        </>
      )}
    </Box>
  );
}

function leaf(value: unknown): [string, Color] {
  if (typeof value === "string") return [JSON.stringify(value), "success"];
  if (typeof value === "number") return [String(value), "link"];
  if (typeof value === "boolean") return [String(value), "warning"];
  return [String(value), "fgMuted"];
}
