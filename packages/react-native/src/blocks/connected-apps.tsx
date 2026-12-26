import { CalendarStrokeIcon, ChatCircleStrokeIcon, CloudStrokeIcon, GitBranchStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Connected apps",
  lead: "Bring your other tools in. You can disconnect them at any time.",
  connected: "Connected",
  connect: "Connect",
  disconnect: "Disconnect",
  label: (action: string, app: string) => `${action} ${app}`,
  on: (app: string) => `${app} is connected.`,
  off: (app: string) => `${app} is disconnected.`,
  apps: [
    { name: "Calendar", text: "Shows due dates next to your events.", on: true },
    { name: "Team chat", text: "Posts updates to a channel you choose.", on: true },
    { name: "Cloud storage", text: "Attaches files without uploading them again.", on: false },
    { name: "Code host", text: "Links branches and changes to tasks.", on: false },
  ],
} as const;
const ICONS = [CalendarStrokeIcon, ChatCircleStrokeIcon, CloudStrokeIcon, GitBranchStrokeIcon];

/** The apps you can link, what each one does, and whether it is on. Use logos from Lite Logos for real apps. */
export function ConnectedApps() {
  const [on, setOn] = useState<boolean[]>(content.apps.map((app) => app.on));
  const [message, setMessage] = useState("");
  return (
    <Card w="100%" maxW={640} gap={4} p={4}>
      <Box gap={1}>
        <Text variant="h5">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box divide>
        {content.apps.map((app, i) => {
          const Glyph = ICONS[i];
          const action = on[i] ? content.disconnect : content.connect;
          return (
            <Box key={app.name} row align="center" gap={3} py={3}>
              <Box row size={40} align="center" justify="center" radius="md" border>
                <Icon as={Glyph} size={20} color="fgMuted" />
              </Box>
              <Box flex>
                <Box row wrap align="center" gap={2}>
                  <Text variant="small" weight="medium">
                    {app.name}
                  </Text>
                  {on[i] && (
                    <Badge variant="success" self="center">
                      {content.connected}
                    </Badge>
                  )}
                </Box>
                <Text variant="caption" color="fgMuted">
                  {app.text}
                </Text>
              </Box>
              <Button
                size="sm"
                variant={on[i] ? "ghost" : "secondary"}
                aria-label={content.label(action, app.name)}
                onPress={() => {
                  setOn(on.map((value, at) => (at === i ? !value : value)));
                  setMessage(on[i] ? content.off(app.name) : content.on(app.name));
                }}
              >
                {action}
              </Button>
            </Box>
          );
        })}
      </Box>
    </Card>
  );
}
