/** @jsxImportSource preact */
import { fingerprintStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field/preact";
import { Input } from "@/components/ui/input/preact";
import { Link } from "@/components/ui/link/preact";
import { SeparatorLabel } from "@/components/ui/separator/preact";
import { createIcon } from "@/lib/icon";

const FingerprintStrokeIcon = createIcon(fingerprintStrokeIcon);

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
    <Card className="w-full max-w-100 gap-5 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
        <Field>
          <FieldLabel>{content.email}</FieldLabel>
          <FieldControl>
            <Input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.currentTarget.value)} />
          </FieldControl>
          <FieldMessage aria-live="polite">{company ? content.found(company) : content.hint}</FieldMessage>
        </Field>
        <Button type="submit" className="w-full">
          {content.submit}
        </Button>
      </form>
      <SeparatorLabel>{content.or}</SeparatorLabel>
      <Button variant="secondary" className="w-full">
        <FingerprintStrokeIcon aria-hidden="true" />
        {content.passkey}
      </Button>
      <Link href="#" className="self-center text-small">
        {content.password}
      </Link>
    </Card>
  );
}
