import { useState } from "react";
import { useControlled } from "@/lib/controlled";
import { personColor, type PersonColor } from "@/lib/data";
import { fill } from "@/lib/fill";
import { EdgePanel } from "@/lib/overlay";
import { useColors } from "@/lib/theme";
import { Box } from "./box";
import { Button } from "./button";
import { PersonAvatar, type PickablePerson } from "./people-picker";
import { Pressable, type PressableProps } from "./pressable";
import { StatusIndicator } from "./status-indicator";
import { Text } from "./text";

const LABELS = { here: "{count} people here", oneHere: "1 person here", you: "You", active: "Active", idle: "Away", follow: "Follow", following: "Stop following" };

export type PresentPerson = PickablePerson & {
  /** The ring around the picture, the same as the person's cursor. */
  color?: PersonColor;
  /** `idle` people are still here but do nothing: their picture fades. */
  state?: "active" | "idle";
  /** The person who looks. */
  you?: boolean;
};
export type PresenceBarProps = Omit<PressableProps, "children"> & {
  people: readonly PresentPerson[];
  /** Pictures shown; the rest is a number. */
  max?: number;
  /** The person whose view is followed, by id. */
  following?: string | null;
  /** Adds a Follow button for each person in the list. */
  onFollow?: (id: string | null) => void;
  labels?: Partial<typeof LABELS>;
};

/** Who has the same page open. Press the pictures for the names, and to follow someone. */
export function PresenceBar({ people, max = 4, following: followingProp, onFollow, labels, ...props }: PresenceBarProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [open, setOpen] = useState(false);
  const [following, setFollowing] = useControlled<string | null>(followingProp, null, onFollow);
  const title = people.length === 1 ? l.oneHere : fill(l.here, { count: people.length });
  const picture = (person: PresentPerson, i: number) => (
    <Box radius="full" p={0.5} bg="bg" style={[{ borderWidth: 2, borderColor: personColor(person.color, i) }, person.state === "idle" && { opacity: 0.5 }]}>
      <PersonAvatar person={person} size={24} />
    </Box>
  );
  return (
    <>
      <Pressable row self="start" align="center" h={44} hitSlop={0} radius="full" aria-label={title} aria-expanded={open} onPress={() => setOpen(true)} {...props}>
        {people.slice(0, max).map((person, i) => (
          <Box key={person.id} radius="full" bg="bg" ml={i ? -1.5 : 0}>
            {picture(person, i)}
          </Box>
        ))}
        {people.length > max && (
          <Box size={32} ml={-1.5} align="center" justify="center" radius="full" bg="muted" style={{ borderWidth: 2, borderColor: colors.bg }}>
            <Text variant="caption" weight="medium" allowFontScaling={false}>
              +{people.length - max}
            </Text>
          </Box>
        )}
      </Pressable>
      <EdgePanel open={open} onClose={() => setOpen(false)} label={title}>
        <Box px={4} pb={4} gap={1}>
          <Text variant="h5" style={{ paddingVertical: 8 }}>
            {title}
          </Text>
          {people.map((person, i) => (
            <Box key={person.id} row align="center" gap={3} style={{ minHeight: 56 }}>
              {picture(person, i)}
              <Box flex>
                <Text variant="small" weight="medium" truncate>
                  {person.you ? `${person.name} (${l.you})` : person.name}
                </Text>
                {person.detail && (
                  <Text variant="caption" color="fgMuted" truncate>
                    {person.detail}
                  </Text>
                )}
              </Box>
              {onFollow && !person.you ? (
                <Button size="sm" variant={following === person.id ? "primary" : "secondary"} aria-label={`${following === person.id ? l.following : l.follow}: ${person.name}`} onPress={() => setFollowing(following === person.id ? null : person.id)}>
                  {following === person.id ? l.following : l.follow}
                </Button>
              ) : (
                <StatusIndicator size="sm" tone={person.state === "idle" ? "neutral" : "success"}>
                  {person.state === "idle" ? l.idle : l.active}
                </StatusIndicator>
              )}
            </Box>
          ))}
        </Box>
      </EdgePanel>
    </>
  );
}
