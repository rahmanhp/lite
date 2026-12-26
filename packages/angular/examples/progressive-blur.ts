import { Component } from "@angular/core";
import { ProgressiveBlur } from "@/components/ui/progressive-blur";

@Component({
  selector: "app-example",
  imports: [ProgressiveBlur],
  template: `
    <div class="relative overflow-hidden rounded-xl">
      <img [src]="src" alt="Hills at night" />
      <div liteProgressiveBlur size="50%" [strength]="20"></div>
    </div>
  `,
})
export class Example {}
