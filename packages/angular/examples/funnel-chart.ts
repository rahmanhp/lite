import { Component } from "@angular/core";
import { FunnelChart } from "@/components/ui/funnel-chart";

@Component({
  selector: "app-example",
  imports: [FunnelChart],
  template: `
    <figure
      liteFunnelChart
      title="Checkout"
      [data]="[
        { label: 'Cart', value: 4200 },
        { label: 'Payment', value: 2310 },
        { label: 'Order', value: 1890 },
      ]"
    ></figure>
  `,
})
export class Example {}
