import { Component } from "@angular/core";
import { Spinner } from "@/components/ui/spinner";

@Component({
  selector: "app-example",
  imports: [Spinner],
  template: ` <svg liteSpinner [size]="20" label="Loading projects"></svg> `,
})
export class Example {}
