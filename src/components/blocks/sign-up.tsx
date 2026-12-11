"use client";

import { SparkleIcon } from "lite-icons-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { blocks } from "@/content/blocks";

const t = blocks.signUp;

/** Split layout: a product message beside the form; the form alone on narrow screens. */
export function SignUp() {
  return (
    <div className="w-full max-w-180 @container">
      <Card className="gap-0 overflow-hidden p-0 @sm:grid @sm:grid-cols-2">
        <div className="hidden flex-col justify-end gap-3 bg-primary p-8 text-primary-fg @sm:flex">
          <SparkleIcon aria-hidden="true" className="size-6" />
          <p className="text-h4 font-semibold">{t.message}</p>
          <p className="text-small">{t.note}</p>
        </div>
        <form className="flex flex-col gap-4 p-6" onSubmit={(event) => event.preventDefault()}>
          <div className="flex flex-col gap-1">
            <h2 className="text-h4 font-semibold">{t.title}</h2>
            <p className="text-small text-fg-muted">{t.lead}</p>
          </div>
          <Field>
            <FieldLabel>{t.name}</FieldLabel>
            <FieldControl>
              <Input autoComplete="name" placeholder={t.namePlaceholder} />
            </FieldControl>
          </Field>
          <Field>
            <FieldLabel>{t.email}</FieldLabel>
            <FieldControl>
              <Input type="email" autoComplete="email" placeholder={t.emailPlaceholder} />
            </FieldControl>
          </Field>
          <Field>
            <FieldLabel>{t.password}</FieldLabel>
            <FieldControl>
              <Input type="password" autoComplete="new-password" />
            </FieldControl>
            <FieldMessage>{t.passwordHint}</FieldMessage>
          </Field>
          <div className="flex items-center gap-2">
            <Checkbox id="sign-up-terms" />
            <Label htmlFor="sign-up-terms" className="font-normal">
              {t.terms}
            </Label>
          </div>
          <Button type="submit" className="w-full">
            {t.submit}
          </Button>
        </form>
      </Card>
    </div>
  );
}
