import { Component } from "@angular/core";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [Portal, Select, SelectContent, SelectItem, SelectTrigger, SelectValue],
  template: `
    <ng-container liteSelect value="system">
      <button liteSelectTrigger aria-label="Theme">
        <span liteSelectValue placeholder="Choose a theme"></span>
      </button>
      <div *litePortal liteSelectContent>
        <div liteSelectItem value="light">Light</div>
        <div liteSelectItem value="dark">Dark</div>
      </div>
    </ng-container>
  `,
})
export class Example {}
