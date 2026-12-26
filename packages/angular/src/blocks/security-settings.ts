import { Component, signal } from "@angular/core";
import { deviceMobileStrokeIcon, fingerprintStrokeIcon, laptopStrokeIcon } from "@liteds/icons-angular";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Icon } from "@/lib/icon";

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
@Component({
  selector: "app-security-settings",
  imports: [Badge, Button, Card, Icon, Label, Switch],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-160 gap-6 p-4 sm:p-6">
      <div class="flex flex-col gap-1">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <div class="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
        <div>
          <label liteLabel for="security-two-step">{{ content.twoStep }}</label>
          <p id="security-two-step-text" class="text-caption text-fg-muted">{{ content.twoStepText }}</p>
        </div>
        <button liteSwitch id="security-two-step" [checked]="true" aria-describedby="security-two-step-text"></button>
      </div>
      <section aria-labelledby="security-passkeys" class="flex flex-col gap-3">
        <div class="flex items-center justify-between gap-3">
          <h3 id="security-passkeys" class="text-small font-semibold">{{ content.passkeys }}</h3>
          <button liteButton size="sm" variant="secondary">{{ content.passkey.add }}</button>
        </div>
        <div class="flex items-center gap-3">
          <span [class]="tile">
            <svg [liteIcon]="fingerprintStrokeIcon" class="size-4.5"></svg>
          </span>
          <div class="min-w-0">
            <p class="text-small font-medium">{{ content.passkey.name }}</p>
            <p class="text-caption text-fg-muted">{{ content.passkey.text }}</p>
          </div>
        </div>
      </section>
      <section aria-labelledby="security-sessions" class="flex flex-col gap-1">
        <h3 id="security-sessions" class="text-small font-semibold">{{ content.sessions }}</h3>
        <ul class="divide-y divide-line">
          @for (device of devices(); track device.name) {
            <li class="flex items-center gap-3 py-3">
              <span [class]="tile">
                <svg [liteIcon]="device.phone ? deviceMobileStrokeIcon : laptopStrokeIcon" class="size-4.5"></svg>
              </span>
              <div class="min-w-0 flex-1">
                <p class="text-small font-medium">{{ device.name }}</p>
                <p class="text-caption text-fg-muted">{{ device.text }}</p>
              </div>
              @if (device.current) {
                <span liteBadge variant="success">{{ content.current }}</span>
              } @else {
                <button
                  liteButton
                  size="sm"
                  variant="ghost"
                  [aria-label]="content.signOutOf(device.name)"
                  (click)="devices.set(devices().filter((other) => other !== device)); message.set(content.signedOut(device.name))"
                >
                  {{ content.signOut }}
                </button>
              }
            </li>
          }
        </ul>
        @if (devices().length > 1) {
          <button liteButton size="sm" variant="secondary" class="self-start" (click)="onButtonClick()">{{ content.signOutAll }}</button>
        }
        <p role="status" class="pt-2 text-caption text-fg-muted empty:hidden">{{ message() || null }}</p>
      </section>
    </div>
  `,
})
export class SecuritySettings {
  protected readonly devices = signal<readonly (typeof content.devices)[number][]>(content.devices);
  protected readonly message = signal("");
  protected onButtonClick() {
    this.devices.set(this.devices().filter((device) => device.current));
    this.message.set(content.signedOutAll);
  }
  protected readonly content = content;
  protected readonly tile = tile;
  protected readonly fingerprintStrokeIcon = fingerprintStrokeIcon;
  protected readonly deviceMobileStrokeIcon = deviceMobileStrokeIcon;
  protected readonly laptopStrokeIcon = laptopStrokeIcon;
}
