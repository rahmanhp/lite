import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [Button, Popover, PopoverContent, PopoverTrigger, Portal],
  template: `
    <ng-container litePopover>
      <button litePopoverTrigger liteButton variant="secondary">Dimensions</button>
      <div *litePortal litePopoverContent>…</div>
    </ng-container>
  `,
})
export class Example {}
