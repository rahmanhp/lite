/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar/preact";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Field, FieldControl, FieldLabel, FieldMessage } from "@/components/ui/field/preact";
import { Input } from "@/components/ui/input/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import { Textarea } from "@/components/ui/textarea/preact";

/** Example content: replace it with your own. */
const content = {
  title: "Profile",
  lead: "This is what other people in your workspace see.",
  initials: "AP",
  photo: "Photo",
  photoHint: "JPG or PNG, at least 200 by 200 pixels.",
  change: "Change photo",
  name: "Name",
  role: "Role",
  bio: "About",
  bioHint: (left: number) => `${left} characters left`,
  timezone: "Time zone",
  timezones: { jakarta: "Jakarta (GMT+7)", singapore: "Singapore (GMT+8)", london: "London (GMT+0)" },
  unsaved: "You have unsaved changes.",
  saved: "Your profile is saved.",
  discard: "Discard",
  save: "Save changes",
} as const;
const START = { name: "Ana Putri", role: "Product designer", bio: "I design the parts of Lite that you never notice.", timezone: "jakarta" };
const LIMIT = 160;
/** Photo, name, role and time zone, with a save bar that appears only when something changed. */
export function ProfileSettings() {
  const [saved, setSaved] = useState(START);
  const [draft, setDraft] = useState(START);
  const [message, setMessage] = useState("");
  const changed = (Object.keys(START) as (keyof typeof START)[]).some((key) => draft[key] !== saved[key]);
  const edit = (change: Partial<typeof START>) => {
    setDraft({ ...draft, ...change });
    setMessage("");
  };
  return (
    <div className="w-full max-w-160 @container">
      <Card className="gap-0 overflow-hidden p-0">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSaved(draft);
            setMessage(content.saved);
          }}
        >
          <div className="flex flex-col gap-5 p-4 @sm:p-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-h5 font-semibold">{content.title}</h2>
              <p className="text-small text-fg-muted">{content.lead}</p>
            </div>
            <div className="flex items-center gap-4">
              <Avatar size={56} role="img" aria-label={content.photo}>
                <AvatarFallback>{content.initials}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col items-start gap-1.5">
                <Button size="sm" variant="secondary">
                  {content.change}
                </Button>
                <p className="text-caption text-fg-muted">{content.photoHint}</p>
              </div>
            </div>
            <div className="grid gap-4 @min-[30rem]:grid-cols-2">
              <Field>
                <FieldLabel>{content.name}</FieldLabel>
                <FieldControl>
                  <Input autoComplete="name" value={draft.name} onChange={(event) => edit({ name: event.currentTarget.value })} />
                </FieldControl>
              </Field>
              <Field>
                <FieldLabel>{content.role}</FieldLabel>
                <FieldControl>
                  <Input autoComplete="organization-title" value={draft.role} onChange={(event) => edit({ role: event.currentTarget.value })} />
                </FieldControl>
              </Field>
            </div>
            <Field>
              <FieldLabel>{content.bio}</FieldLabel>
              <FieldControl>
                <Textarea rows={3} maxLength={LIMIT} value={draft.bio} onChange={(event) => edit({ bio: event.currentTarget.value })} />
              </FieldControl>
              <FieldMessage>{content.bioHint(LIMIT - draft.bio.length)}</FieldMessage>
            </Field>
            <Field>
              <FieldLabel>{content.timezone}</FieldLabel>
              <Select value={draft.timezone} onValueChange={(timezone) => edit({ timezone })}>
                <FieldControl>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                </FieldControl>
                <SelectContent>
                  {Object.entries(content.timezones).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3 text-small text-fg-muted empty:hidden @sm:px-6"
          >
            {changed ? (
              <>
                {content.unsaved}
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setDraft(saved)}>
                    {content.discard}
                  </Button>
                  <Button size="sm" type="submit">
                    {content.save}
                  </Button>
                </div>
              </>
            ) : (
              message || null
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
