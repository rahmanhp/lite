import { CloudCheckStrokeIcon, WifiSlashStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  offline: { title: "You are offline", text: "Keep working. We save your changes here and send them later.", action: "Reconnect" },
  syncing: { title: "Back online", text: "Sending your changes…", action: "Sending" },
  online: { title: "Everything is saved", text: "All your changes are up to date.", action: "Go offline" },
  changes: "Changes on this device",
  items: [
    { name: "Website redesign", text: "Edited 2 minutes ago" },
    { name: "Q3 report", text: "Edited 10 minutes ago" },
    { name: "Meeting notes", text: "Created 12 minutes ago" },
  ],
  waiting: "Waiting",
  saved: "Saved",
} as const;

/** Offline without panic: work goes on, the waiting changes are listed, and they are sent when the connection is back. */
export function Offline() {
  // In an app, follow the `online` and `offline` events of the window instead of the button.
  const [status, setStatus] = useState<"offline" | "syncing" | "online">("offline");
  useEffect(() => {
    if (status !== "syncing") return;
    const timer = setTimeout(() => setStatus("online"), 1500);
    return () => clearTimeout(timer);
  }, [status]);
  const text = content[status];
  const online = status === "online";
  return (
    <Card w="100%" maxW={520} gap={0} p={0} style={{ overflow: "hidden" }}>
      <Box row wrap align="center" gapX={3} gapY={3} p={4} bg={online ? "successSubtle" : "warningSubtle"}>
        <Box shrink>
          {status === "offline" && <Icon as={WifiSlashStrokeIcon} size={20} color={online ? "success" : "warning"} />}
          {status === "syncing" && <Spinner size={16} aria-hidden />}
          {online && <Icon as={CloudCheckStrokeIcon} size={20} color={online ? "success" : "warning"} />}
        </Box>
        <Box minW={160} flex aria-live="polite">
          <Text variant="small" weight="semibold">
            {text.title}
          </Text>
          <Text variant="small" color="fgMuted">
            {text.text}
          </Text>
        </Box>
        <Button
          size="sm"
          variant="secondary"
          aria-disabled={status === "syncing" || undefined}
          onPress={() => setStatus(status === "offline" ? "syncing" : status === "online" ? "offline" : status)}
        >
          {text.action}
        </Button>
      </Box>
      <Box p={4}>
        <Text variant="caption" weight="medium" color="fgMuted" role="heading">
          {content.changes}
        </Text>
        <Box divide>
          {content.items.map((item) => (
            <Box key={item.name} row align="center" justify="between" gap={3} py={3}>
              <Box shrink>
                <Text variant="small" weight="medium">
                  {item.name}
                </Text>
                <Text variant="caption" color="fgMuted">
                  {item.text}
                </Text>
              </Box>
              <Badge variant={online ? "success" : "secondary"} self="center">
                {online ? content.saved : content.waiting}
              </Badge>
            </Box>
          ))}
        </Box>
      </Box>
    </Card>
  );
}
