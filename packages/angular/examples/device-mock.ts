import { Component } from "@angular/core";
import { DeviceMock } from "@/components/ui/device-mock";

@Component({
  selector: "app-example",
  imports: [DeviceMock],
  template: `
    <lite-device-mock device="browser" url="studiokita.example">
      <img [src]="src" alt="The dashboard with 128 orders" class="size-full object-cover" />
    </lite-device-mock>
  `,
})
export class Example {}
