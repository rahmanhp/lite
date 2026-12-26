import { Component } from "@angular/core";
import { cameraStrokeIcon, noteTextStrokeIcon } from "@liteds/icons-angular";
import { SpeedDial } from "@/components/ui/speed-dial";

@Component({
  selector: "app-example",
  imports: [SpeedDial],
  template: `
    <button
      liteSpeedDial
      aria-label="Create"
      class="fixed right-4 bottom-4"
      [actions]="[
        { label: 'New note', icon: { icon: noteTextStrokeIcon }, onSelect: createNote },
        { label: 'Upload a photo', icon: { icon: cameraStrokeIcon }, onSelect: upload },
      ]"
    ></button>
  `,
})
export class Example {
  protected readonly noteTextStrokeIcon = noteTextStrokeIcon;
  protected readonly cameraStrokeIcon = cameraStrokeIcon;
}
