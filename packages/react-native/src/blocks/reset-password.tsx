import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Reset your password",
  lead: "We will email you a link to choose a new password.",
  email: "Email",
  value: "rahman@lite",
  error: "Enter an email like name@example.com",
  submit: "Send reset link",
  back: "Back to sign in",
} as const;

/** One field in its error state, with the fix in the message and a way back. */
export function ResetPassword() {
  return (
    <Card w="100%" maxW={400} gap={5} p={6}>
      <Box gap={1}>
        <Text variant="h4">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box gap={4}>
        <Field invalid>
          <FieldLabel>{content.email}</FieldLabel>
          <FieldControl>
            <Input keyboardType="email-address" autoCapitalize="none" autoComplete="email" defaultValue={content.value} />
          </FieldControl>
          <FieldMessage>{content.error}</FieldMessage>
        </Field>
        <Button>{content.submit}</Button>
      </Box>
      <Link variant="small" style={{ alignSelf: "flex-start" }}>
        {content.back}
      </Link>
    </Card>
  );
}
