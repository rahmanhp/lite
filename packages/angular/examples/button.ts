import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";

@Component({
  selector: "app-example",
  imports: [Button],
  template: `
    <button liteButton variant="ghost">Change photo</button>

    <button liteButton variant="secondary">Cancel</button>
    <button liteButton>Save changes</button>

    <button liteButton variant="danger">Delete account</button>
  `,
})
export class Example {}
