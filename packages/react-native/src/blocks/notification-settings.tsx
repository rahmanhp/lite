import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
      <Box divide>
        <Box row align="center" pb={2}>
          <Text variant="caption" color="fgMuted" weight="medium" style={{ flex: 1 }}>
            {content.event}
          </Text>
          {content.channels.map((channel) => (
            <Text key={channel} align="center" variant="caption" color="fgMuted" weight="medium" style={{ width: 56 }}>
              {channel}
            </Text>
          ))}
        </Box>
        {content.events.map((event) => (
          <Box key={event.name} row align="center" py={3}>
            <Box flex pr={3}>
              <Text variant="small" weight="medium">
                {event.name}
              </Text>
              <Text variant="caption" color="fgMuted">
                {event.text}
              </Text>
            </Box>
            {content.channels.map((channel, i) => (
              <Box key={channel} w={56} align="center">
                <Checkbox self="center" defaultChecked={event.on[i]} aria-label={content.choice(event.name, channel)} />
              </Box>
            ))}
          </Box>
        ))}
      </Box>
      <Box gap={4} radius="card" border p={4}>
        <Box row align="center" justify="between" gap={4}>
          <Box shrink>
            <Text variant="small" weight="medium">
              {content.quiet}
            </Text>
            <Text variant="caption" color="fgMuted">
              {content.quietText}
            </Text>
          </Box>
          <Switch aria-label={content.quiet} checked={quiet} onCheckedChange={setQuiet} />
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

function Hour({ label, value }: { label: string; value: string }) {
  return (
    <Box row align="center" gap={2}>
      <Text variant="small" color="fgMuted" style={{ width: 40 }}>
        {label}
      </Text>
      <Select defaultValue={value}>
        <SelectTrigger aria-label={label} w={112}>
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
