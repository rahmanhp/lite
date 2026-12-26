import { Component } from "@angular/core";
import { PasswordInput } from "@/components/ui/password-input";

@Component({
  selector: "app-example",
  imports: [PasswordInput],
  template: `
    <div litePasswordInput [(value)]="password" id="password" [rules]="[{ label: 'At least 8 characters', pattern: '.{8,}' }]"></div>
  `,
})
export class Example {}
