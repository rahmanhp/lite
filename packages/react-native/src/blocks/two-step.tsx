import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Text } from "@/components/ui/text";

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
    <Card w="100%" maxW={400} gap={5} p={6}>
      <Box gap={1}>
        <Text variant="h4">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <InputOTP maxLength={6} defaultValue="4815" aria-label={content.label}>
        <InputOTPGroup>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <Button>{content.submit}</Button>
      <Text variant="small" color="fgMuted">
        {content.resend}
      </Text>
    </Card>
  );
}
