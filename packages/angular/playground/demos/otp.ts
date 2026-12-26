import { booleanAttribute, Component, input } from "@angular/core";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { s } from "./shared";

@Component({
  selector: "app-otp",
  imports: [InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot],
  host: { class: "contents" },
  template: `
    <div liteInputOTP [id]="id()" [maxlength]="6" [value]="value()" [aria-label]="s.inputOtp.label" [aria-invalid]="invalid() || undefined">
      <div liteInputOTPGroup>
        @for (i of [0, 1, 2]; track i) {
          <div liteInputOTPSlot [index]="i"></div>
        }
      </div>
      <div liteInputOTPSeparator></div>
      <div liteInputOTPGroup>
        @for (i of [3, 4, 5]; track i) {
          <div liteInputOTPSlot [index]="i"></div>
        }
      </div>
    </div>
  `,
})
export class Otp {
  readonly id = input.required<string>();
  readonly value = input.required<string>();
  readonly invalid = input(false, { transform: booleanAttribute });
  protected readonly s = s;
}
