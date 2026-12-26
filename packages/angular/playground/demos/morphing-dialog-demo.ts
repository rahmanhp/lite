import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import {
  MorphingDialog,
  MorphingDialogBody,
  MorphingDialogContent,
  MorphingDialogPart,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "@/components/ui/morphing-dialog";
import { agentDemo } from "@/content/agent-demo";
import { navigationDemo } from "@/content/navigation-demo";
import { Portal } from "@/lib/overlay";

const c = navigationDemo.morph;

const picture = agentDemo.images.items[0];

@Component({
  selector: "app-morphing-dialog-demo",
  imports: [
    Button,
    MorphingDialog,
    MorphingDialogBody,
    MorphingDialogContent,
    MorphingDialogPart,
    MorphingDialogTitle,
    MorphingDialogTrigger,
    Portal,
  ],
  host: { class: "contents" },
  template: `
    <ng-container liteMorphingDialog>
      <button liteMorphingDialogTrigger class="w-64">
        <div liteMorphingDialogPart name="picture">
          <img [attr.src]="picture.src" alt="" class="aspect-[3/2] w-full object-cover" />
        </div>
        <div class="flex flex-col p-4">
          <div liteMorphingDialogPart name="title" class="w-fit text-body font-medium">{{ c.name }}</div>
          <span class="text-caption text-fg-muted">{{ c.place }}</span>
        </div>
      </button>
      <div *litePortal liteMorphingDialogContent>
        <div liteMorphingDialogPart name="picture" class="shrink-0">
          <img [attr.src]="picture.src" alt="" class="aspect-[3/2] w-full object-cover" />
        </div>
        <div class="flex flex-col gap-4 p-6">
          <div liteMorphingDialogTitle>{{ c.name }}</div>
          <div liteMorphingDialogBody class="flex flex-col items-start gap-4">
            <span>{{ c.text }}</span>
            <button liteButton size="sm" variant="secondary">{{ c.action }}</button>
          </div>
        </div>
      </div>
    </ng-container>
  `,
})
export class MorphingDialogDemo {
  protected readonly picture = picture;
  protected readonly c = c;
}
