import { Component, signal } from "@angular/core";
import { Keypad } from "@/components/ui/keypad";
import { inputsDemo as c } from "@/content/inputs-demo";

/** A PIN that is checked after the last digit: a wrong one shakes and is emptied. */
@Component({
  selector: "app-keypad-demo",
  imports: [Keypad],
  host: { class: "contents" },
  template: `
    <div class="flex flex-col items-center gap-4">
      <p role="status" class="text-small text-fg-muted">
        {{ state() === "wrong" ? c.keypad.wrong : state() === "right" ? c.keypad.right : c.keypad.help }}
      </p>
      <div
        liteKeypad
        [aria-label]="c.keypad.label"
        [length]="4"
        [value]="value()"
        [invalid]="state() === 'wrong'"
        (valueChange)="onKeypadUpdateModelValue($event)"
        (complete)="onKeypadComplete($event)"
      ></div>
    </div>
  `,
})
export class KeypadDemo {
  protected readonly value = signal("");
  protected readonly state = signal<"idle" | "wrong" | "right">("idle");
  protected onKeypadUpdateModelValue(next: string) {
    this.value.set(next);
    this.state.set("idle");
  }
  protected onKeypadComplete(pin: string) {
    if (pin === c.keypad.pin) return this.state.set("right");
    this.state.set("wrong");
    setTimeout(() => {
      this.value.set("");
      this.state.set("idle");
    }, 1200);
  }
  protected readonly c = c;
}
