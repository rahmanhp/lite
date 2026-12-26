/** @jsxImportSource preact */
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field/preact";
import { Input } from "@/components/ui/input/preact";
import { Link } from "@/components/ui/link/preact";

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
    <Card className="w-full max-w-100 gap-5 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
        <Field invalid>
          <FieldLabel>{content.email}</FieldLabel>
          <FieldControl>
            <Input type="email" autoComplete="email" defaultValue={content.value} />
          </FieldControl>
          <FieldMessage>{content.error}</FieldMessage>
        </Field>
        <Button type="submit" className="w-full">
          {content.submit}
        </Button>
      </form>
      <Link href="#" className="self-start text-small">
        {content.back}
      </Link>
    </Card>
  );
}
