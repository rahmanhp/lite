import { Component } from "@angular/core";
import { Field, FieldMessage, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

@Component({
  selector: "app-example",
  imports: [Field, FieldControl, FieldLabel, FieldMessage, Input],
  template: `
    <div liteField [invalid]="!!error">
      <label liteFieldLabel>Email</label>
      <input liteInput liteFieldControl type="email" />
      <p liteFieldMessage>{{ error ?? "We only use it to sign you in." }}</p>
    </div>
  `,
})
export class Example {}
