import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Access requests",
  waiting: (count: number) => (count ? `${count} waiting for you` : "Nothing is waiting for you."),
  roles: { viewer: "Can view", editor: "Can edit" },
  role: (name: string) => `Access for ${name}`,
  approve: "Approve",
  decline: "Decline",
  approveName: (name: string) => `Approve ${name}`,
  declineName: (name: string) => `Decline ${name}`,
  approved: "Approved",
  declined: "Declined",
  undo: "Undo",
  undoName: (name: string) => `Undo for ${name}`,
  requests: [
    {
      initials: "DK",
      name: "Dina Kusuma",
      project: "Brand refresh",
      time: "10 minutes ago",
      note: "I am writing the launch page and need the final logo.",
      role: "viewer",
    },
    { initials: "BS", name: "Bima Surya", project: "Mobile app", time: "Yesterday", note: "Joining the team on Monday.", role: "editor" },
    { initials: "NL", name: "Nadia Lestari", project: "Q3 report", time: "2 days ago", note: "", role: "viewer" },
  ],
} as const;
type Answer = "approved" | "declined";

/** Requests to join a project, each with its reason: pick the access, approve or decline, and undo a slip. */
export function AccessRequests() {
  const [answers, setAnswers] = useState<Record<string, Answer | undefined>>({});
  const waiting = content.requests.filter((request) => !answers[request.name]).length;
  return (
    <Card w="100%" maxW={640} gap={2} p={4}>
      <Text variant="h5">{content.title}</Text>
      <Text variant="small" color="fgMuted" aria-live="polite">
        {content.waiting(waiting)}
      </Text>
      <Box divide>
        {content.requests.map((request) => {
          const answer = answers[request.name];
          return (
            <Box key={request.name} row wrap align="start" gapX={3} gapY={3} py={4}>
              <Avatar aria-hidden size={40}>
                <AvatarFallback>{request.initials}</AvatarFallback>
              </Avatar>
              <Box flex>
                <Text variant="small">
                  <Text weight="semibold">{request.name}</Text> · {request.project}
                </Text>
                <Text variant="caption" color="fgMuted">
                  {request.time}
                </Text>
                {request.note && (
                  <Text variant="small" color="fgMuted" style={{ marginTop: 8 }}>
                    {request.note}
                  </Text>
                )}
              </Box>
              <Box row wrap align="center" gap={2} pl={13} w="100%">
                {answer ? (
                  <>
                    <Badge variant={answer === "approved" ? "success" : "secondary"} self="center">
                      {content[answer]}
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={content.undoName(request.name)}
                      onPress={() => setAnswers({ ...answers, [request.name]: undefined })}
                    >
                      {content.undo}
                    </Button>
                  </>
                ) : (
                  <>
                    <Select defaultValue={request.role}>
                      <SelectTrigger size="sm" aria-label={content.role(request.name)}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(content.roles).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      variant="secondary"
                      aria-label={content.declineName(request.name)}
                      onPress={() => setAnswers({ ...answers, [request.name]: "declined" })}
                    >
                      {content.decline}
                    </Button>
                    <Button
                      size="sm"
                      aria-label={content.approveName(request.name)}
                      onPress={() => setAnswers({ ...answers, [request.name]: "approved" })}
                    >
                      {content.approve}
                    </Button>
                  </>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Card>
  );
}
