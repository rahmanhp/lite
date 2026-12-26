/** @jsxImportSource preact */
import { calendarStrokeIcon, chatCircleStrokeIcon, cloudStrokeIcon, gitBranchStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { createIcon } from "@/lib/icon";

const CalendarStrokeIcon = createIcon(calendarStrokeIcon);
const ChatCircleStrokeIcon = createIcon(chatCircleStrokeIcon);
const CloudStrokeIcon = createIcon(cloudStrokeIcon);
const GitBranchStrokeIcon = createIcon(gitBranchStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Connected apps",
  lead: "Bring your other tools in. You can disconnect them at any time.",
  connected: "Connected",
  connect: "Connect",
  disconnect: "Disconnect",
  label: (action: string, app: string) => `${action} ${app}`,
  on: (app: string) => `${app} is connected.`,
  off: (app: string) => `${app} is disconnected.`,
  apps: [
    { name: "Calendar", text: "Shows due dates next to your events.", on: true },
    { name: "Team chat", text: "Posts updates to a channel you choose.", on: true },
    { name: "Cloud storage", text: "Attaches files without uploading them again.", on: false },
    { name: "Code host", text: "Links branches and changes to tasks.", on: false },
  ],
} as const;
const ICONS = [CalendarStrokeIcon, ChatCircleStrokeIcon, CloudStrokeIcon, GitBranchStrokeIcon];
/** The apps you can link, what each one does, and whether it is on. Use logos from Lite Logos for real apps. */
export function ConnectedApps() {
  const [on, setOn] = useState<boolean[]>(content.apps.map((app) => app.on));
  const [message, setMessage] = useState("");
  return (
    <Card className="w-full max-w-160 gap-4 p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h5 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <ul className="divide-y divide-line">
        {content.apps.map((app, i) => {
          const Icon = ICONS[i];
          const action = on[i] ? content.disconnect : content.connect;
          return (
            <li key={app.name} className="flex items-center gap-3 py-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-line text-fg-muted">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-small font-medium">
                  {app.name}
                  {on[i] && <Badge variant="success">{content.connected}</Badge>}
                </p>
                <p className="text-caption text-fg-muted">{app.text}</p>
              </div>
              <Button
                size="sm"
                variant={on[i] ? "ghost" : "secondary"}
                aria-label={content.label(action, app.name)}
                onClick={() => {
                  setOn(on.map((value, at) => (at === i ? !value : value)));
                  setMessage(on[i] ? content.off(app.name) : content.on(app.name));
                }}
              >
                {action}
              </Button>
            </li>
          );
        })}
      </ul>
      <p role="status" className="sr-only">
        {message}
      </p>
    </Card>
  );
}
