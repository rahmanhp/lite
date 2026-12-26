import { Component } from "@angular/core";
import { MagneticButton } from "@/components/ui/magnetic-button";

@Component({
  selector: "app-example",
  imports: [MagneticButton],
  template: ` <button liteMagneticButton size="lg">Get started</button> `,
})
export class Example {}
