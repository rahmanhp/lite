import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * A number whose digits roll to the new value when it changes. Screen readers get the number as plain text. Its size and
 * color come from the text around it.
 */
@Component({
  selector: "[liteRollingNumber]",
  host: { "data-slot": "rolling-number", "[class]": "classes()" },
  template: `
    <span class="sr-only">{{ text() }}</span>
    <!-- Keys count from the end, so the ones stay the ones when the number gets longer. -->
    @for (char of chars(); track DIGITS.includes(char) ? chars().length - $index : chars().length - $index + "-" + char; let i = $index) {
      @if (!DIGITS.includes(char)) {
        <span aria-hidden="true" class="animate-fade-in whitespace-pre">{{ char }}</span>
      } @else {
        <span aria-hidden="true" class="relative inline-block animate-fade-in overflow-hidden [overflow-clip-margin:0.1em]">
          <span class="invisible">{{ char }}</span>
          <span
            class="absolute inset-x-0 top-0 flex flex-col transition-transform duration-(--duration-slowest) ease-out"
            [style]="{
              transform: 'translateY(' + DIGITS.indexOf(char) * -10 + '%)',
              transitionDelay: Math.min(chars().length - i, 6) * 20 + 'ms',
            }"
          >
            @for (d of DIGITS; track d) {
              <span>{{ d }}</span>
            }
          </span>
        </span>
      }
    }
  `,
})
export class RollingNumber {
  readonly prefix = input("");
  readonly value = input.required<number>();
  /** How the number is written: `{ style: "currency", currency: "USD" }`, `{ notation: "compact" }`… */
  readonly format = input<Intl.NumberFormatOptions>();
  readonly locale = input("en-US");
  readonly suffix = input("");
  protected readonly text = computed(
    () => `${this.prefix()}${new Intl.NumberFormat(this.locale(), this.format()).format(this.value())}${this.suffix()}`,
  );
  protected readonly chars = computed(() => Array.from(this.text()));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("inline-flex tabular-nums", this.userClass()));
  protected readonly DIGITS = DIGITS;
  protected readonly Math = Math;
}
