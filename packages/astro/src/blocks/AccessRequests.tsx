/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";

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
    { initials: "DK", name: "Dina Kusuma", project: "Brand refresh", time: "10 minutes ago", note: "I am writing the launch page and need the final logo.", role: "viewer" },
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
    <Card className="w-full max-w-160 gap-2 p-4 @container sm:p-6">
      <h2 className="text-h5 font-semibold">{content.title}</h2>
      <p role="status" className="text-small text-fg-muted">
        {content.waiting(waiting)}
      </p>
      <ul className="divide-y divide-line">
        {content.requests.map((request) => {
          const answer = answers[request.name];
          return (
            <li key={request.name} className="flex flex-wrap items-start gap-x-3 gap-y-3 py-4 last:pb-0">
              <Avatar aria-hidden="true" size={40}>
                <AvatarFallback>{request.initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-small">
                  <span className="font-semibold">{request.name}</span> · {request.project}
                </p>
                <p className="text-caption text-fg-muted">{request.time}</p>
                {request.note && <p className="mt-2 text-small text-fg-muted">{request.note}</p>}
              </div>
              <div className="flex w-full flex-wrap items-center gap-2 pl-13 @min-[34rem]:w-auto @min-[34rem]:pl-0">
                {answer ? (
                  <>
                    <Badge variant={answer === "approved" ? "success" : "secondary"}>{content[answer]}</Badge>
                    <Button size="sm" variant="ghost" aria-label={content.undoName(request.name)} onClick={() => setAnswers({ ...answers, [request.name]: undefined })}>
                      {content.undo}
                    </Button>
                  </>
                ) : (
                  <>
                    <Select defaultValue={request.role}>
                      <SelectTrigger size="sm" aria-label={content.role(request.name)} className="w-full @min-[34rem]:w-28">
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
                    <Button size="sm" variant="secondary" aria-label={content.declineName(request.name)} onClick={() => setAnswers({ ...answers, [request.name]: "declined" })}>
                      {content.decline}
                    </Button>
                    <Button size="sm" aria-label={content.approveName(request.name)} onClick={() => setAnswers({ ...answers, [request.name]: "approved" })}>
                      {content.approve}
                    </Button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
