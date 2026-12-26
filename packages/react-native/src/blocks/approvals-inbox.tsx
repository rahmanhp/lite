import { CheckCircleStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Approval } from "@/components/ui/approval";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";

type Answer = "once" | "always" | "denied";

/** Example content: replace it with your own. */
const content = {
  title: "Waiting for your yes",
  lead: "Agents stop here before they do something that others will see or that costs money.",
  views: "Requests",
  waiting: "Waiting",
  answered: "Answered",
  empty: "Nothing waits for you",
  emptyText: "Agents go on with their work and ask here when they need you.",
  none: "Your answers will be listed here.",
  results: { once: "Allowed once, just now", always: "Allowed from now on", denied: "Not allowed. The agent was told." },
  requests: [
    {
      id: "email",
      agent: "Inbox helper",
      time: "2 minutes ago",
      title: "Send this email to Bima Surya?",
      details: "It cannot be taken back after sending.",
      preview: "Hi Bima, the final price list is attached. Could you check it before 15:00? Thank you, Ana",
      always: true,
    },
    {
      id: "pay",
      agent: "Bookkeeper",
      time: "20 minutes ago",
      title: "Pay invoice 1042?",
      details: "Rp4.200.000 to Studio Biru, from the main account.",
      preview: "Matches order 318 from 2 December. Due tomorrow.",
      always: false,
    },
    {
      id: "delete",
      agent: "Customer list",
      time: "Yesterday",
      title: "Merge 12 double contacts?",
      details: "You can undo it for 30 days.",
      preview: "Same email address, different spelling of the name. The newest entry stays.",
      always: true,
    },
  ],
};

/** Everything agents ask before they act, in one place: who asks, what happens, and the exact content they want to send. */
export function ApprovalsInbox() {
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const waiting = content.requests.filter((request) => !answers[request.id]);
  const answered = content.requests.filter((request) => answers[request.id]);
  const card = (request: (typeof content.requests)[number]) => {
    const answer = answers[request.id];
    return (
      <Box key={request.id} gap={2}>
        <Box row align="center" justify="between" gap={3}>
          <Text variant="caption" weight="medium">
            {request.agent}
          </Text>
          <Text variant="caption" color="fgMuted">
            {request.time}
          </Text>
        </Box>
        <Box>
          <Box border bg="muted" p={4} style={{ borderTopLeftRadius: 12, borderTopRightRadius: 12, borderBottomWidth: 0 }}>
            <Text variant="small" color="fgMuted">
              {request.preview}
            </Text>
          </Box>
          <Approval
            title={request.title}
            details={request.details}
            allowAlways={request.always}
            status={!answer ? "waiting" : answer === "denied" ? "denied" : "approved"}
            result={answer && content.results[answer]}
            onAllow={(scope) => setAnswers({ ...answers, [request.id]: scope })}
            onDeny={() => setAnswers({ ...answers, [request.id]: "denied" })}
            style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }}
          />
        </Box>
      </Box>
    );
  };
  return (
    <Box w="100%" maxW={640}>
      <Text variant="h4">{content.title}</Text>
      <Text variant="small" color="fgMuted" style={{ marginTop: 4 }}>
        {content.lead}
      </Text>
      <Tabs mt={5} defaultValue="waiting">
        <TabsList aria-label={content.views}>
          <TabsTrigger value="waiting">
            {content.waiting}
            <Badge self="center">{waiting.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="answered">
            {content.answered}
            <Badge self="center" variant="secondary">
              {answered.length}
            </Badge>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="waiting">
          {waiting.length > 0 ? (
            <Box gap={6} role="list">
              {waiting.map(card)}
            </Box>
          ) : (
            <Box align="center" gap={2} radius="card" border bg="bg" px={6} py={12} aria-live="polite">
              <Icon as={CheckCircleStrokeIcon} size={32} color="success" />
              <Text align="center" variant="small" weight="semibold">
                {content.empty}
              </Text>
              <Text align="center" variant="small" color="fgMuted">
                {content.emptyText}
              </Text>
            </Box>
          )}
        </TabsContent>
        <TabsContent value="answered">
          {answered.length > 0 ? (
            <Box gap={6} role="list">
              {answered.map(card)}
            </Box>
          ) : (
            <Box radius="card" border bg="bg" p={8}>
              <Text align="center" variant="small" color="fgMuted">
                {content.none}
              </Text>
            </Box>
          )}
        </TabsContent>
      </Tabs>
    </Box>
  );
}
