import { Component } from "@angular/core";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UsageMeter } from "@/components/ui/usage-meter";

/** Example content: replace it with your own. */
const content = {
  title: "Your storage is full",
  text: "Everything you saved is safe and you can still open it. New uploads wait until there is room.",
  meter: "Storage",
  note: "Files in the trash count too.",
  parts: [
    { label: "Videos", value: 8.6 },
    { label: "Images", value: 4.1 },
    { label: "Documents", value: 1.5 },
    { label: "Trash", value: 0.8 },
  ],
  limit: 15,
  choices: [
    {
      title: "Make room",
      text: "Empty the trash and remove large files. This frees 3.2 GB right away.",
      action: "Review large files",
      primary: false,
    },
    { title: "Get more space", text: "100 GB for $2 a month. You can go back at any time.", action: "Upgrade", primary: true },
  ],
};

@Component({
  selector: "app-limit-reached",
  imports: [Alert, AlertDescription, AlertTitle, Button, Card, UsageMeter],
  host: { class: "contents" },
  template: `
    <div class="mx-auto flex w-full max-w-160 flex-col gap-4 @container">
      <div liteAlert tone="warning">
        <p liteAlertTitle>{{ content.title }}</p>
        <div liteAlertDescription>{{ content.text }}</div>
      </div>
      <div liteCard>
        <div
          liteUsageMeter
          [label]="content.meter"
          [used]="content.limit"
          [limit]="content.limit"
          [format]="(value) => value + ' GB'"
          [parts]="content.parts"
          [note]="content.note"
        ></div>
      </div>
      <div class="grid gap-4 @min-[34rem]:grid-cols-2">
        @for (choice of content.choices; track choice.title) {
          <div liteCard class="gap-1">
            <h2 class="text-body font-semibold">{{ choice.title }}</h2>
            <p class="flex-1 text-small text-fg-muted">{{ choice.text }}</p>
            <button liteButton [variant]="choice.primary ? 'primary' : 'secondary'" class="mt-3 self-start">{{ choice.action }}</button>
          </div>
        }
      </div>
    </div>
  `,
})
export class LimitReached {
  protected readonly content = content;
}
