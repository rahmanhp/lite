import { Component } from "@angular/core";
import {
  MorphingDialog,
  MorphingDialogBody,
  MorphingDialogContent,
  MorphingDialogPart,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "@/components/ui/morphing-dialog";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [
    MorphingDialog,
    MorphingDialogBody,
    MorphingDialogContent,
    MorphingDialogPart,
    MorphingDialogTitle,
    MorphingDialogTrigger,
    Portal,
  ],
  template: `
    <ng-container liteMorphingDialog>
      <button liteMorphingDialogTrigger>
        <span liteMorphingDialogPart name="picture">
          <img [src]="src" alt="" />
        </span>
        <span liteMorphingDialogPart name="title">Hills at dawn</span>
      </button>
      <div *litePortal liteMorphingDialogContent>
        <div liteMorphingDialogPart name="picture">
          <img [src]="src" alt="" />
        </div>
        <div liteMorphingDialogTitle>Hills at dawn</div>
        <div liteMorphingDialogBody>…</div>
      </div>
    </ng-container>
  `,
})
export class Example {}
