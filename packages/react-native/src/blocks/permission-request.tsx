import { BellStrokeIcon, CameraStrokeIcon, CheckCircleStrokeIcon, LocationStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Before you start",
  lead: "Allow only what you need. You can change this later in Settings.",
  allow: "Allow",
  allowed: "Allowed",
  label: (name: string) => `Allow ${name.toLowerCase()}`,
  permissions: [
    { name: "Notifications", text: "Hear about replies and due dates. No marketing." },
    { name: "Camera", text: "Scan a document straight into a project." },
    { name: "Location", text: "Find meeting rooms near you, only while the app is open." },
  ],
  later: "Not now",
  next: "Continue",
} as const;
const ICONS = [BellStrokeIcon, CameraStrokeIcon, LocationStrokeIcon];

/** Why each permission helps, before the system asks. Every one is optional, and people can go on without them. */
export function PermissionRequest() {
  const [allowed, setAllowed] = useState<string[]>([]);
  return (
    <Card w="100%" maxW={480} gap={5} p={6}>
      <Box gap={1}>
        <Text variant="h4">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box gap={4}>
        {content.permissions.map((permission, i) => {
          const Glyph = ICONS[i];
          const on = allowed.includes(permission.name);
          return (
            <Box key={permission.name} row align="center" gap={3}>
              <Box row size={40} align="center" justify="center" radius="card" bg="primarySubtle">
                <Icon as={Glyph} size={20} color="link" />
              </Box>
              <Box flex>
                <Text variant="small" weight="medium">
                  {permission.name}
                </Text>
                <Text variant="caption" color="fgMuted">
                  {permission.text}
                </Text>
              </Box>
              <Button
                size="sm"
                variant={on ? "ghost" : "secondary"}
                aria-label={content.label(permission.name)}
                aria-pressed={on}
                onPress={() =>
                  setAllowed(on ? allowed.filter((name) => name !== permission.name) : [...allowed, permission.name])
                } /* TODO(port): on ? "text-success" : undefined */
              >
                {on && <CheckCircleStrokeIcon />}
                {on ? content.allowed : content.allow}
              </Button>
            </Box>
          );
        })}
      </Box>
      <Button variant={allowed.length > 0 ? "primary" : "ghost"}>{allowed.length > 0 ? content.next : content.later}</Button>
    </Card>
  );
}
