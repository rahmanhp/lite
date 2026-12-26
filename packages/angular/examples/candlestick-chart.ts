import { Component } from "@angular/core";
import { CandlestickChart } from "@/components/ui/candlestick-chart";

@Component({
  selector: "app-example",
  imports: [CandlestickChart],
  template: `
    <figure
      liteCandlestickChart
      title="Share price"
      [format]="{ style: 'currency', currency: 'USD' }"
      [data]="[{ label: '2 Jun', open: 42.1, high: 43.4, low: 41.6, close: 43 }]"
    ></figure>
  `,
})
export class Example {}
