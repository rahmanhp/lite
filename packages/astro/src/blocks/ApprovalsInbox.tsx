/** @jsxImportSource preact */
import { checkCircleStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Approval } from "@/components/ui/approval/preact";
import { Badge } from "@/components/ui/badge/preact";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs/preact";
import { createIcon } from "@/lib/icon";

const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);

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
      <li key={request.id} className="flex flex-col gap-2">
        <p className="flex items-center justify-between gap-3 text-caption text-fg-muted">
          <span className="font-medium text-fg">{request.agent}</span>
          {request.time}
        </p>
        <div className="flex flex-col">
          <blockquote className="rounded-t-lg border border-b-0 border-line bg-muted p-4 text-small text-fg-muted">{request.preview}</blockquote>
          <Approval
            className="rounded-t-none"
            title={request.title}
            details={request.details}
            allowAlways={request.always}
            status={!answer ? "waiting" : answer === "denied" ? "denied" : "approved"}
            result={answer && content.results[answer]}
            onAllow={(scope) => setAnswers({ ...answers, [request.id]: scope })}
            onDeny={() => setAnswers({ ...answers, [request.id]: "denied" })}
          />
        </div>
      </li>
    );
  };
  return (
    <div className="w-full max-w-160">
      <h2 className="text-h4 font-semibold">{content.title}</h2>
      <p className="mt-1 text-small text-fg-muted">{content.lead}</p>
      <Tabs defaultValue="waiting" className="mt-5">
        <TabsList aria-label={content.views}>
          <TabsTrigger value="waiting">
            {content.waiting}{" "}
            <Badge className="ml-2">{waiting.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="answered">
            {content.answered}{" "}
            <Badge variant="secondary" className="ml-2">{answered.length}</Badge>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="waiting">
          {waiting.length > 0 ? (
            <ul role="list" className="flex flex-col gap-6">
              {waiting.map(card)}
            </ul>
          ) : (
            <div role="status" className="flex flex-col items-center gap-2 rounded-lg border border-line bg-bg px-6 py-12 text-center">
              <CheckCircleStrokeIcon aria-hidden="true" className="size-8 text-success" />
              <p className="text-small font-semibold">{content.empty}</p>
              <p className="text-small text-fg-muted">{content.emptyText}</p>
            </div>
          )}
        </TabsContent>
        <TabsContent value="answered">
          {answered.length > 0 ? (
            <ul role="list" className="flex flex-col gap-6">
              {answered.map(card)}
            </ul>
          ) : (
            <p className="rounded-lg border border-line bg-bg p-8 text-center text-small text-fg-muted">{content.none}</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
