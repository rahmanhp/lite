import { Component } from "@angular/core";
import { trashStrokeIcon } from "@liteds/icons-angular";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";

/** Example content: replace it with your own. */
const content = {
  open: "Delete project",
  title: "Delete “Website redesign”?",
  text: "This removes the project and its 24 files for everyone. You cannot undo this.",
  cancel: "Cancel",
  action: "Delete project",
} as const;

@Component({
  selector: "app-confirm-delete",
  imports: [
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogTitle,
    AlertDialogTrigger,
    Button,
    Icon,
    Portal,
  ],
  host: { class: "contents" },
  template: `
    <ng-container liteAlertDialog>
      <button liteAlertDialogTrigger liteButton variant="danger"><svg [liteIcon]="trashStrokeIcon"></svg>{{ content.open }}</button>
      <div *litePortal liteAlertDialogContent>
        <h2 liteAlertDialogTitle>{{ content.title }}</h2>
        <p liteAlertDialogDescription>{{ content.text }}</p>
        <div liteAlertDialogFooter>
          <button liteAlertDialogCancel>{{ content.cancel }}</button>
          <button liteAlertDialogAction tone="destructive">{{ content.action }}</button>
        </div>
      </div>
    </ng-container>
  `,
})
export class ConfirmDelete {
  protected readonly trashStrokeIcon = trashStrokeIcon;
  protected readonly content = content;
}
