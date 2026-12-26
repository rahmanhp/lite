import { Component } from "@angular/core";
import { Checkpoint } from "@/components/ui/checkpoint";

@Component({
  selector: "app-example",
  imports: [Checkpoint],
  template: `
    <div
      liteCheckpoint
      title="Before the dark theme"
      details="9:41"
      warning="3 later messages and 4 changed files go away."
      [restored]="restored"
      [onRestore]="restore"
    ></div>
  `,
})
export class Example {}
