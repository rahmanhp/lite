import { Component } from "@angular/core";
import { InputOTPGroup, InputOTP, InputOTPSlot } from "@/components/ui/input-otp";

@Component({
  selector: "app-example",
  imports: [InputOTP, InputOTPGroup, InputOTPSlot],
  template: `
    <div liteInputOTP [maxlength]="6" aria-label="Verification code">
      <div liteInputOTPGroup>
        @for (index of [0, 1, 2, 3, 4, 5]; track index) {
          <div liteInputOTPSlot [index]="index"></div>
        }
      </div>
    </div>
  `,
})
export class Example {}
