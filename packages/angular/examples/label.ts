import { Component } from "@angular/core";
import { Label } from "@/components/ui/label";

@Component({
  selector: "app-example",
  imports: [Label],
  template: `
    <label liteLabel for="email" required>Email</label>
    <label liteLabel for="company" hint="Optional">Company</label>
  `,
})
export class Example {}
