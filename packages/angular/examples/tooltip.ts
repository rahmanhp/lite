import { Component } from "@angular/core";
import { linkStrokeIcon } from "@liteds/icons-angular";
import { IconButton } from "@/components/ui/icon-button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [Icon, IconButton, Portal, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger],
  template: `
    <ng-container liteTooltipProvider>
      <ng-container liteTooltip>
        <button liteTooltipTrigger liteIconButton aria-label="Copy link">
          <svg [liteIcon]="linkStrokeIcon"></svg>
        </button>
        <div *litePortal liteTooltipContent>Copy link</div>
      </ng-container>
    </ng-container>
  `,
})
export class Example {
  protected readonly linkStrokeIcon = linkStrokeIcon;
}
