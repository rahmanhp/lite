import { Component } from "@angular/core";
import { ImageCompare } from "@/components/ui/image-compare";

@Component({
  selector: "app-example",
  imports: [ImageCompare],
  template: `
    <div liteImageCompare [before]="before" [after]="after"></div>
    <ng-template #before><img src="/old.jpg" alt="The kitchen with brown tiles" /></ng-template>
    <ng-template #after><img src="/new.jpg" alt="The kitchen with white walls" /></ng-template>
  `,
})
export class Example {}
