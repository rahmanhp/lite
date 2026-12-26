/** @jsxImportSource preact */
import { cloudCheckStrokeIcon, wifiSlashStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Spinner } from "@/components/ui/spinner/preact";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";

const WifiSlashStrokeIcon = createIcon(wifiSlashStrokeIcon);
const CloudCheckStrokeIcon = createIcon(cloudCheckStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  offline: { title: "You are offline", text: "Keep working. We save your changes here and send them later.", action: "Reconnect" },
  syncing: { title: "Back online", text: "Sending your changes…", action: "Sending" },
  online: { title: "Everything is saved", text: "All your changes are up to date.", action: "Go offline" },
  changes: "Changes on this device",
  items: [
    { name: "Website redesign", text: "Edited 2 minutes ago" },
    { name: "Q3 report", text: "Edited 10 minutes ago" },
    { name: "Meeting notes", text: "Created 12 minutes ago" },
  ],
  waiting: "Waiting",
  saved: "Saved",
} as const;
/** Offline without panic: work goes on, the waiting changes are listed, and they are sent when the connection is back. */
export function Offline() {
  // In an app, follow the `online` and `offline` events of the window instead of the button.
  const [status, setStatus] = useState<"offline" | "syncing" | "online">("offline");
  useEffect(() => {
    if (status !== "syncing") return;
    const timer = setTimeout(() => setStatus("online"), 1500);
    return () => clearTimeout(timer);
  }, [status]);
  const text = content[status];
  const online = status === "online";
  return (
    <Card className="w-full max-w-130 gap-0 overflow-hidden p-0">
      <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-3 p-4 transition-colors", online ? "bg-success-subtle" : "bg-warning-subtle")}>
        <span className={online ? "text-success" : "text-warning"}>
          {status === "offline" && <WifiSlashStrokeIcon aria-hidden="true" className="size-5" />}
          {status === "syncing" && <Spinner size={16} aria-hidden="true" className="text-current" />}
          {online && <CloudCheckStrokeIcon aria-hidden="true" className="size-5" />}
        </span>
        <div role="status" className="min-w-40 flex-1">
          <p className="text-small font-semibold">{text.title}</p>
          <p className="text-small text-fg-muted">{text.text}</p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          aria-disabled={status === "syncing" || undefined}
          onClick={() => setStatus(status === "offline" ? "syncing" : status === "online" ? "offline" : status)}
        >
          {text.action}
        </Button>
      </div>
      <section aria-labelledby="offline-changes" className="p-4">
        <h3 id="offline-changes" className="text-caption font-medium text-fg-muted">
          {content.changes}
        </h3>
        <ul className="divide-y divide-line">
          {content.items.map((item) => (
            <li key={item.name} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-small font-medium">{item.name}</p>
                <p className="text-caption text-fg-muted">{item.text}</p>
              </div>
              <Badge variant={online ? "success" : "secondary"}>{online ? content.saved : content.waiting}</Badge>
            </li>
          ))}
        </ul>
      </section>
    </Card>
  );
}
