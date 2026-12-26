/** @jsxImportSource preact */
import { envelopeStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Link } from "@/components/ui/link/preact";
import { createIcon } from "@/lib/icon";

const EnvelopeStrokeIcon = createIcon(envelopeStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Check your inbox",
  before: "We sent a link to",
  email: "ana@example.com",
  after: "Open it to finish creating your account. It works for 24 hours.",
  open: "Open email app",
  resend: "Send it again",
  wait: (seconds: number) => `Send it again in ${seconds}s`,
  sent: "Sent. It can take a minute to arrive.",
  hint: "Nothing there? Look in spam, or",
  change: "use another email",
} as const;
const WAIT = 30;
/** After sign-up: where the link went, how long it works, and what to do when it does not arrive. */
export function VerifyEmail() {
  const [seconds, setSeconds] = useState(0);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  return (
    <Card className="w-full max-w-105 items-center gap-5 p-8 text-center">
      <span className="flex size-12 items-center justify-center rounded-lg bg-primary-subtle text-link">
        <EnvelopeStrokeIcon aria-hidden="true" className="size-6" />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">
          {content.before} <span className="font-medium text-fg">{content.email}</span>. {content.after}
        </p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <Button className="w-full" asChild>
          <a href="mailto:">{content.open}</a>
        </Button>
        <Button
          variant="secondary"
          className="w-full tabular-nums aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          // Stays focusable while it waits, so the focus is not lost after a press.
          aria-disabled={seconds > 0 || undefined}
          onClick={() => {
            if (seconds > 0) return;
            setSent(true);
            setSeconds(WAIT);
          }}
        >
          {seconds > 0 ? content.wait(seconds) : content.resend}
        </Button>
      </div>
      <p role="status" className="text-caption text-success empty:hidden">
        {sent ? content.sent : null}
      </p>
      <p className="text-caption text-fg-muted">
        {content.hint} <Link href="#" className="text-caption">{content.change}</Link>.
      </p>
    </Card>
  );
}
