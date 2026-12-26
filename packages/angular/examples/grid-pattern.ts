import { Component } from "@angular/core";
import { GridPattern } from "@/components/ui/grid-pattern";

@Component({
  selector: "app-example",
  imports: [GridPattern],
  template: `
    <section class="relative overflow-hidden">
      <svg
        liteGridPattern
        [squares]="[
          [2, 1],
          [6, 3],
        ]"
        pulse
      ></svg>
      <div class="relative">…</div>
    </section>
  `,
})
export class Example {}
