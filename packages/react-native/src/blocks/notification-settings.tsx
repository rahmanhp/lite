import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Notifications",
  lead: "Choose what reaches you, and where.",
  event: "Event",
  channels: ["Email", "Push"],
  choice: (event: string, channel: string) => `${event} by ${channel.toLowerCase()}`,
  events: [
    { name: "Mentions", text: "When someone writes your name.", on: [true, true] },
    { name: "Assigned tasks", text: "When a task becomes yours.", on: [true, true] },
    { name: "Comments", text: "On projects you follow.", on: [false, true] },
    { name: "Weekly summary", text: "Every Monday morning.", on: [true, false] },
  ],
  quiet: "Quiet hours",
  quietText: "Hold push notifications while you rest.",
  from: "From",
  to: "To",
  hours: ["06:00", "07:00", "08:00", "20:00", "21:00", "22:00"],
} as const;

/** Events in rows and channels in columns, with quiet hours for push. */
export function NotificationSettings() {
  const [quiet, setQuiet] = useState(true);
  return (
    <Card w="100%" maxW={640} gap={5} p={4}>
      <Box gap={1}>
        <Text variant="h5">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box>
        <Box>
          <Box borderBottom>
            <Box py={2}>
              <Text align="left" variant="caption" color="fgMuted" weight="medium">
                {content.event}
              </Text>
            </Box>
            {content.channels.map((channel) => (
              <Box key={channel} w={64} py={2}>
                <Text align="center" variant="caption" color="fgMuted" weight="medium">
                  {channel}
                </Text>
              </Box>
            ))}
          </Box>
        </Box>
        <Box divide>
          {content.events.map((event) => (
            <Box key={event.name}>
              <Box py={3} pr={3}>
                <Text align="left" variant="small" weight="medium">
                  {event.name}
                </Text>
                <Text align="left" variant="caption" color="fgMuted">
                  {event.text}
                </Text>
              </Box>
              {content.channels.map((channel, i) => (
                <Box key={channel} py={3}>
                  <Checkbox defaultChecked={event.on[i]} aria-label={content.choice(event.name, channel)} />
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      </Box>
      <Box gap={4} radius="card" border p={4}>
        <Box row align="center" justify="between" gap={4}>
          <Box shrink>
            <Label>{content.quiet}</Label>
            <Text variant="caption" color="fgMuted">
              {content.quietText}
            </Text>
          </Box>
          <Switch checked={quiet} onCheckedChange={setQuiet} />
        </Box>
        {quiet && (
          <Box row wrap gap={4}>
            <Hour label={content.from} value="22:00" />
            <Hour label={content.to} value="07:00" />
          </Box>
        )}
      </Box>
    </Card>
  );
}

function Hour({ id, label, value }: { id: string; label: string; value: string }) {
  return (
    <Box row align="center" gap={2}>
      <Label color="fgMuted">{label}</Label>
      <Select defaultValue={value}>
        <SelectTrigger w={112}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {content.hours.map((hour) => (
            <SelectItem key={hour} value={hour}>
              {hour}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Box>
  );
}
