import { Component } from "@angular/core";
import { Progress } from "@/components/ui/progress";

@Component({
  selector: "app-example",
  imports: [Progress],
  template: ` <div liteProgress [value]="60" label="Uploading photos"></div> `,
})
export class Example {}
