import { Component } from "@angular/core";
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
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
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
    Portal,
  ],
  template: `
    <ng-container liteAlertDialog>
      <button liteAlertDialogTrigger liteButton variant="danger">Delete project</button>
      <div *litePortal liteAlertDialogContent>
        <h2 liteAlertDialogTitle>Delete project?</h2>
        <p liteAlertDialogDescription>This can’t be undone.</p>
        <div liteAlertDialogFooter>
          <button liteAlertDialogCancel>Cancel</button>
          <button liteAlertDialogAction tone="destructive" (click)="remove()">Delete project</button>
        </div>
      </div>
    </ng-container>
  `,
})
export class Example {}
