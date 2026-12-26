import { Component } from "@angular/core";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

@Component({
  selector: "app-example",
  imports: [Checkbox, Label],
  template: `
    <button liteCheckbox id="terms"></button>
    <label liteLabel for="terms">I agree to the terms</label>
  `,
})
export class Example {}
