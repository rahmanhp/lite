/** @jsxImportSource preact */
import { checkCircleStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { StatusIndicator } from "@/components/ui/status-indicator/preact";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";

const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);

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
    <div className="flex w-full max-w-200 flex-col gap-4 @container">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-warning-subtle p-5">
        <div className="min-w-0 flex-1 basis-65">
          <h2 className="text-h5 font-semibold">{content.title}</h2>
          <p className="text-small">{content.lead}</p>
        </div>
        <Button variant="secondary" aria-pressed={follows} onClick={() => setFollows(!follows)}>
          {follows && <CheckCircleStrokeIcon aria-hidden="true" />}
          {follows ? content.following : content.follow}
        </Button>
      </div>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-body font-semibold">{content.incident}</h3>
          <Badge variant="warning">{content.now}</Badge>
        </div>
        <ol className="flex flex-col gap-3 text-small">
          {content.updates.map((update, i) => (
            <li key={update.time} className="flex gap-3">
              <span className="w-10 shrink-0 text-fg-muted tabular-nums">{update.time}</span>
              <span className={cn(i > 0 && "text-fg-muted")}>{update.text}</span>
            </li>
          ))}
        </ol>
      </Card>
      <Card className="gap-6">
        {content.services.map((service) => {
          const bad = Object.values(service.days);
          return (
            <section key={service.name} aria-label={service.name}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-small font-semibold">{service.name}</h3>
                <StatusIndicator size="sm" tone={TONES[service.state]} pulse={service.state !== "good"}>
                  {content.states[service.state]}
                </StatusIndicator>
              </div>
              <div role="img" aria-label={content.summary(bad.filter((day) => day === "slow").length, bad.filter((day) => day === "down").length)} className="mt-2 flex h-8 gap-0.5">
                {Array.from({ length: 30 }, (_, i) => (
                  <span key={i} className={cn("flex-1 rounded-sm", BARS[service.days[29 - i] ?? "good"])} />
                ))}
              </div>
              <p className="mt-1.5 flex justify-between text-caption text-fg-muted">
                <span>{content.days}</span>
                <span>{content.uptime(service.uptime)}</span>
                <span>{content.today}</span>
              </p>
            </section>
          );
        })}
      </Card>
    </div>
  );
}
