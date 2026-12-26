import { Component } from "@angular/core";
import { ScrollArea } from "@/components/ui/scroll-area";

@Component({
  selector: "app-example",
  imports: [ScrollArea],
  template: ` <div liteScrollArea class="h-50 w-60" aria-label="Releases">…</div> `,
})
export class Example {}
