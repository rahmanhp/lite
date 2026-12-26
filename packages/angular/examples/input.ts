import { Component } from "@angular/core";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

@Component({
  selector: "app-example",
  imports: [Input, Label],
  template: `
    <label liteLabel for="email">Email</label>
    <input liteInput id="email" type="email" autocomplete="email" />
  `,
})
export class Example {}
