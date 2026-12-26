/** @jsxImportSource preact */
import { checkCircleStrokeIcon, lockStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Field, FieldControl, FieldLabel } from "@/components/ui/field/preact";
import { Link } from "@/components/ui/link/preact";
import { Textarea } from "@/components/ui/textarea/preact";
import { createIcon } from "@/lib/icon";

const LockStrokeIcon = createIcon(lockStrokeIcon);
const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "You need access",
  text: "“Brand refresh” is only open to the people on the project.",
  initials: "RH",
  owner: "Rahman Haryanto",
  ownerText: "Owner, can give you access",
  note: "Note",
  placeholder: "Say why you need it (optional)",
  request: "Request access",
  sent: "Request sent",
  sentText: "Rahman gets an email now. We will tell you when there is an answer.",
  account: "Signed in as ana@example.com.",
  change: "Use another account",
} as const;
/** A page people cannot open yet: why, who can change it, and a request with a note. */
export function AccessDenied() {
  const [sent, setSent] = useState(false);
  return (
    <Card className="w-full max-w-105 gap-5 p-6">
      <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-fg-muted">
        <LockStrokeIcon aria-hidden="true" className="size-5" />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.text}</p>
      </div>
      <div className="flex items-center gap-3">
        <Avatar aria-hidden="true">
          <AvatarFallback>{content.initials}</AvatarFallback>
        </Avatar>
        <div>
          <p className="text-small font-medium">{content.owner}</p>
          <p className="text-caption text-fg-muted">{content.ownerText}</p>
        </div>
      </div>
      {!sent && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setSent(true);
          }}
        >
          <Field>
            <FieldLabel>{content.note}</FieldLabel>
            <FieldControl>
              <Textarea rows={3} placeholder={content.placeholder} />
            </FieldControl>
          </Field>
          <Button type="submit">{content.request}</Button>
        </form>
      )}
      <div role="status" className="empty:hidden">
        {sent && (
          <div className="flex gap-3 rounded-lg bg-success-subtle p-4">
            <CheckCircleStrokeIcon aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-success" />
            <div>
              <p className="text-small font-semibold">{content.sent}</p>
              <p className="text-small text-fg-muted">{content.sentText}</p>
            </div>
          </div>
        )}
      </div>
      <p className="text-caption text-fg-muted">
        {content.account} <Link href="#" className="text-caption">{content.change}</Link>
      </p>
    </Card>
  );
}
