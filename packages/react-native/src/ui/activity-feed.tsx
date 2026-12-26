import { useState, type ReactNode } from "react";
import { content } from "@/lib/content";
import { byDay, TONES, type DataTone } from "@/lib/data";
import { Enter } from "@/lib/enter";
import { fill } from "@/lib/fill";
import { useColors } from "@/lib/theme";
import { Tile } from "@/lib/tile";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { PersonAvatar, type PickablePerson } from "./people-picker";
import { Text } from "./text";

const LABELS = { feed: "Activity", more: "Show {count} more", unread: "New", empty: "Nothing has happened yet" };

export type ActivityItem = {
  id: string;
  /** Who did it. Left out for things that happen by themselves: then the icon stands alone. */
  person?: PickablePerson;
  /** What happened, after the name: "moved the launch to Friday". */
  action: ReactNode;
  /** As people read it: "9:41 AM". */
  time: string;
  /** Items with the same day sit under one heading: "Today". */
  day?: string;
  /** The kind of thing that happened, in a corner of the picture. */
  icon?: ReactNode;
  tone?: DataTone;
  /** More under the line, such as the comment that was written. */
  detail?: ReactNode;
  unread?: boolean;
};
export type ActivityFeedProps = Omit<BoxProps, "children"> & {
  /** Newest first. */
  items: readonly ActivityItem[];
  /** Items shown at first; a button shows more. */
  pageSize?: number;
  labels?: Partial<typeof LABELS>;
};

/** What people did, newest first and by day. New items come in at the top. */
export function ActivityFeed({ items, pageSize = 10, labels, ...props }: ActivityFeedProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [shown, setShown] = useState(pageSize);
  if (items.length === 0) {
    return (
      <Box {...props}>
        <Text variant="small" color="fgMuted" align="center" style={{ padding: 24 }}>
          {l.empty}
        </Text>
      </Box>
    );
  }
  return (
    <Box gap={5} role="feed" aria-label={l.feed} {...props}>
      {byDay(items.slice(0, shown)).map((group, g) => (
        <Box key={group.day ?? g} gap={3}>
          {group.day && (
            <Text variant="caption" weight="semibold" color="fgMuted" role="heading">
              {group.day}
            </Text>
          )}
          {group.items.map((item) => {
            const { bg, fg } = TONES[item.tone ?? "neutral"];
            return (
              <Enter key={item.id}>
                <Box row gap={3}>
                  <Box size={32}>
                    {item.person ? (
                      <>
                        <PersonAvatar person={item.person} />
                        {item.icon && (
                          <Tile size={20} iconSize={12} radius="full" bg={bg} color={fg} style={{ position: "absolute", right: -5, bottom: -5, borderWidth: 2, borderColor: colors.bg }}>
                            {item.icon}
                          </Tile>
                        )}
                      </>
                    ) : (
                      <Tile radius="full" bg={bg} color={fg}>
                        {item.icon}
                      </Tile>
                    )}
                  </Box>
                  <Box flex gap={0.5}>
                    <Text variant="small">
                      {item.person && (
                        <Text variant="small" weight="medium">
                          {`${item.person.name} `}
                        </Text>
                      )}
                      {item.action}
                    </Text>
                    <Text variant="caption" color="fgMuted">
                      {item.time}
                    </Text>
                    {item.detail && (
                      <Box mt={1} px={3} py={2} radius="md" bg="muted">
                        {content(item.detail, { variant: "small" }, colors.fg)}
                      </Box>
                    )}
                  </Box>
                  {item.unread && <Box size={8} mt={1.5} radius="full" bg="primary" accessible role="img" aria-label={l.unread} />}
                </Box>
              </Enter>
            );
          })}
        </Box>
      ))}
      {items.length > shown && (
        <Button variant="secondary" size="sm" self="center" onPress={() => setShown(shown + pageSize)}>
          {fill(l.more, { count: Math.min(pageSize, items.length - shown) })}
        </Button>
      )}
    </Box>
  );
}
