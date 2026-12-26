import { Component } from "@angular/core";
import { TiltCard } from "@/components/ui/tilt-card";

@Component({
  selector: "app-example",
  imports: [TiltCard],
  template: `
    <div liteTiltCard class="w-64">
      <img [src]="src" alt="Hills at dawn" />
      <div class="p-4">…</div>
    </div>
  `,
})
export class Example {}
