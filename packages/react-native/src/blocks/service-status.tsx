import { CheckCircleStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "One service is slow",
  lead: "Everything else works as it should. Checked one minute ago.",
  follow: "Tell me when it is fixed",
  following: "We will tell you",
  states: { good: "Works", slow: "Slow", down: "Down" },
  days: "Last 30 days",
  today: "Today",
  uptime: (share: string) => `${share} up`,
  summary: (slow: number, down: number) => `${slow} slow days, ${down} days with an outage in the last 30 days`,
  /** The days that were not good, counted back from today (0). */
  services: [
    { name: "Website", state: "good", uptime: "100%", days: {} },
    { name: "Sign-in", state: "good", uptime: "99.98%", days: { 17: "slow" } },
    { name: "File uploads", state: "slow", uptime: "99.41%", days: { 0: "slow", 9: "down", 10: "slow" } },
    { name: "Email", state: "good", uptime: "99.95%", days: { 22: "slow" } },
  ] as { name: string; state: State; uptime: string; days: Record<number, State> }[],
  incident: "Uploads take longer than usual",
  now: "Being fixed",
  updates: [
    { time: "10:42", text: "We found the cause and are adding servers. Uploads are getting faster." },
    { time: "10:15", text: "Files over 50 MB can take several minutes. Nothing gets lost." },
    { time: "10:02", text: "We see slow uploads and are looking into it." },
  ],
};
type State = "good" | "slow" | "down";
const TONES = { good: "success", slow: "warning", down: "danger" } as const;
const BARS = { good: "bg-success", slow: "bg-warning", down: "bg-danger" };

/** Is it down, or is it me? The answer first, then the open problem with its updates, then every service. */
export function ServiceStatus() {
  const [follows, setFollows] = useState(false);
  return (
    <Box w="100%" maxW={800} gap={4}>
      <Box row wrap align="center" justify="between" gap={4} radius="card" bg="warningSubtle" p={5}>
        <Box flex /* TODO(port): basis-65 */>
          <Text variant="h5">{content.title}</Text>
          <Text variant="small">{content.lead}</Text>
        </Box>
        <Button variant="secondary" aria-pressed={follows} onPress={() => setFollows(!follows)}>
          {follows && <CheckCircleStrokeIcon />}
          {follows ? content.following : content.follow}
        </Button>
      </Box>
      <Card>
        <Box row wrap align="center" justify="between" gap={2}>
          <Text variant="body" weight="semibold" role="heading">
            {content.incident}
          </Text>
          <Badge variant="warning" self="center">
            {content.now}
          </Badge>
        </Box>
        <Box gap={3}>
          {content.updates.map((update, i) => (
            <Box key={update.time} row gap={3}>
              <Text variant="small" color="fgMuted" tabular style={{ flexShrink: 0, width: 40 }}>
                {update.time}
              </Text>
              <Text variant="small" color={i > 0 ? "fgMuted" : undefined}>
                {update.text}
              </Text>
            </Box>
          ))}
        </Box>
      </Card>
      <Card gap={6}>
        {content.services.map((service) => {
          const bad = Object.values(service.days);
          return (
            <Box key={service.name} aria-label={service.name}>
              <Box row align="center" justify="between" gap={3}>
                <Text variant="small" weight="semibold" role="heading">
                  {service.name}
                </Text>
                <StatusIndicator size="sm" tone={TONES[service.state]} pulse={service.state !== "good"}>
                  {content.states[service.state]}
                </StatusIndicator>
              </Box>
              <Box
                row
                mt={2}
                h={32}
                gap={0.5}
                role="img"
                aria-label={content.summary(bad.filter((day) => day === "slow").length, bad.filter((day) => day === "down").length)}
              >
                {Array.from({ length: 30 }, (_, i) => (
                  <Box key={i} flex radius="sm" /* TODO(port): BARS[service.days[29 - i] ?? "good"] */></Box>
                ))}
              </Box>
              <Box row mt={1.5} justify="between">
                <Text variant="caption" color="fgMuted">
                  {content.days}
                </Text>
                <Text variant="caption" color="fgMuted">
                  {content.uptime(service.uptime)}
                </Text>
                <Text variant="caption" color="fgMuted">
                  {content.today}
                </Text>
              </Box>
            </Box>
          );
        })}
      </Card>
    </Box>
  );
}
