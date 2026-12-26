import { DotsThreeHorizontalStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { Box, type BoxProps } from "./box";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Pressable } from "./pressable";
import { Text } from "./text";

const LABELS = {
  conversations: "Conversations",
  new: "New chat",
  today: "Today",
  yesterday: "Yesterday",
  week: "Last 7 days",
  menu: (title: string) => `Options for ${title}`,
  emptyTitle: "No conversations yet",
  emptyText: "Your chats show up here.",
};

export type ConversationItem = { id: string; title: string; /** When it was last used. */ date: Date | string | number };
export type ConversationListProps = Omit<BoxProps, "children"> & {
  items: ConversationItem[];
  /** Id of the open conversation. */
  value?: string;
  onValueChange?: (id: string) => void;
  /** Shows New chat when set. */
  onNew?: () => void;
  /** Rows of the menu of a conversation (DropdownMenuItem): rename, share, delete. */
  menu?: (item: ConversationItem) => ReactNode;
  /** The day that counts as today. */
  now?: Date;
  /** Language of the month names, such as "en-US". */
  locale?: string;
  labels?: Partial<typeof LABELS>;
};

/** Newest first, under Today, Yesterday, Last 7 days, then one group per month. */
function group(items: ConversationItem[], now: Date, locale: string, l: typeof LABELS) {
  const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const groups = new Map<string, ConversationItem[]>();
  const sorted = [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  for (const item of sorted) {
    const date = new Date(item.date);
    const age = day(now) - day(date);
    const name = age <= 0 ? l.today : age === 1 ? l.yesterday : age <= 7 ? l.week : month.format(date);
    groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  return [...groups];
}

/** Earlier conversations by date, with New chat on top. Good in a NavDrawer. */
export function ConversationList({ items, value, onValueChange, onNew, menu, now, locale = "en-US", labels, ...props }: ConversationListProps) {
  const l = { ...LABELS, ...labels };
  return (
    <Box gap={2} p={2} bg="surface" aria-label={l.conversations} {...props}>
      {onNew && (
        <Pressable row align="center" gap={2.5} h={44} px={3} radius="control" border bg="bg" pressedBg="muted" onPress={onNew}>
          <Icon as={PlusStrokeIcon} size={18} />
          <Text variant="small">{l.new}</Text>
        </Pressable>
      )}
      {items.length === 0 ? (
        <Box align="center" gap={1} px={4} py={10}>
          <Text variant="small" weight="medium">
            {l.emptyTitle}
          </Text>
          <Text variant="caption" color="fgMuted" align="center">
            {l.emptyText}
          </Text>
        </Box>
      ) : (
        group(items, now ?? new Date(), locale, l).map(([name, list]) => (
          <Box key={name} role="list" aria-label={name} gap={0.5}>
            <Text variant="caption" weight="medium" color="fgMuted" style={{ paddingHorizontal: 12, paddingVertical: 6 }}>
              {name}
            </Text>
            {list.map((item) => {
              const open = item.id === value;
              return (
                <Box key={item.id} row align="center" radius="md" bg={open ? "muted" : undefined}>
                  <Pressable flex h={44} px={3} radius="md" justify="center" pressedBg="muted" aria-selected={open} onPress={() => onValueChange?.(item.id)}>
                    <Text variant="small" weight={open ? "medium" : "regular"} truncate>
                      {item.title}
                    </Text>
                  </Pressable>
                  {menu && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <IconButton size="sm" self="center" color="fgMuted" aria-label={l.menu(item.title)}>
                          <DotsThreeHorizontalStrokeIcon />
                        </IconButton>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">{menu(item)}</DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </Box>
              );
            })}
          </Box>
        ))
      )}
    </Box>
  );
}
