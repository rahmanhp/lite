import { BookOpenStrokeIcon, FolderStrokeIcon, GlobeStrokeIcon, PlusStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Knowledge",
  lead: "What the assistant can read when it answers.",
  add: "Add source",
  use: (name: string) => `Use ${name}`,
  statuses: { ready: "Up to date", syncing: "Reading", error: "Needs attention" },
  progress: (name: string) => `Reading ${name}`,
  retry: "Sign in again",
  sources: [
    { name: "Company handbook", ready: "42 pages, read today at 8:00", error: "", status: "ready", on: true },
    { name: "Project files", ready: "318 files, read just now", error: "", status: "syncing", on: true },
    {
      name: "Help center",
      ready: "96 articles, read just now",
      error: "The sign-in has expired, so answers may be out of date.",
      status: "error",
      on: true,
    },
  ],
} as const;
const ICONS = [BookOpenStrokeIcon, FolderStrokeIcon, GlobeStrokeIcon];
const TONES = { ready: "success", syncing: "secondary", error: "warning" } as const;
type Status = keyof typeof TONES;

/** The places the assistant reads from, how fresh each one is, what is wrong with it, and a switch to leave it out. */
export function KnowledgeSources() {
  const [status, setStatus] = useState<Status[]>(content.sources.map((source) => source.status));
  const [done, setDone] = useState<number[]>(content.sources.map((_, i) => (i === 1 ? 60 : 0)));
  // The example reads a little every moment. Use the progress of your own sync instead.
  useEffect(() => {
    const at = status.indexOf("syncing");
    if (at < 0) return;
    const timer = setTimeout(() => {
      if (done[at] < 100) setDone(done.map((value, i) => (i === at ? value + 10 : value)));
      else setStatus(status.map((value, i) => (i === at ? "ready" : value)));
    }, 600);
    return () => clearTimeout(timer);
  }, [status, done]);
  return (
    <Card w="100%" maxW={640} gap={4} p={4}>
      <Box row wrap align="center" justify="between" gap={3}>
        <Box gap={1} shrink>
          <Text variant="h5">{content.title}</Text>
          <Text variant="small" color="fgMuted">
            {content.lead}
          </Text>
        </Box>
        <Button size="sm">
          <PlusStrokeIcon />
          {content.add}
        </Button>
      </Box>
      <Box divide>
        {content.sources.map((source, i) => {
          const Glyph = ICONS[i];
          const now = status[i];
          return (
            <Box key={source.name} row align="start" gap={3} py={4}>
              <Box row size={40} align="center" justify="center" radius="md" bg="muted">
                <Icon as={Glyph} size={20} color="fgMuted" />
              </Box>
              <Box flex gap={1.5}>
                <Box row wrap align="center" gap={2}>
                  <Text variant="small" weight="medium">
                    {source.name}
                  </Text>
                  <Badge variant={TONES[now]} self="center">
                    {content.statuses[now]}
                  </Badge>
                </Box>
                {now === "syncing" && <Progress my={1} maxW={240} value={done[i]} aria-label={content.progress(source.name)} />}
                {now === "ready" && (
                  <Text variant="caption" color="fgMuted">
                    {source.ready}
                  </Text>
                )}
                {now === "error" && (
                  <>
                    <Text variant="caption" color="fgMuted">
                      {source.error}
                    </Text>
                    <Button
                      self="start"
                      size="sm"
                      variant="secondary"
                      onPress={() => setStatus(status.map((value, at) => (at === i ? "syncing" : value)))}
                    >
                      {content.retry}
                    </Button>
                  </>
                )}
              </Box>
              <Switch mt={0.5} defaultChecked={source.on} aria-label={content.use(source.name)} />
            </Box>
          );
        })}
      </Box>
    </Card>
  );
}
