import { Component } from "@angular/core";
import { CopyField } from "@/components/ui/copy-field";

@Component({
  selector: "app-example",
  imports: [CopyField],
  template: ` <div liteCopyField aria-label="API key" [value]="key" secret></div> `,
})
export class Example {}
