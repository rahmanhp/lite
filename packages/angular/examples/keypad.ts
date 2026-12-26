import { Component } from "@angular/core";
import { Keypad } from "@/components/ui/keypad";

@Component({
  selector: "app-example",
  imports: [Keypad],
  template: ` <div liteKeypad [(value)]="pin" aria-label="PIN" [length]="4" (complete)="check($event)" [invalid]="wrong"></div> `,
})
export class Example {}
