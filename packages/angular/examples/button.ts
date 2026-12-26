import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";

@Component({
  selector: "app-example",
  imports: [Button],
  template: `
    <button liteButton variant="secondary">Cancel</button>
    <button liteButton variant="primary">Save changes</button>
  `,
})
export class Example {}
