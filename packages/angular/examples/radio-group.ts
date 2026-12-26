import { Component } from "@angular/core";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

@Component({
  selector: "app-example",
  imports: [Label, RadioGroup, RadioGroupItem],
  template: `
    <div liteRadioGroup value="monthly" aria-label="Billing">
      <button liteRadioGroupItem id="monthly" value="monthly"></button>
      <label liteLabel for="monthly">Monthly</label>
    </div>
  `,
})
export class Example {}
