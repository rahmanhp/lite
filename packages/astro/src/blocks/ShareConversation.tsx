/** @jsxImportSource preact */
import { checkStrokeIcon, linkStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { Input } from "@/components/ui/input/preact";
import { Label } from "@/components/ui/label/preact";
import { Message } from "@/components/ui/message/preact";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group/preact";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select/preact";
import { createIcon } from "@/lib/icon";

const CheckStrokeIcon = createIcon(checkStrokeIcon);
const LinkStrokeIcon = createIcon(linkStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Share this chat",
  lead: "People see a copy as it is now. New messages stay private.",
  part: "What to share",
  parts: { all: "The whole chat", last: "Only the last answer" },
  access: "Who can open it",
  accesses: { team: "People in Lite Design", link: "Anyone with the link" },
  preview: "Preview",
  turns: [
    { from: "user", text: "Give me three names for our team plan." },
    { from: "assistant", text: "Team, Studio and Together. Team is the clearest: people know what it is before they read more." },
  ],
  linkLabel: "Link",
  link: "https://lite.design/share/8f2a41c7",
  copy: "Copy link",
  copied: "Copied",
} as const;
/** A link to a copy of a chat: how much of it, who can open it, and exactly what they will see. */
export function ShareConversation() {
  const [part, setPart] = useState("all");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <Card className="w-full max-w-120 gap-5 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h5 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <div className="flex flex-col gap-2">
        <p id="share-part" className="text-small font-medium">
          {content.part}
        </p>
        <RadioGroup value={part} onValueChange={setPart} aria-labelledby="share-part">
          {Object.entries(content.parts).map(([value, label]) => (
            <div key={value} className="flex items-center gap-2">
              <RadioGroupItem id={`share-${value}`} value={value} />
              <Label htmlFor={`share-${value}`} className="font-regular">
                {label}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
      <section aria-label={content.preview} className="flex flex-col gap-4 rounded-lg border border-line p-4">
        {content.turns
          .filter((turn) => part === "all" || turn.from === "assistant")
          .map((turn) => (
            <Message key={turn.from} from={turn.from}>
              {turn.text}
            </Message>
          ))}
      </section>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="share-access">{content.access}</Label>
        <Select defaultValue="team">
          <SelectTrigger id="share-access" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(content.accesses).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-wrap gap-2">
        <Input readOnly aria-label={content.linkLabel} value={content.link} onFocus={(event) => event.currentTarget.select()} className="min-w-40 flex-1" />
        <Button
          onClick={async () => {
            await navigator.clipboard?.writeText(content.link);
            setCopied(true);
          }}
        >
          {copied ? <CheckStrokeIcon aria-hidden="true" /> : <LinkStrokeIcon aria-hidden="true" />}
          <span aria-live="polite">{copied ? content.copied : content.copy}</span>
        </Button>
      </div>
    </Card>
  );
}
