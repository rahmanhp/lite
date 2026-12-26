/** @jsxImportSource preact */
import { sparkleStrokeIcon } from "@liteds/icons";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Checkbox } from "@/components/ui/checkbox/preact";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field/preact";
import { Input } from "@/components/ui/input/preact";
import { Label } from "@/components/ui/label/preact";
import { createIcon } from "@/lib/icon";

const SparkleStrokeIcon = createIcon(sparkleStrokeIcon);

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
    <div className="w-full max-w-180 @container">
      <Card className="gap-0 overflow-hidden p-0 @sm:grid @sm:grid-cols-2">
        <div className="hidden flex-col justify-end gap-3 bg-primary p-8 text-primary-fg @sm:flex">
          <SparkleStrokeIcon aria-hidden="true" className="size-6" />
          <p className="text-h4 font-semibold">{content.message}</p>
          <p className="text-small">{content.note}</p>
        </div>
        <form className="flex flex-col gap-4 p-6" onSubmit={(event) => event.preventDefault()}>
          <div className="flex flex-col gap-1">
            <h2 className="text-h4 font-semibold">{content.title}</h2>
            <p className="text-small text-fg-muted">{content.lead}</p>
          </div>
          <Field>
            <FieldLabel>{content.name}</FieldLabel>
            <FieldControl>
              <Input autoComplete="name" placeholder={content.namePlaceholder} />
            </FieldControl>
          </Field>
          <Field>
            <FieldLabel>{content.email}</FieldLabel>
            <FieldControl>
              <Input type="email" autoComplete="email" placeholder={content.emailPlaceholder} />
            </FieldControl>
          </Field>
          <Field>
            <FieldLabel>{content.password}</FieldLabel>
            <FieldControl>
              <Input type="password" autoComplete="new-password" />
            </FieldControl>
            <FieldMessage>{content.passwordHint}</FieldMessage>
          </Field>
          <div className="flex items-center gap-2">
            <Checkbox id="sign-up-terms" />
            <Label htmlFor="sign-up-terms" className="font-regular">
              {content.terms}
            </Label>
          </div>
          <Button type="submit" className="w-full">
            {content.submit}
          </Button>
        </form>
      </Card>
    </div>
  );
}
