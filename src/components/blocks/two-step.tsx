"use client";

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

/** A six-digit code sent by email, with the time left before it can be sent again. */
export function TwoStep() {
  return (
    <Card className="w-full max-w-100 gap-5 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <InputOTP maxLength={6} defaultValue="4815" aria-label={content.label}>
        <InputOTPGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <Button className="w-full">{content.submit}</Button>
      <p className="text-small text-fg-muted">{content.resend}</p>
    </Card>
  );
}
