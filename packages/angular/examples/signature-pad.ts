import { Component } from "@angular/core";
import { SignaturePad } from "@/components/ui/signature-pad";

@Component({
  selector: "app-example",
  imports: [SignaturePad],
  template: ` <div liteSignaturePad (valueChange)="signature.set($event)"></div> `,
})
export class Example {}
