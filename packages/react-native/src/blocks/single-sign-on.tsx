import { FingerprintStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";
import { SeparatorLabel } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

/** Example content: replace it with your own. */
const content = {
  title: "Sign in with your company",
  lead: "Use your work email. We will open your company’s sign-in page.",
  email: "Work email",
  value: "ana@lite.design",
  hint: "We look up your company by the part after @.",
  found: (company: string) => `You will continue at ${company}.`,
  companies: { "lite.design": "Lite Design" } as Record<string, string>,
  submit: "Continue",
  or: "or",
  passkey: "Use a passkey",
  password: "Sign in with a password",
} as const;

/** Single sign-on by work email, which says where people go next, with a passkey and a password as other ways in. */
export function SingleSignOn() {
  const [email, setEmail] = useState<string>(content.value);
  const company = content.companies[email.split("@")[1]?.toLowerCase() ?? ""];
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
            <Input
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onValueChange={(value) => setEmail(value)}
            />
          </FieldControl>
          <FieldMessage aria-live="polite">{company ? content.found(company) : content.hint}</FieldMessage>
        </Field>
        <Button>{content.submit}</Button>
      </Box>
      <SeparatorLabel>{content.or}</SeparatorLabel>
      <Button variant="secondary">
        <FingerprintStrokeIcon />
        {content.passkey}
      </Button>
      <Link variant="small" style={{ alignSelf: "center" }}>
        {content.password}
      </Link>
    </Card>
  );
}
