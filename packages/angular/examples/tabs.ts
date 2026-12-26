import { Component } from "@angular/core";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

@Component({
  selector: "app-example",
  imports: [Tabs, TabsContent, TabsList, TabsTrigger],
  template: `
    <div liteTabs value="overview">
      <div liteTabsList aria-label="Project">
        <button liteTabsTrigger value="overview">Overview</button>
        <button liteTabsTrigger value="activity">Activity</button>
      </div>
      <div liteTabsContent value="overview">…</div>
      <div liteTabsContent value="activity">…</div>
    </div>
  `,
})
export class Example {}
