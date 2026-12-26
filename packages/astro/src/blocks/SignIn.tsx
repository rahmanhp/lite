/** @jsxImportSource preact */
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Checkbox } from "@/components/ui/checkbox/preact";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field/preact";
import { Input } from "@/components/ui/input/preact";
import { Label } from "@/components/ui/label/preact";
import { Link } from "@/components/ui/link/preact";
import { SeparatorLabel } from "@/components/ui/separator/preact";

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
    <Card className="w-full max-w-100 gap-5 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
        <Field>
          <FieldLabel>{content.email}</FieldLabel>
          <FieldControl>
            <Input type="email" autoComplete="email" placeholder={content.emailPlaceholder} />
          </FieldControl>
        </Field>
        <Field>
          <FieldLabel>{content.password}</FieldLabel>
          <FieldControl>
            <Input type="password" autoComplete="current-password" />
          </FieldControl>
        </Field>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Checkbox id="sign-in-remember" defaultChecked />
            <Label htmlFor="sign-in-remember" className="font-regular">
              {content.remember}
            </Label>
          </div>
          <Link href="#" className="text-small">
            {content.forgot}
          </Link>
        </div>
        <Button type="submit" className="w-full">
          {content.submit}
        </Button>
      </form>
      <SeparatorLabel>{content.or}</SeparatorLabel>
      <Button variant="secondary" className="w-full">
        {content.google}
      </Button>
      <p className="text-center text-small text-fg-muted">
        {content.newHere} <Link href="#">{content.create}</Link>
      </p>
    </Card>
  );
}
