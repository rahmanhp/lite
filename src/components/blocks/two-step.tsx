"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { blocks } from "@/content/blocks";

const t = blocks.twoStep;

/** A six-digit code sent by email, with the time left before it can be sent again. */
export function TwoStep() {
  return (
    <Card className="w-full max-w-100 gap-5 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h4 font-semibold">{t.title}</h2>
        <p className="text-small text-fg-muted">{t.lead}</p>
      </div>
      <InputOTP maxLength={6} defaultValue="4815" aria-label={t.label}>
        <InputOTPGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <Button className="w-full">{t.submit}</Button>
      <p className="text-small text-fg-muted">{t.resend}</p>
    </Card>
  );
}
