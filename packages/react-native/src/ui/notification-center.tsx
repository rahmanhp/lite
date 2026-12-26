import { BellStrokeIcon } from "@liteds/icons-react-native";
import { useState, type ReactNode } from "react";
import { ScrollView } from "react-native";
import { content } from "@/lib/content";
import { useControlled } from "@/lib/controlled";
import { fill } from "@/lib/fill";
import { plain } from "@/lib/named";
import { EdgePanel } from "@/lib/overlay";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { IconButton } from "./icon-button";
import { Pressable } from "./pressable";
import { Text } from "./text";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const LABELS = {
  title: "Notifications",
  /** The name of the bell. */
  none: "Notifications",
  unread: "Notifications, {count} unread",
  isUnread: "Unread",
  filter: "Show",
  all: "All",
  onlyUnread: "Unread",
  markAll: "Mark all as read",
  empty: "No notifications",
  emptyText: "New ones show up here.",
  caughtUp: "You're all caught up",
  caughtUpText: "There is nothing left to read.",
};

export type NotificationEntry = {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** When it came in, as people read it: "5 min ago". */
  time?: string;
  /** An Avatar or an icon, 32 dp. */
  media?: ReactNode;
  unread?: boolean;
  /** Buttons under the text, such as Accept and Decline. */
  actions?: ReactNode;
};
export type NotificationListProps = Omit<BoxProps, "children"> & {
  items: readonly NotificationEntry[];
  /** Called when people open one. Mark it as read here. */
  onSelect?: (id: string) => void;
  onMarkAllRead?: () => void;
  /** A link or a button at the bottom, such as "See all". */
  footer?: ReactNode;
  labels?: Partial<typeof LABELS>;
};

/** The list itself, for a screen or a panel of your own. */
export function NotificationList({ items, onSelect, onMarkAllRead, footer, labels, ...props }: NotificationListProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [filter, setFilter] = useState("all");
  const unread = items.filter((item) => item.unread).length;
  const shown = filter === "all" ? items : items.filter((item) => item.unread);
  return (
    <Box {...props}>
      <Box px={4} pb={3} gap={3}>
        <Box row align="center" justify="between" gap={2} style={{ minHeight: 44 }}>
          <Text variant="h4">{l.title}</Text>
          {onMarkAllRead && unread > 0 && (
            <Pressable h={36} justify="center" onPress={onMarkAllRead}>
              <Text variant="small" weight="medium" color="link">
                {l.markAll}
              </Text>
            </Pressable>
          )}
        </Box>
        <ToggleGroup size="sm" self="start" aria-label={l.filter} value={filter} onValueChange={(next) => next && setFilter(next as string)}>
          <ToggleGroupItem value="all">{l.all}</ToggleGroupItem>
          <ToggleGroupItem value="unread">{unread > 0 ? `${l.onlyUnread} ${unread}` : l.onlyUnread}</ToggleGroupItem>
        </ToggleGroup>
      </Box>
      {shown.length === 0 && (
        <Box align="center" gap={1} px={6} py={10}>
          <Text weight="medium">{items.length === 0 ? l.empty : l.caughtUp}</Text>
          <Text variant="small" color="fgMuted" align="center">
            {items.length === 0 ? l.emptyText : l.caughtUpText}
          </Text>
        </Box>
      )}
      {shown.map((item) => (
        <Box key={item.id} style={{ borderTopWidth: 1, borderColor: colors.line }}>
          <Pressable row gap={3} px={4} pt={3} pb={item.actions ? 2 : 3} hitSlop={0} pressedBg="muted" inert={!onSelect} onPress={() => onSelect?.(item.id)} aria-label={[item.unread && l.isUnread, plain(item.title), plain(item.description), item.time].filter(Boolean).join(", ")}>
            {item.media}
            <Box flex gap={0.5}>
              {content(item.title, { variant: "small", weight: item.unread ? "semibold" : "medium" }, colors.fg)}
              {content(item.description, { variant: "small", numberOfLines: 2 }, colors.fgMuted)}
              {item.time && (
                <Text variant="caption" color="fgMuted">
                  {item.time}
                </Text>
              )}
            </Box>
            <Box size={8} mt={1.5} radius="full" bg={item.unread ? "primary" : undefined} />
          </Pressable>
          {/* Outside the row, so screen readers reach the buttons. */}
          {item.actions && (
            <Box row gap={2} pb={3} pl={item.media ? 15 : 4}>
              {item.actions}
            </Box>
          )}
        </Box>
      ))}
      {footer && (
        <Box align="center" p={2} style={{ borderTopWidth: 1, borderColor: colors.line }}>
          {footer}
        </Box>
      )}
    </Box>
  );
}

export type NotificationCenterProps = NotificationListProps & { open?: boolean; onOpenChange?: (open: boolean) => void };

/** A bell with the number of unread messages. It opens the list in a sheet. */
export function NotificationCenter({ open: openProp, onOpenChange, items, labels, ...props }: NotificationCenterProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [open, setOpen] = useControlled(openProp, false, onOpenChange);
  const unread = items.filter((item) => item.unread).length;
  return (
    <>
      <Box self="start">
        <IconButton aria-label={unread > 0 ? fill(l.unread, { count: unread }) : l.none} aria-expanded={open} onPress={() => setOpen(true)}>
          <BellStrokeIcon size={24} />
        </IconButton>
        {unread > 0 && (
          <Box align="center" justify="center" radius="full" bg="dangerSolid" pointerEvents="none" style={{ position: "absolute", top: 4, left: 24, minWidth: 18, height: 18, paddingHorizontal: 4 }}>
            {content(unread > 9 ? "9+" : unread, { variant: "captionSm", weight: "semibold", allowFontScaling: false }, colors.primaryFg)}
          </Box>
        )}
      </Box>
      <EdgePanel open={open} onClose={() => setOpen(false)} label={l.title} scroll={false}>
        <ScrollView>
          <NotificationList items={items} labels={labels} {...props} />
        </ScrollView>
      </EdgePanel>
    </>
  );
}
