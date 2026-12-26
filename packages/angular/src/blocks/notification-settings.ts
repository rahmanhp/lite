import { Component, input, signal } from "@angular/core";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  title: "Notifications",
  lead: "Choose what reaches you, and where.",
  event: "Event",
  channels: ["Email", "Push"],
  choice: (event: string, channel: string) => `${event} by ${channel.toLowerCase()}`,
  events: [
    { name: "Mentions", text: "When someone writes your name.", on: [true, true] },
    { name: "Assigned tasks", text: "When a task becomes yours.", on: [true, true] },
    { name: "Comments", text: "On projects you follow.", on: [false, true] },
    { name: "Weekly summary", text: "Every Monday morning.", on: [true, false] },
  ],
  quiet: "Quiet hours",
  quietText: "Hold push notifications while you rest.",
  from: "From",
  to: "To",
  hours: ["06:00", "07:00", "08:00", "20:00", "21:00", "22:00"],
} as const;

@Component({
  selector: "app-notification-settings-hour",
  imports: [Label, Portal, Select, SelectContent, SelectItem, SelectTrigger, SelectValue],
  host: { class: "contents" },
  template: `
    <div class="flex items-center gap-2">
      <label liteLabel [attr.for]="id()" class="font-regular text-fg-muted">{{ label() }}</label>
      <ng-container liteSelect [value]="value()">
        <button liteSelectTrigger [attr.id]="id()" class="w-28">
          <span liteSelectValue></span>
        </button>
        <div *litePortal liteSelectContent>
          @for (hour of content.hours; track hour) {
            <div liteSelectItem [value]="hour">{{ hour }}</div>
          }
        </div>
      </ng-container>
    </div>
  `,
})
export class NotificationSettingsHour {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  protected readonly content = content;
}

/** Events in rows and channels in columns, with quiet hours for push. */
@Component({
  selector: "app-notification-settings",
  imports: [Card, Checkbox, Label, NotificationSettingsHour, Switch],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-160 gap-5 p-4 sm:p-6">
      <div class="flex flex-col gap-1">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <table class="w-full text-left text-small">
        <thead>
          <tr class="border-b border-line text-caption text-fg-muted">
            <th scope="col" class="py-2 font-medium">{{ content.event }}</th>
            @for (channel of content.channels; track channel) {
              <th scope="col" class="w-16 py-2 text-center font-medium">{{ channel }}</th>
            }
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          @for (event of content.events; track event.name) {
            <tr>
              <th scope="row" class="py-3 pr-3 font-regular">
                <span class="block font-medium">{{ event.name }}</span>
                <span class="block text-caption font-regular text-fg-muted">{{ event.text }}</span>
              </th>
              @for (channel of content.channels; track channel; let i = $index) {
                <td class="py-3 text-center align-middle">
                  <button
                    liteCheckbox
                    [checked]="event.on[i]"
                    [aria-label]="content.choice(event.name, channel)"
                    class="align-middle"
                  ></button>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
      <div class="flex flex-col gap-4 rounded-lg border border-line p-4">
        <div class="flex items-center justify-between gap-4">
          <div>
            <label liteLabel for="notification-quiet">{{ content.quiet }}</label>
            <p id="notification-quiet-text" class="text-caption text-fg-muted">{{ content.quietText }}</p>
          </div>
          <button liteSwitch [(checked)]="quiet" id="notification-quiet" aria-describedby="notification-quiet-text"></button>
        </div>
        @if (quiet()) {
          <div class="flex flex-wrap gap-4">
            <app-notification-settings-hour id="notification-from" [label]="content.from" value="22:00"></app-notification-settings-hour>
            <app-notification-settings-hour id="notification-to" [label]="content.to" value="07:00"></app-notification-settings-hour>
          </div>
        }
      </div>
    </div>
  `,
})
export class NotificationSettings {
  protected readonly quiet = signal(true);
  protected readonly content = content;
}
