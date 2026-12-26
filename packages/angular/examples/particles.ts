import { Component } from "@angular/core";
import { Particles } from "@/components/ui/particles";

@Component({
  selector: "app-example",
  imports: [Particles],
  template: `
    <section class="relative overflow-hidden">
      <canvas liteParticles [quantity]="100"></canvas>
      <div class="relative">…</div>
    </section>
  `,
})
export class Example {}
