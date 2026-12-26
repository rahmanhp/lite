import { Component, input } from "@angular/core";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { s, TAB_KEYS } from "./shared";

@Component({
  selector: "app-preview-tabs",
  imports: [Tabs, TabsContent, TabsList, TabsTrigger],
  host: { class: "contents" },
  template: `
    <div liteTabs value="overview" class="w-full max-w-120">
      <div liteTabsList [variant]="variant()" [aria-label]="s.tabs.label + ' (' + s.tabs.types[variant()] + ')'">
        @for (key of TAB_KEYS; track key) {
          <button liteTabsTrigger [value]="key">{{ s.tabs.items[key] }}</button>
        }
      </div>
      @for (key of TAB_KEYS; track key) {
        <div liteTabsContent [value]="key" class="text-small text-fg-muted">{{ s.tabs.panels[key] }}</div>
      }
    </div>
  `,
})
export class PreviewTabs {
  readonly variant = input.required<"line" | "pill">();
  protected readonly s = s;
  protected readonly TAB_KEYS = TAB_KEYS;
}
