/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { CopyField } from "@/components/ui/copy-field/preact";
import { Countdown } from "@/components/ui/countdown/preact";
import { Input } from "@/components/ui/input/preact";

/** Example content: replace it with your own. */
const content = {
  title: "Something quiet is coming",
  lead: "A calm place for your notes, on every device you own. Join the list and get in first.",
  opens: "Opens on 2 March 2027, 9:00 in Jakarta",
  date: "2027-03-02T09:00:00+07:00",
  open: "We are open. Come in.",
  field: "Email address",
  placeholder: "you@example.com",
  join: "Join the waitlist",
  note: "One letter when we open. Nothing else.",
  error: "Enter an email address, such as you@example.com.",
  joined: "You are on the list",
  joinedText: "Your place is 1,284. Every friend who joins with your link moves you up by ten.",
  link: "Your link",
  url: "https://example.com/r/7k2p",
} as const;
/** A page before the launch: the date, one field, and a link to share once people are on the list. */
export function Waitlist() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");
  return (
    <section className="flex w-full flex-col items-center gap-6 rounded-xl border border-line bg-surface px-5 py-12 text-center @container">
      <div className="flex max-w-130 flex-col gap-3">
        <h2 className="text-h2 font-semibold text-balance">{content.title}</h2>
        <p className="text-body text-fg-muted">{content.lead}</p>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Countdown to={content.date} labels={{ ended: content.open }} />
        <p className="text-caption text-fg-muted">{content.opens}</p>
      </div>
      {state === "done" ? (
        <div role="status" className="flex w-full max-w-100 flex-col gap-3">
          <p className="text-h6 font-semibold">{content.joined}</p>
          <p className="text-small text-fg-muted">{content.joinedText}</p>
          <CopyField aria-label={content.link} value={content.url} />
        </div>
      ) : (
        <form
          noValidate
          className="w-full max-w-110"
          onSubmit={(event) => {
            event.preventDefault();
            setState(/^\S+@\S+\.\S+$/.test(email.trim()) ? "done" : "error");
          }}
        >
          <div className="flex flex-wrap gap-2">
            <Input
              type="email"
              autoComplete="email"
              aria-label={content.field}
              aria-invalid={state === "error"}
              aria-describedby="waitlist-note"
              placeholder={content.placeholder}
              value={email}
              onChange={(event) => {
                setEmail(event.currentTarget.value);
                setState("idle");
              }}
              className="min-w-45 flex-1"
            />
            <Button type="submit" className="grow @min-[24rem]:grow-0">
              {content.join}
            </Button>
          </div>
          <p id="waitlist-note" aria-live="polite" className={state === "error" ? "mt-2 text-caption text-danger" : "mt-2 text-caption text-fg-muted"}>
            {state === "error" ? content.error : content.note}
          </p>
        </form>
      )}
    </section>
  );
}
