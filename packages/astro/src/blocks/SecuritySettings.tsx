/** @jsxImportSource preact */
import { deviceMobileStrokeIcon, fingerprintStrokeIcon, laptopStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Badge } from "@/components/ui/badge/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Label } from "@/components/ui/label/preact";
import { Switch } from "@/components/ui/switch/preact";
import { createIcon } from "@/lib/icon";

const FingerprintStrokeIcon = createIcon(fingerprintStrokeIcon);
const DeviceMobileStrokeIcon = createIcon(deviceMobileStrokeIcon);
const LaptopStrokeIcon = createIcon(laptopStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Security",
  lead: "How you sign in, and where you are signed in now.",
  twoStep: "Two-step sign-in",
  twoStepText: "Ask for a code from your authenticator app.",
  passkey: { name: "MacBook passkey", text: "Added 12 November, last used today", add: "Add passkey" },
  passkeys: "Passkeys",
  sessions: "Active sessions",
  current: "This device",
  signOut: "Sign out",
  signOutOf: (name: string) => `Sign out of ${name}`,
  signOutAll: "Sign out of all other devices",
  signedOut: (name: string) => `${name} is signed out.`,
  signedOutAll: "All other devices are signed out.",
  devices: [
    { name: "Chrome on macOS", text: "Jakarta, now", phone: false, current: true },
    { name: "Lite on iPhone", text: "Jakarta, 2 hours ago", phone: true, current: false },
    { name: "Safari on iPad", text: "Bandung, 3 days ago", phone: true, current: false },
  ],
} as const;
const tile = "flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted";
/** Two-step sign-in, passkeys and the devices in use, each with a way to sign it out. */
export function SecuritySettings() {
  const [devices, setDevices] = useState<readonly (typeof content.devices)[number][]>(content.devices);
  const [message, setMessage] = useState("");
  return (
    <Card className="w-full max-w-160 gap-6 p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h5 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <div className="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
        <div>
          <Label htmlFor="security-two-step">{content.twoStep}</Label>
          <p id="security-two-step-text" className="text-caption text-fg-muted">
            {content.twoStepText}
          </p>
        </div>
        <Switch id="security-two-step" defaultChecked aria-describedby="security-two-step-text" />
      </div>
      <section aria-labelledby="security-passkeys" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h3 id="security-passkeys" className="text-small font-semibold">
            {content.passkeys}
          </h3>
          <Button size="sm" variant="secondary">
            {content.passkey.add}
          </Button>
        </div>
        <div className="flex items-center gap-3">
          <span className={tile}>
            <FingerprintStrokeIcon aria-hidden="true" className="size-4.5" />
          </span>
          <div className="min-w-0">
            <p className="text-small font-medium">{content.passkey.name}</p>
            <p className="text-caption text-fg-muted">{content.passkey.text}</p>
          </div>
        </div>
      </section>
      <section aria-labelledby="security-sessions" className="flex flex-col gap-1">
        <h3 id="security-sessions" className="text-small font-semibold">
          {content.sessions}
        </h3>
        <ul className="divide-y divide-line">
          {devices.map((device) => {
            const Icon = device.phone ? DeviceMobileStrokeIcon : LaptopStrokeIcon;
            return (
              <li key={device.name} className="flex items-center gap-3 py-3">
                <span className={tile}>
                  <Icon aria-hidden="true" className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-small font-medium">{device.name}</p>
                  <p className="text-caption text-fg-muted">{device.text}</p>
                </div>
                {device.current ? (
                  <Badge variant="success">{content.current}</Badge>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={content.signOutOf(device.name)}
                    onClick={() => {
                      setDevices(devices.filter((other) => other !== device));
                      setMessage(content.signedOut(device.name));
                    }}
                  >
                    {content.signOut}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
        {devices.length > 1 && (
          <Button
            size="sm"
            variant="secondary"
            className="self-start"
            onClick={() => {
              setDevices(devices.filter((device) => device.current));
              setMessage(content.signedOutAll);
            }}
          >
            {content.signOutAll}
          </Button>
        )}
        <p role="status" className="pt-2 text-caption text-fg-muted empty:hidden">
          {message || null}
        </p>
      </section>
    </Card>
  );
}
