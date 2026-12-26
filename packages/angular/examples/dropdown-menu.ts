import { Component } from "@angular/core";
import { dotsThreeHorizontalStrokeIcon } from "@liteds/icons-angular";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Icon, IconButton, Portal],
  template: `
    <ng-container liteDropdownMenu>
      <button liteDropdownMenuTrigger liteIconButton aria-label="More actions">
        <svg [liteIcon]="dotsThreeHorizontalStrokeIcon"></svg>
      </button>
      <div *litePortal liteDropdownMenuContent>
        <div liteDropdownMenuItem (select)="edit()">Edit</div>
        <div liteDropdownMenuItem tone="danger" (select)="remove()">Delete</div>
      </div>
    </ng-container>
  `,
})
export class Example {
  protected readonly dotsThreeHorizontalStrokeIcon = dotsThreeHorizontalStrokeIcon;
}
