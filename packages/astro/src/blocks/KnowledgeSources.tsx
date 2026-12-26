/** @jsxImportSource preact */
import { bookOpenStrokeIcon, folderStrokeIcon, globeStrokeIcon, plusStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Progress } from "@/components/ui/progress/preact";
import { Switch } from "@/components/ui/switch/preact";
import { createIcon } from "@/lib/icon";

const BookOpenStrokeIcon = createIcon(bookOpenStrokeIcon);
const FolderStrokeIcon = createIcon(folderStrokeIcon);
const GlobeStrokeIcon = createIcon(globeStrokeIcon);
const PlusStrokeIcon = createIcon(plusStrokeIcon);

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
    { name: "Help center", ready: "96 articles, read just now", error: "The sign-in has expired, so answers may be out of date.", status: "error", on: true },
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
    <Card className="w-full max-w-160 gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-h5 font-semibold">{content.title}</h2>
          <p className="text-small text-fg-muted">{content.lead}</p>
        </div>
        <Button size="sm">
          <PlusStrokeIcon aria-hidden="true" />
          {content.add}
        </Button>
      </div>
      <ul className="divide-y divide-line">
        {content.sources.map((source, i) => {
          const Icon = ICONS[i];
          const now = status[i];
          return (
            <li key={source.name} className="flex items-start gap-3 py-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <p className="flex flex-wrap items-center gap-2 text-small font-medium">
                  {source.name}
                  <Badge variant={TONES[now]}>{content.statuses[now]}</Badge>
                </p>
                {now === "syncing" && <Progress value={done[i]} aria-label={content.progress(source.name)} className="my-1 max-w-60" />}
                {now === "ready" && <p className="text-caption text-fg-muted">{source.ready}</p>}
                {now === "error" && (
                  <>
                    <p className="text-caption text-fg-muted">{source.error}</p>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="self-start"
                      onClick={() => setStatus(status.map((value, at) => (at === i ? "syncing" : value)))}
                    >
                      {content.retry}
                    </Button>
                  </>
                )}
              </div>
              <Switch defaultChecked={source.on} aria-label={content.use(source.name)} className="mt-0.5 shrink-0" />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
