/** @jsxImportSource preact */
import { calendarStrokeIcon, chatCircleStrokeIcon, cloudStrokeIcon, creditCardStrokeIcon, envelopeStrokeIcon, gitBranchStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Link } from "@/components/ui/link/preact";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group/preact";
import { createIcon } from "@/lib/icon";

const ChatCircleStrokeIcon = createIcon(chatCircleStrokeIcon);
const EnvelopeStrokeIcon = createIcon(envelopeStrokeIcon);
const CalendarStrokeIcon = createIcon(calendarStrokeIcon);
const GitBranchStrokeIcon = createIcon(gitBranchStrokeIcon);
const CloudStrokeIcon = createIcon(cloudStrokeIcon);
const CreditCardStrokeIcon = createIcon(creditCardStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Works with the tools you have",
  lead: "Connect them in a minute. No code needed.",
  filter: "Kind of tool",
  kinds: { all: "All", talk: "Talk", build: "Build", run: "Run" },
  shown: (count: number) => `${count} integrations`,
  tools: [
    { name: "Team chat", kind: "talk", text: "Post updates to a channel." },
    { name: "Email", kind: "talk", text: "Turn a message into a task." },
    { name: "Calendar", kind: "talk", text: "See due dates next to events." },
    { name: "Code host", kind: "build", text: "Link branches to tasks." },
    { name: "Cloud storage", kind: "build", text: "Attach files where they are." },
    { name: "Payments", kind: "run", text: "Send an invoice from a project." },
  ],
  more: "See all integrations",
} as const;
const ICONS = [ChatCircleStrokeIcon, EnvelopeStrokeIcon, CalendarStrokeIcon, GitBranchStrokeIcon, CloudStrokeIcon, CreditCardStrokeIcon];
/** The tools a product connects to, with a filter by kind. */
export function Integrations() {
  const [kind, setKind] = useState("all");
  const tools = content.tools.map((tool, i) => ({ ...tool, Icon: ICONS[i] })).filter((tool) => kind === "all" || tool.kind === kind);
  return (
    <section className="flex w-full flex-col items-center gap-6 @container">
      <div className="text-center">
        <h2 className="text-h2 font-semibold text-balance">{content.title}</h2>
        <p className="mt-2 text-body text-fg-muted">{content.lead}</p>
      </div>
      <ToggleGroup type="single" size="sm" aria-label={content.filter} value={kind} onValueChange={(value) => value && setKind(value)}>
        {Object.entries(content.kinds).map(([value, label]) => (
          <ToggleGroupItem key={value} value={value}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p role="status" className="sr-only">
        {content.shown(tools.length)}
      </p>
      <ul className="grid w-full gap-3 @min-[30rem]:grid-cols-2 @sm:grid-cols-3">
        {tools.map(({ name, text, Icon }) => (
          <li key={name}>
            <a href="#" className="flex h-full items-start gap-3 rounded-lg border border-line bg-bg p-4 transition-colors hover:bg-muted">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-line bg-bg">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span>
                <span className="block text-small font-semibold">{name}</span>
                <span className="block text-caption text-fg-muted">{text}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <Link href="#" className="text-small">
        {content.more}
      </Link>
    </section>
  );
}
