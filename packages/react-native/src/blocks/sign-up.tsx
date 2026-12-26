import { SparkleStrokeIcon } from "@liteds/icons-react-native";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  message: "Design and build light, clear products.",
  note: "Free for personal and commercial work.",
  title: "Create your account",
  lead: "It takes less than a minute.",
  name: "Full name",
  namePlaceholder: "Rahman Haryanto",
  email: "Email",
  emailPlaceholder: "you@example.com",
  password: "Password",
  passwordHint: "At least 8 characters",
  terms: "I agree to the Terms and Privacy policy",
  submit: "Create account",
} as const;

/** Split layout: a product message beside the form; the form alone on narrow screens. */
export function SignUp() {
  return (
    <Box w="100%" maxW={720}>
      <Card gap={0} p={0} style={{ overflow: "hidden" }}>
        <Box gap={4} p={6}>
          <Box gap={1}>
            <Text variant="h4">{content.title}</Text>
            <Text variant="small" color="fgMuted">
              {content.lead}
            </Text>
          </Box>
          <Field>
            <FieldLabel>{content.name}</FieldLabel>
            <FieldControl>
              <Input autoComplete="name" placeholder={content.namePlaceholder} />
            </FieldControl>
          </Field>
          <Field>
            <FieldLabel>{content.email}</FieldLabel>
            <FieldControl>
              <Input keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder={content.emailPlaceholder} />
            </FieldControl>
          </Field>
          <Field>
            <FieldLabel>{content.password}</FieldLabel>
            <FieldControl>
              <Input secureTextEntry autoComplete="new-password" />
            </FieldControl>
            <FieldMessage>{content.passwordHint}</FieldMessage>
          </Field>
          <Checkbox>{content.terms}</Checkbox>
          <Button>{content.submit}</Button>
        </Box>
      </Card>
    </Box>
  );
}
