import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

/** Example content: replace it with your own. */
const content = {
  title: "Check your email",
  lead: "Enter the 6-digit code we sent to you@example.com.",
  label: "Verification code",
  submit: "Verify",
  resend: "Resend code in 0:42",
} as const;

@Component({
  selector: "app-two-step",
  imports: [Button, Card, InputOTP, InputOTPGroup, InputOTPSlot],
  host: { class: "contents" },
  template: `
    <div liteCard class="w-full max-w-100 gap-5 p-6">
      <div class="flex flex-col gap-1">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <div liteInputOTP [maxlength]="6" value="4815" [aria-label]="content.label">
        <div liteInputOTPGroup>
          @for (index of [0, 1, 2, 3, 4, 5]; track index) {
            <div liteInputOTPSlot [index]="index"></div>
          }
        </div>
      </div>
      <button liteButton class="w-full">{{ content.submit }}</button>
      <p class="text-small text-fg-muted">{{ content.resend }}</p>
    </div>
  `,
})
export class TwoStep {
  protected readonly content = content;
}
