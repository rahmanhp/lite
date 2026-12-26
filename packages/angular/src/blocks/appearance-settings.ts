import { Component, input, signal } from "@angular/core";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  title: "Appearance",
  lead: "How the app looks on this device.",
  theme: "Theme",
  themes: { system: "System", light: "Light", dark: "Dark" },
  size: "Text size",
  sizes: { small: "Small", default: "Default", large: "Large" },
  density: "Compact lists",
  densityText: "Fit more rows on the screen.",
  preview: "Preview",
  rows: [
    { title: "Website redesign", text: "Due 12 January" },
    { title: "Mobile app", text: "Due 3 February" },
  ],
} as const;

const SIZE = { small: "text-caption", default: "text-small", large: "text-body" } as const;

type Size = keyof typeof SIZE;

/** A small window in Light, Dark, or half of each. `inverse` is dark in Light and light in Dark, so the pictures stay the same in both. */
@Component({
  selector: "app-appearance-settings-picture",
  host: { class: "contents" },
  template: `
    <span aria-hidden="true" class="flex h-16 overflow-hidden rounded-md border border-line">
      @for (mode of theme() === "system" ? ["light", "dark"] : [theme()]; track mode) {
        <span
          [class]="
            cn(
              'flex min-w-0 flex-1 flex-col gap-1.5 p-2',
              mode === 'light' ? 'bg-bg text-fg dark:bg-inverse dark:text-bg' : 'bg-inverse text-bg dark:bg-bg dark:text-fg'
            )
          "
        >
          <span class="h-1.5 w-2/3 rounded-full bg-current"></span>
          <span class="h-1.5 w-full rounded-full bg-current opacity-25"></span>
          <span class="mt-auto h-3 w-6 rounded-sm bg-primary"></span>
        </span>
      }
    </span>
  `,
})
export class AppearanceSettingsPicture {
  readonly theme = input.required<string>();
  protected readonly cn = cn;
}

/** Theme, text size and density, with a preview that follows each choice before it is used. */
@Component({
  selector: "app-appearance-settings",
  imports: [AppearanceSettingsPicture, Card, Label, RadioGroup, RadioGroupItem, Switch, ToggleGroup, ToggleGroupItem],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-160 gap-6 p-4 @container sm:p-6">
      <div class="flex flex-col gap-1">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <div class="flex flex-col gap-2">
        <p id="appearance-theme" class="text-small font-medium">{{ content.theme }}</p>
        <div liteRadioGroup value="system" aria-labelledby="appearance-theme" class="grid-cols-1 @min-[24rem]:grid-cols-3">
          @for (item of Object.entries(content.themes); track item[0]) {
            @let value = item[0]; @let label = item[1];
            <label
              liteLabel
              [attr.for]="'appearance-' + value"
              class="flex cursor-pointer flex-col items-stretch gap-3 rounded-lg border border-line p-2 font-regular transition-colors hover:bg-muted has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:ring-1 has-[[data-state=checked]]:ring-primary"
            >
              <app-appearance-settings-picture [theme]="value"></app-appearance-settings-picture>
              <span class="flex items-center gap-2 px-1 pb-1">
                <button liteRadioGroupItem [attr.id]="'appearance-' + value" [value]="value"></button>&ngsp;{{ label }}</span
              >
            </label>
          }
        </div>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p id="appearance-size" class="text-small font-medium">{{ content.size }}</p>
        <div
          liteToggleGroup
          type="single"
          size="sm"
          [value]="size()"
          (valueChange)="$event ? size.set($any($event)) : null"
          aria-labelledby="appearance-size"
        >
          @for (item of Object.entries(content.sizes); track item[0]) {
            @let value = item[0]; @let label = item[1];
            <button liteToggleGroupItem [value]="value">{{ label }}</button>
          }
        </div>
      </div>
      <div class="flex items-center justify-between gap-4">
        <div>
          <label liteLabel for="appearance-compact">{{ content.density }}</label>
          <p id="appearance-compact-text" class="text-caption text-fg-muted">{{ content.densityText }}</p>
        </div>
        <button liteSwitch [(checked)]="compact" id="appearance-compact" aria-describedby="appearance-compact-text"></button>
      </div>
      <section [attr.aria-label]="content.preview" class="overflow-hidden rounded-lg border border-line">
        <p class="border-b border-line bg-surface px-4 py-2 text-caption text-fg-muted">{{ content.preview }}</p>
        <ul [class]="cn('divide-y divide-line', SIZE[size()])">
          @for (row of content.rows; track row.title) {
            <li [class]="cn('flex justify-between gap-3 px-4 transition-[padding]', compact() ? 'py-1.5' : 'py-3')">
              <span class="font-medium">{{ row.title }}</span>
              <span class="text-fg-muted">{{ row.text }}</span>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
})
export class AppearanceSettings {
  protected readonly size = signal<Size>("default");
  protected readonly compact = signal(false);
  protected readonly content = content;
  protected readonly Object = Object;
  protected readonly cn = cn;
  protected readonly SIZE = SIZE;
}
