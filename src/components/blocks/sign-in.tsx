"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/components/ui/link";
import { Separator, SeparatorLabel } from "@/components/ui/separator";
import { blocks } from "@/content/blocks";

const t = blocks.signIn;

/** Email and password with SSO: the main action last and full width, errors next to their field. */
export function SignIn() {
  return (
    <Card className="w-full max-w-100 gap-5 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h4 font-semibold">{t.title}</h2>
        <p className="text-small text-fg-muted">{t.lead}</p>
      </div>
      <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
        <Field>
          <FieldLabel>{t.email}</FieldLabel>
          <FieldControl>
            <Input type="email" autoComplete="email" placeholder={t.emailPlaceholder} />
          </FieldControl>
        </Field>
        <Field>
          <FieldLabel>{t.password}</FieldLabel>
          <FieldControl>
            <Input type="password" autoComplete="current-password" />
          </FieldControl>
        </Field>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Checkbox id="sign-in-remember" defaultChecked />
            <Label htmlFor="sign-in-remember" className="font-normal">
              {t.remember}
            </Label>
          </div>
          <Link href="#" className="text-small">
            {t.forgot}
          </Link>
        </div>
        <Button type="submit" className="w-full">
          {t.submit}
        </Button>
      </form>
      <Separator>
        <SeparatorLabel>{t.or}</SeparatorLabel>
      </Separator>
      <Button variant="secondary" className="w-full">
        {t.google}
      </Button>
      <p className="text-center text-small text-fg-muted">
        {t.newHere} <Link href="#">{t.create}</Link>
      </p>
    </Card>
  );
}
