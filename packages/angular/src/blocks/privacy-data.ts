import { Component, signal } from "@angular/core";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  title: "Privacy and data",
  lead: "What we keep about you, and how to take it with you.",
  toggles: [
    { label: "Usage statistics", text: "Helps us find what is slow or broken.", on: true },
    { label: "Personal tips", text: "Suggestions based on how you use the app.", on: false },
  ],
  exportTitle: "Download your data",
  exportText: "We email you a link when the file is ready, usually within an hour.",
  include: "Include",
  parts: ["Profile", "Projects", "Comments"],
  request: "Request download",
  requested: "We are preparing your file. The link goes to ana@example.com.",
  deleteTitle: "Delete account",
  deleteText: "Your account closes now and your data is erased after 30 days.",
  confirm: "Delete your account?",
  confirmText: "You have 30 days to sign in and undo it. After that, your data is gone for good.",
  cancel: "Cancel",
} as const;

/** Switches for optional data, a download of your own data, and closing the account. */
@Component({
  selector: "app-privacy-data",
  imports: [
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogTitle,
    AlertDialogTrigger,
    Button,
    Card,
    Checkbox,
    Label,
    Portal,
    Switch,
  ],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-160 gap-0 divide-y divide-line p-4 sm:p-6">
      <div class="flex flex-col gap-1 pb-5">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      @for (toggle of content.toggles; track toggle.label; let i = $index) {
        <div class="flex items-center justify-between gap-4 py-4">
          <div>
            <label liteLabel [attr.for]="'privacy-toggle-' + i">{{ toggle.label }}</label>
            <p [attr.id]="'privacy-toggle-' + i + '-text'" class="text-caption text-fg-muted">{{ toggle.text }}</p>
          </div>
          <button
            liteSwitch
            [attr.id]="'privacy-toggle-' + i"
            [checked]="toggle.on"
            [aria-describedby]="'privacy-toggle-' + i + '-text'"
          ></button>
        </div>
      }
      <section aria-labelledby="privacy-export" class="flex flex-col gap-3 py-5">
        <div>
          <h3 id="privacy-export" class="text-small font-semibold">{{ content.exportTitle }}</h3>
          <p class="text-caption text-fg-muted">{{ content.exportText }}</p>
        </div>
        <div role="group" [attr.aria-label]="content.include" class="flex flex-wrap gap-x-5 gap-y-2">
          @for (part of content.parts; track part) {
            <div class="flex items-center gap-2">
              <button
                liteCheckbox
                [attr.id]="'privacy-' + part"
                [checked]="parts().includes(part)"
                (checkedChange)="parts.set($event ? [...parts(), part] : parts().filter((other) => other !== part)); requested.set(false)"
              ></button>
              <label liteLabel [attr.for]="'privacy-' + part" class="font-regular">{{ part }}</label>
            </div>
          }
        </div>
        <button
          liteButton
          size="sm"
          variant="secondary"
          class="self-start"
          [attr.disabled]="parts().length === 0 ? '' : null"
          (click)="requested.set(true)"
        >
          {{ content.request }}
        </button>
        <p role="status" class="text-caption text-success empty:hidden">{{ requested() ? content.requested : null }}</p>
      </section>
      <section aria-labelledby="privacy-delete" class="flex flex-wrap items-center justify-between gap-4 pt-5">
        <div>
          <h3 id="privacy-delete" class="text-small font-semibold">{{ content.deleteTitle }}</h3>
          <p class="text-caption text-fg-muted">{{ content.deleteText }}</p>
        </div>
        <ng-container liteAlertDialog>
          <button liteAlertDialogTrigger liteButton variant="danger" size="sm">{{ content.deleteTitle }}</button>
          <div *litePortal liteAlertDialogContent>
            <h2 liteAlertDialogTitle>{{ content.confirm }}</h2>
            <p liteAlertDialogDescription>{{ content.confirmText }}</p>
            <div liteAlertDialogFooter>
              <button liteAlertDialogCancel>{{ content.cancel }}</button>
              <button liteAlertDialogAction tone="destructive">{{ content.deleteTitle }}</button>
            </div>
          </div>
        </ng-container>
      </section>
    </div>
  `,
})
export class PrivacyData {
  protected readonly parts = signal<string[]>([...content.parts]);
  protected readonly requested = signal(false);
  protected readonly content = content;
}
