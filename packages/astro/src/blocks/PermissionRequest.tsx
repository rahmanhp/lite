/** @jsxImportSource preact */
import { bellStrokeIcon, cameraStrokeIcon, checkCircleStrokeIcon, locationStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { createIcon } from "@/lib/icon";

const BellStrokeIcon = createIcon(bellStrokeIcon);
const CameraStrokeIcon = createIcon(cameraStrokeIcon);
const LocationStrokeIcon = createIcon(locationStrokeIcon);
const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Before you start",
  lead: "Allow only what you need. You can change this later in Settings.",
  allow: "Allow",
  allowed: "Allowed",
  label: (name: string) => `Allow ${name.toLowerCase()}`,
  permissions: [
    { name: "Notifications", text: "Hear about replies and due dates. No marketing." },
    { name: "Camera", text: "Scan a document straight into a project." },
    { name: "Location", text: "Find meeting rooms near you, only while the app is open." },
  ],
  later: "Not now",
  next: "Continue",
} as const;
const ICONS = [BellStrokeIcon, CameraStrokeIcon, LocationStrokeIcon];
/** Why each permission helps, before the system asks. Every one is optional, and people can go on without them. */
export function PermissionRequest() {
  const [allowed, setAllowed] = useState<string[]>([]);
  return (
    <Card className="w-full max-w-120 gap-5 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <ul className="flex flex-col gap-4">
        {content.permissions.map((permission, i) => {
          const Icon = ICONS[i];
          const on = allowed.includes(permission.name);
          return (
            <li key={permission.name} className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-link">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-small font-medium">{permission.name}</p>
                <p className="text-caption text-fg-muted">{permission.text}</p>
              </div>
              {/* Call the browser here, such as `Notification.requestPermission()`, and keep its answer. */}
              <Button
                size="sm"
                variant={on ? "ghost" : "secondary"}
                aria-label={content.label(permission.name)}
                aria-pressed={on}
                className={on ? "text-success" : undefined}
                onClick={() => setAllowed(on ? allowed.filter((name) => name !== permission.name) : [...allowed, permission.name])}
              >
                {on && <CheckCircleStrokeIcon aria-hidden="true" />}
                {on ? content.allowed : content.allow}
              </Button>
            </li>
          );
        })}
      </ul>
      <Button className="w-full" variant={allowed.length > 0 ? "primary" : "ghost"}>
        {allowed.length > 0 ? content.next : content.later}
      </Button>
    </Card>
  );
}
