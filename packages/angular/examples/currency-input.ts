import { Component } from "@angular/core";
import { CurrencyInput } from "@/components/ui/currency-input";

@Component({
  selector: "app-example",
  imports: [CurrencyInput],
  template: ` <div liteCurrencyInput [(value)]="price" aria-label="Price" currency="IDR" locale="id-ID" [decimals]="0"></div> `,
})
export class Example {}
