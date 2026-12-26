import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [Button, Portal, Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger],
  template: `
    <ng-container liteSheet>
      <button liteSheetTrigger liteButton variant="secondary">Filters</button>
      <div *litePortal liteSheetContent side="right" closeLabel="Close">
        <div liteSheetHeader>
          <h2 liteSheetTitle>Filters</h2>
        </div>
        <div liteSheetFooter>
          <button liteSheetClose liteButton>Apply</button>
        </div>
      </div>
    </ng-container>
  `,
})
export class Example {}
