import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Portal } from "@/lib/overlay";

@Component({
  selector: "app-example",
  imports: [Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, Portal],
  template: `
    <ng-container liteDialog>
      <button liteDialogTrigger liteButton variant="secondary">Rename project</button>
      <div *litePortal liteDialogContent closeLabel="Close">
        <div liteDialogHeader>
          <h2 liteDialogTitle>Rename project</h2>
          <p liteDialogDescription>Pick a short name.</p>
        </div>
        <div liteDialogFooter>
          <button liteDialogClose liteButton variant="secondary">Cancel</button>
          <button liteButton>Save</button>
        </div>
      </div>
    </ng-container>
  `,
})
export class Example {}
