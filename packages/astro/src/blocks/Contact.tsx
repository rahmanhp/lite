/** @jsxImportSource preact */
import { chatCircleStrokeIcon, checkCircleStrokeIcon, envelopeStrokeIcon, locationStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Input } from "@/components/ui/input/preact";
import { Label } from "@/components/ui/label/preact";
import { Link } from "@/components/ui/link/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import { Textarea } from "@/components/ui/textarea/preact";
import { createIcon } from "@/lib/icon";

const EnvelopeStrokeIcon = createIcon(envelopeStrokeIcon);
const ChatCircleStrokeIcon = createIcon(chatCircleStrokeIcon);
const LocationStrokeIcon = createIcon(locationStrokeIcon);
const CheckCircleStrokeIcon = createIcon(checkCircleStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Talk to us",
  lead: "Tell us what you need. A person reads every message.",
  ways: [
    { title: "Email", text: "hello@example.com" },
    { title: "Chat", text: "Weekdays, 9:00 to 17:00" },
    { title: "Visit", text: "Jakarta, by appointment" },
  ],
  name: "Name",
  email: "Email",
  topic: "Topic",
  topics: { sales: "Plans and prices", support: "Help with the product", press: "Press", other: "Something else" },
  message: "Message",
  submit: "Send message",
  privacy: "We only use this to answer you.",
  privacyLink: "Privacy",
  sent: "Message sent",
  sentText: (email: string) => `We will answer at ${email} within one working day.`,
  again: "Write another one",
} as const;
const ICONS = [EnvelopeStrokeIcon, ChatCircleStrokeIcon, LocationStrokeIcon];
/** Ways to get in touch beside a short form. After sending, it says when an answer comes. */
export function Contact() {
  const [sent, setSent] = useState("");
  return (
    <div className="w-full max-w-240 @container">
      <div className="grid gap-8 @sm:grid-cols-2">
        <div>
          <h2 className="text-h2 font-semibold">{content.title}</h2>
          <p className="mt-2 text-body text-fg-muted">{content.lead}</p>
          <ul className="mt-6 flex flex-col gap-4">
            {content.ways.map((way, i) => {
              const Icon = ICONS[i];
              return (
                <li key={way.title} className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-link">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <p className="text-small font-semibold">{way.title}</p>
                    <p className="text-small text-fg-muted">{way.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <Card>
          {sent ? (
            <div role="status" className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center">
              <CheckCircleStrokeIcon aria-hidden="true" className="size-10 text-success" />
              <p className="text-h5 font-semibold">{content.sent}</p>
              <p className="text-small text-fg-muted">{content.sentText(sent)}</p>
              <Button size="sm" variant="ghost" className="mt-2" autoFocus onClick={() => setSent("")}>
                {content.again}
              </Button>
            </div>
          ) : (
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                setSent(String(new FormData(event.currentTarget).get("email")));
              }}
            >
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="contact-name">{content.name}</Label>
                <Input id="contact-name" name="name" autoComplete="name" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="contact-email">{content.email}</Label>
                <Input id="contact-email" name="email" type="email" autoComplete="email" required />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="contact-topic">{content.topic}</Label>
                <Select name="topic" defaultValue="sales">
                  <SelectTrigger id="contact-topic" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(content.topics).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="contact-message">{content.message}</Label>
                <Textarea id="contact-message" name="message" rows={4} required />
              </div>
              <Button type="submit">{content.submit}</Button>
              <p className="text-caption text-fg-muted">
                {content.privacy} <Link href="#" className="text-caption">{content.privacyLink}</Link>
              </p>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
