import { Component } from "@angular/core";
import { AspectRatio } from "@/components/ui/aspect-ratio";

@Component({
  selector: "app-example",
  imports: [AspectRatio],
  template: `
    <div liteAspectRatio [ratio]="16 / 9">
      <img src="/cover.jpg" alt="The team at work" class="size-full rounded-md object-cover" />
    </div>
  `,
})
export class Example {}
