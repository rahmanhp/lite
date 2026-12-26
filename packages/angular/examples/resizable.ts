import { Component } from "@angular/core";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";

@Component({
  selector: "app-example",
  imports: [ResizableHandle, ResizablePanel, ResizablePanelGroup],
  template: `
    <div liteResizablePanelGroup orientation="horizontal">
      <div liteResizablePanel defaultSize="40" minSize="20">…</div>
      <div liteResizableHandle aria-label="Resize files panel"></div>
      <div liteResizablePanel defaultSize="60" minSize="20">…</div>
    </div>
  `,
})
export class Example {}
