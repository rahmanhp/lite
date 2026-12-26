import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/components/ui/link";
import { SeparatorLabel } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Sign in to Lite",
  lead: "Welcome back. Enter your details to continue.",
  email: "Email",
  emailPlaceholder: "you@example.com",
  password: "Password",
  remember: "Remember me",
  forgot: "Forgot password?",
  submit: "Sign in",
  google: "Continue with Google",
  or: "or",
  newHere: "New to Lite?",
  create: "Create an account",
} as const;

/** Email and password with SSO: the main action last and full width, errors next to their field. */
export function SignIn() {
  return (
    <Card w="100%" maxW={400} gap={5} p={6}>
      <Box gap={1}>
        <Text variant="h4">{content.title}</Text>
        <Text variant="small" color="fgMuted">
          {content.lead}
        </Text>
      </Box>
      <Box gap={4}>
        <Field>
          <FieldLabel>{content.email}</FieldLabel>
          <FieldControl>
            <Input keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder={content.emailPlaceholder} />
          </FieldControl>
        </Field>
        <Field>
          <FieldLabel>{content.password}</FieldLabel>
          <FieldControl>
            <Input secureTextEntry autoComplete="current-password" />
          </FieldControl>
        </Field>
        <Box row align="center" justify="between" gap={3}>
          <Checkbox defaultChecked>{content.remember}</Checkbox>
          <Link variant="small">{content.forgot}</Link>
        </Box>
        <Button>{content.submit}</Button>
      </Box>
      <SeparatorLabel>{content.or}</SeparatorLabel>
      <Button variant="secondary">{content.google}</Button>
      <Text align="center" variant="small" color="fgMuted">
        {content.newHere} <Link>{content.create}</Link>
      </Text>
    </Card>
  );
}
