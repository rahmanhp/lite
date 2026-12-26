import { TagStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { useControlled } from "@/lib/controlled";
import { byDay } from "@/lib/data";
import { useColors } from "@/lib/theme";
import { Badge } from "./badge";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { Icon } from "./icon";
import { PersonAvatar, type PickablePerson } from "./people-picker";
import { Pressable } from "./pressable";
import { Switch } from "./switch";
import { Text } from "./text";

const LABELS = { history: "Version history", current: "Current", named: "Only named versions", restore: "Restore this version", none: "No named versions yet" };

export type Version = {
  id: string;
  /** As people read it: "9:41 AM". */
  time: string;
  /** Versions with the same day sit under one heading. */
  day?: string;
  authors: readonly PickablePerson[];
  /** A name someone gave it, such as "Sent to the client". */
  name?: string;
  /** What changed, in a few words. */
  summary?: string;
};
export type VersionHistoryProps = Omit<BoxProps, "children"> & {
  /** Newest first. The first one is the current version. */
  versions: readonly Version[];
  /** The version in view, by id. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Adds a button to the chosen version, unless it is the current one. */
  onRestore?: (version: Version) => void;
  labels?: Partial<typeof LABELS>;
};

/** Earlier versions of a document: who changed it and when. Choose one to look at it, then bring it back if it was better. */
export function VersionHistory({ versions, value: valueProp, defaultValue, onValueChange, onRestore, labels, ...props }: VersionHistoryProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const current = versions[0]?.id ?? "";
  const [value, setValue] = useControlled(valueProp, defaultValue ?? current, onValueChange);
  const [named, setNamed] = useState(false);
  const shown = versions.filter((version) => !named || version.name);
  return (
    <Box radius="card" border style={{ overflow: "hidden" }} role="region" aria-label={l.history} {...props}>
      <Box px={4} py={3} gap={2} style={{ borderBottomWidth: 1, borderColor: colors.line }}>
        <Text variant="h5">{l.history}</Text>
        <Box row align="center" justify="between">
          <Text variant="small" color="fgMuted">
            {l.named}
          </Text>
          <Switch aria-label={l.named} checked={named} onCheckedChange={setNamed} />
        </Box>
      </Box>
      <Box gap={3} p={2}>
        {shown.length === 0 && (
          <Text variant="small" color="fgMuted" align="center" style={{ paddingVertical: 32 }}>
            {l.none}
          </Text>
        )}
        {byDay(shown).map((group, g) => (
          <Box key={group.day ?? g} gap={1}>
            {group.day && (
              <Text variant="caption" weight="medium" color="fgMuted" role="heading" style={{ paddingHorizontal: 10, paddingTop: 4 }}>
                {group.day}
              </Text>
            )}
            {group.items.map((version) => {
              const chosen = version.id === value;
              const people = version.authors.map((author) => author.name).join(", ");
              return (
                <Box key={version.id} radius="md" bg={chosen ? "primarySubtle" : undefined}>
                  <Pressable gap={1.5} p={2.5} radius="md" hitSlop={0} pressedBg="muted" aria-selected={chosen} aria-label={[version.name, version.time, version.id === current && l.current, version.summary, people].filter(Boolean).join(", ")} onPress={() => setValue(version.id)}>
                    <Box row align="center" gap={2}>
                      {version.name && <Icon as={TagStrokeIcon} size={16} color="link" />}
                      <Box row flex align="center" gap={2}>
                        <Text variant="small" weight="medium" truncate>
                          {version.name ?? version.time}
                        </Text>
                        {version.id === current && <Badge variant={chosen ? "default" : "secondary"}>{l.current}</Badge>}
                      </Box>
                      {version.name && (
                        <Text variant="caption" color="fgMuted">
                          {version.time}
                        </Text>
                      )}
                    </Box>
                    {version.summary && (
                      <Text variant="caption" color="fgMuted">
                        {version.summary}
                      </Text>
                    )}
                    <Box row align="center" gap={1.5}>
                      <Box row>
                        {version.authors.slice(0, 3).map((author, i) => (
                          <Box key={author.id} radius="full" ml={i ? -1 : 0} style={{ borderWidth: 1.5, borderColor: chosen ? colors.primarySubtle : colors.bg }}>
                            <PersonAvatar person={author} size={20} />
                          </Box>
                        ))}
                      </Box>
                      <Box flex>
                        <Text variant="caption" color="fgMuted" truncate>
                          {people}
                        </Text>
                      </Box>
                    </Box>
                  </Pressable>
                  {chosen && onRestore && version.id !== current && (
                    <Box px={2.5} pb={2.5}>
                      <Button size="sm" onPress={() => onRestore(version)}>
                        {l.restore}
                      </Button>
                    </Box>
                  )}
                </Box>
              );
            })}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
