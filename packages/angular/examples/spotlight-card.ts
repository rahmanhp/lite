import { Component } from "@angular/core";
import { SpotlightCard } from "@/components/ui/spotlight-card";

@Component({
  selector: "app-example",
  imports: [SpotlightCard],
  template: `
    <div liteSpotlightCard>
      <h3 class="text-h6">Fast</h3>
      <p class="text-small text-fg-muted">Pages are ready before the first click.</p>
    </div>
  `,
})
export class Example {}
