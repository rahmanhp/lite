import { Component, signal } from "@angular/core";
import { fill } from "@/components/ui/input-utils";
import { Keypad } from "@/components/ui/keypad";
import { inputsDemo as c } from "@/content/inputs-demo";

/** An amount typed with the keys, with its own display above them. */
@Component({
  selector: "app-amount-keypad-demo",
  imports: [Keypad],
  host: { class: "contents" },
  template: `
    <div class="flex flex-col items-center gap-4">
      <output class="text-h2 text-fg tabular-nums">{{ fill(c.keypad.amount, { amount: value() || "0" }) }}</output>
      <div
        liteKeypad
        [aria-label]="c.keypad.amountLabel"
        decimal
        [value]="value()"
        (valueChange)="$event.length <= 8 ? value.set($event) : null"
      ></div>
    </div>
  `,
})
export class AmountKeypadDemo {
  protected readonly value = signal("");
  protected readonly fill = fill;
  protected readonly c = c;
}
