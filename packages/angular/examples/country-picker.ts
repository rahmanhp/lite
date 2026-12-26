import { Component } from "@angular/core";
import { CountryPicker } from "@/components/ui/country-picker";

@Component({
  selector: "app-example",
  imports: [CountryPicker],
  template: ` <button liteCountryPicker [(value)]="country" aria-label="Country" [suggested]="['ID', 'SG']"></button> `,
})
export class Example {}
