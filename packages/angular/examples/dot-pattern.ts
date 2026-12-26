import { Component } from "@angular/core";
import { DotPattern } from "@/components/ui/dot-pattern";

@Component({
  selector: "app-example",
  imports: [DotPattern],
  template: `
    <section class="relative overflow-hidden">
      <div liteDotPattern></div>
      <div class="relative">…</div>
    </section>
  `,
})
export class Example {}
