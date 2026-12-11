"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";
import { blocks } from "@/content/blocks";

const t = blocks.resetPassword;

/** One field in its error state, with the fix in the message and a way back. */
export function ResetPassword() {
  return (
    <Card className="w-full max-w-100 gap-5 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h4 font-semibold">{t.title}</h2>
        <p className="text-small text-fg-muted">{t.lead}</p>
      </div>
      <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
        <Field invalid>
          <FieldLabel>{t.email}</FieldLabel>
          <FieldControl>
            <Input type="email" autoComplete="email" defaultValue={t.value} />
          </FieldControl>
          <FieldMessage>{t.error}</FieldMessage>
        </Field>
        <Button type="submit" className="w-full">
          {t.submit}
        </Button>
      </form>
      <Link href="#" className="self-start text-small">
        {t.back}
      </Link>
    </Card>
  );
}
