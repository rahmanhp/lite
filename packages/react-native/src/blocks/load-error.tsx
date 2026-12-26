import { CloudWarningStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/code-block";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "We could not load your projects",
  text: "The server took too long to answer. Your work is safe.",
  retry: "Try again",
  retrying: "Trying again…",
  failed: "Still no answer. Wait a minute, then try again.",
  details: "Details for support",
  code: "Request 8f2a-41c7, timed out after 30s, 25 Dec 2026 09:41",
  copy: "Copy details",
  copied: "Copied",
} as const;

/** When a section fails to load: what happened in plain words, a retry that shows it is working, and details to share. */
export function LoadError() {
  const [status, setStatus] = useState<"error" | "retrying" | "failed">("error");
  const retrying = status === "retrying";
  // The example waits, then fails again. Load your data here instead.
  useEffect(() => {
    if (!retrying) return;
    const timer = setTimeout(() => setStatus("failed"), 1500);
    return () => clearTimeout(timer);
  }, [retrying]);
  return (
    <Card w="100%" maxW={480} align="center" gap={4} p={8}>
      <Box row size={48} align="center" justify="center" radius="card" bg="dangerSubtle">
        <Icon as={CloudWarningStrokeIcon} size={24} color="danger" />
      </Box>
      <Box gap={1}>
        <Text align="center" variant="h5">
          {content.title}
        </Text>
        <Text align="center" variant="small" color="fgMuted">
          {content.text}
        </Text>
      </Box>
      <Button aria-disabled={retrying || undefined} onPress={() => setStatus("retrying")}>
        {retrying && <Spinner size={16} aria-hidden />}
        {retrying ? content.retrying : content.retry}
      </Button>
      {status === "failed" ? (
        <Text align="center" variant="caption" color="fgMuted" aria-live="polite">
          {content.failed}
        </Text>
      ) : null}
      <Collapsible w="100%" align="center" borderTop pt={4}>
        <CollapsibleTrigger weight="medium" color="fgMuted">
          {content.details}
        </CollapsibleTrigger>
        <CollapsibleContent w="100%">
          <Box row align="center" gap={2} radius="md" bg="surface" py={1} pr={1} pl={3}>
            <Text align="left" variant="code" color="fgMuted" mono style={{ flex: 1 }}>
              {content.code}
            </Text>
            <CopyButton text={content.code} label={content.copy} copiedLabel={content.copied} />
          </Box>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
