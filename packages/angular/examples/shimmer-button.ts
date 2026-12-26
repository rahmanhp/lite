import { Component } from "@angular/core";
import { ShimmerButton } from "@/components/ui/shimmer-button";

@Component({
  selector: "app-example",
  imports: [ShimmerButton],
  template: ` <button liteShimmerButton size="lg">Start for free</button> `,
})
export class Example {}
