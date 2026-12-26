import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/cn";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  nav: "Settings",
  sections: ["Profile", "Notifications", "Appearance", "Security", "Billing"],
  title: "Notifications",
  lead: "Choose what Lite tells you about.",
  toggles: [
    { label: "Product updates", text: "New components, kits and releases.", on: true },
    { label: "Comments", text: "When someone replies to you.", on: true },
    { label: "Weekly digest", text: "A summary every Monday.", on: false },
  ],
  language: "Email language",
  languageText: "Used for every message we send.",
  languages: { en: "English", id: "Bahasa Indonesia" },
  cancel: "Cancel",
  save: "Save changes",
} as const;

@Component({
  selector: "app-account-settings",
  imports: [Button, Card, Label, Portal, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch],
  host: { class: "contents" },
  template: `
    <div class="w-full @container">
      <div liteCard class="gap-0 overflow-hidden p-0 @sm:grid @sm:grid-cols-[12rem_1fr]">
        <nav [attr.aria-label]="content.nav" class="min-w-0 border-b border-line bg-surface p-3 @sm:border-r @sm:border-b-0">
          <ul class="flex gap-1 overflow-x-auto @sm:flex-col">
            @for (section of content.sections; track section) {
              <li>
                <a
                  href="#"
                  [attr.aria-current]="section === content.title ? 'page' : undefined"
                  [class]="
                    cn(
                      'block rounded-md px-3 py-2 text-small whitespace-nowrap text-fg-muted transition-colors hover:bg-muted hover:text-fg',
                      'aria-[current=page]:bg-bg aria-[current=page]:font-medium aria-[current=page]:text-fg'
                    )
                  "
                  >{{ section }}</a
                >
              </li>
            }
          </ul>
        </nav>
        <form class="flex min-w-0 flex-col p-4 @sm:p-6" (submit)="$event.preventDefault()">
          <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
          <p class="text-small text-fg-muted">{{ content.lead }}</p>
          <div class="mt-4 flex flex-col divide-y divide-line">
            @for (toggle of content.toggles; track toggle.label; let i = $index) {
              <div class="flex items-center justify-between gap-4 py-3">
                <div>
                  <label liteLabel [attr.for]="'settings-toggle-' + i">{{ toggle.label }}</label>
                  <p [attr.id]="'settings-toggle-' + i + '-text'" class="text-caption text-fg-muted">{{ toggle.text }}</p>
                </div>
                <button
                  liteSwitch
                  [attr.id]="'settings-toggle-' + i"
                  [checked]="toggle.on"
                  [aria-describedby]="'settings-toggle-' + i + '-text'"
                ></button>
              </div>
            }
            <div class="flex flex-wrap items-center justify-between gap-4 py-3">
              <div>
                <label liteLabel for="settings-language">{{ content.language }}</label>
                <p class="text-caption text-fg-muted">{{ content.languageText }}</p>
              </div>
              <ng-container liteSelect value="en">
                <button liteSelectTrigger id="settings-language" class="w-48">
                  <span liteSelectValue></span>
                </button>
                <div *litePortal liteSelectContent>
                  @for (item of Object.entries(content.languages); track item[0]) {
                    @let value = item[0]; @let label = item[1];
                    <div liteSelectItem [value]="value">{{ label }}</div>
                  }
                </div>
              </ng-container>
            </div>
          </div>
          <div class="mt-4 flex flex-wrap justify-end gap-3">
            <button liteButton variant="ghost">{{ content.cancel }}</button>
            <button liteButton type="submit">{{ content.save }}</button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class AccountSettings {
  protected readonly content = content;
  protected readonly cn = cn;
  protected readonly Object = Object;
}
