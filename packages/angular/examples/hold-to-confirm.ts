import { Component } from "@angular/core";
import { trashStrokeIcon } from "@liteds/icons-angular";
import { HoldToConfirm } from "@/components/ui/hold-to-confirm";

@Component({
  selector: "app-example",
  imports: [HoldToConfirm],
  template: ` <lite-hold-to-confirm [icon]="{ icon: trashStrokeIcon }" (confirm)="remove()">Hold to delete</lite-hold-to-confirm> `,
})
export class Example {
  protected readonly trashStrokeIcon = trashStrokeIcon;
}
