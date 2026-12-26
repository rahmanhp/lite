/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Label } from "@/components/ui/label/preact";
import { Link } from "@/components/ui/link/preact";
import { Switch } from "@/components/ui/switch/preact";

/** Example content: replace it with your own. */
const content = {
  title: "Cookies on this site",
  lead: "We need a few to keep you signed in. The rest are up to you.",
  policy: "Read the cookie policy",
  choose: "Choose",
  reject: "Only needed",
  accept: "Accept all",
  save: "Save choice",
  kinds: [
    { id: "needed", name: "Needed", text: "Sign-in, security and your language. Always on." },
    { id: "numbers", name: "Statistics", text: "Which pages people use, without names." },
    { id: "ads", name: "Marketing", text: "Remember which ad brought you here." },
  ],
  saved: "Your choice is saved.",
  change: "Change cookies",
} as const;
/** A cookie notice where saying no is as easy as saying yes, and each kind can be chosen on its own. */
export function CookieConsent() {
  const [open, setOpen] = useState(true);
  const [choosing, setChoosing] = useState(false);
  const [on, setOn] = useState<readonly string[]>(["needed"]);
  // Keep `on` in a cookie of your own, and load the other scripts only after this.
  const save = (kinds: readonly string[]) => {
    setOn(kinds);
    setOpen(false);
    setChoosing(false);
  };
  if (!open)
    return (
      <div className="flex flex-wrap items-center gap-3 text-small">
        <p role="status">{content.saved}</p>
        <Button size="sm" variant="secondary" autoFocus onClick={() => setOpen(true)}>
          {content.change}
        </Button>
      </div>
    );
  return (
    // On your page, pin it with `fixed inset-x-4 bottom-4 z-50`.
    <section aria-labelledby="cookie-title" className="w-full max-w-130 rounded-lg border border-line bg-bg p-5 shadow-lg">
      <h2 id="cookie-title" className="text-body font-semibold">
        {content.title}
      </h2>
      <p className="mt-1 text-small text-fg-muted">
        {content.lead} <Link href="#">{content.policy}</Link>
      </p>
      {choosing && (
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {content.kinds.map((kind) => (
            <li key={kind.id} className="flex items-center justify-between gap-4 py-3">
              <div>
                <Label htmlFor={`cookie-${kind.id}`}>{kind.name}</Label>
                <p id={`cookie-${kind.id}-text`} className="text-caption text-fg-muted">
                  {kind.text}
                </p>
              </div>
              <Switch
                id={`cookie-${kind.id}`}
                aria-describedby={`cookie-${kind.id}-text`}
                disabled={kind.id === "needed"}
                checked={on.includes(kind.id)}
                onCheckedChange={(checked) => setOn(checked ? [...on, kind.id] : on.filter((id) => id !== kind.id))}
              />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => save(content.kinds.map((kind) => kind.id))}>
          {content.accept}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => save(["needed"])}>
          {content.reject}
        </Button>
        {choosing ? (
          <Button size="sm" onClick={() => save(on)}>
            {content.save}
          </Button>
        ) : (
          <Button size="sm" variant="ghost" aria-expanded={false} onClick={() => setChoosing(true)}>
            {content.choose}
          </Button>
        )}
      </div>
    </section>
  );
}
