/** @jsxImportSource preact */
import { checkCircleStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Input } from "@/components/ui/input/preact";
import { createIcon } from "@/lib/icon";

const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "One letter a month",
  lead: "What we made, what we learned and one thing worth reading.",
  field: "Email address",
  placeholder: "you@example.com",
  submit: "Sign up",
  note: "No tracking. Leave with one click.",
  error: "Enter an email address, such as you@example.com.",
  done: (email: string) => `Almost there. We sent a link to ${email} to confirm it.`,
} as const;
/** Sign up for a newsletter with one field. Mistakes and the next step show right under it. */
export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");
  return (
    <section className="w-full rounded-xl border border-line bg-bg p-6 @container sm:p-8">
      <div className="grid items-center gap-6 @sm:grid-cols-2">
        <div>
          <h2 className="text-h3 font-semibold">{content.title}</h2>
          <p className="mt-1 text-small text-fg-muted">{content.lead}</p>
        </div>
        {state === "done" ? (
          <p role="status" className="flex items-start gap-2 text-small">
            <CheckCircleStrokeIcon aria-hidden="true" className="size-5 shrink-0 text-success" />
            {content.done(email.trim())}
          </p>
        ) : (
          <form
            noValidate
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
                aria-describedby="newsletter-note"
                placeholder={content.placeholder}
                value={email}
                onChange={(event) => {
                  setEmail(event.currentTarget.value);
                  setState("idle");
                }}
                className="min-w-45 flex-1"
              />
              <Button type="submit">{content.submit}</Button>
            </div>
            <p id="newsletter-note" aria-live="polite" className={state === "error" ? "mt-2 text-caption text-danger" : "mt-2 text-caption text-fg-muted"}>
              {state === "error" ? content.error : content.note}
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
