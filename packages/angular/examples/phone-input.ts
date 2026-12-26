import { Component } from "@angular/core";
import { PhoneInput } from "@/components/ui/phone-input";

@Component({
  selector: "app-example",
  imports: [PhoneInput],
  template: ` <div litePhoneInput [(value)]="phone" id="phone" defaultCountry="ID"></div> `,
})
export class Example {}
