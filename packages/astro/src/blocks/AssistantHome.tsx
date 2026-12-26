/** @jsxImportSource preact */
import { chatCircleTextStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Link } from "@/components/ui/link/preact";
import { PromptInput } from "@/components/ui/prompt-input/preact";
import type { PromptFile } from "@/components/ui/prompt-input/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions/preact";
import { createIcon } from "@/lib/icon";

const ChatCircleTextStrokeIcon = createIcon(chatCircleTextStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Good morning, Ana",
  lead: "Ask a question, or pick up where you left off.",
  suggestionsLabel: "Quick actions",
  suggestions: [
    { label: "Summarize a file", prompt: "Summarize this file in five points: " },
    { label: "Draft an email", prompt: "Draft a short email to " },
    { label: "Plan my week", prompt: "Plan my week around these goals: " },
    { label: "Explain a number", prompt: "Explain why this number changed: " },
  ],
  sent: (text: string) => `Sent: “${text}”`,
  recent: "Recent",
  all: "See all",
  chats: [
    { title: "Launch week plan", text: "Post one picture and one line on Monday.", time: "9:12" },
    { title: "Names for the new plan", text: "Team is the clearest of the three.", time: "Yesterday" },
    { title: "Survey questions", text: "Ask one thing: what made you decide today?", time: "Sunday" },
  ],
} as const;
/** Where a chat starts: the field first, quick actions that fill it, and the last conversations. */
export function AssistantHome() {
  const [draft, setDraft] = useState("");
  const [files, setFiles] = useState<PromptFile[]>([]);
  const [sent, setSent] = useState("");
  return (
    <div className="w-full max-w-160 @container">
      <div className="flex flex-col gap-1 text-center">
        <h2 className="text-h3 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <PromptInput
        className="mt-6"
        value={draft}
        onValueChange={(text) => {
          setDraft(text);
          setSent("");
        }}
        files={files}
        onFilesChange={setFiles}
        message={sent}
        onSend={() => {
          setSent(content.sent(draft.trim() || files.map((file) => file.name).join(", ")));
          setDraft("");
          setFiles([]);
        }}
      />
      <Suggestions aria-label={content.suggestionsLabel} className="mt-3 justify-center">
        {content.suggestions.map((suggestion) => (
          <Suggestion
            key={suggestion.label}
            value={suggestion.prompt}
            className="bg-bg"
            onSelect={(prompt) => {
              setDraft(prompt);
              setSent("");
            }}
          >
            {suggestion.label}
          </Suggestion>
        ))}
      </Suggestions>
      <section aria-labelledby="assistant-home-recent" className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h3 id="assistant-home-recent" className="text-small font-semibold">
            {content.recent}
          </h3>
          <Link href="#" className="text-small">
            {content.all}
          </Link>
        </div>
        <ul className="mt-3 grid gap-3 @min-[36rem]:grid-cols-3">
          {content.chats.map((chat) => (
            <li key={chat.title}>
              <a href="#" className="flex h-full flex-col gap-2 rounded-lg border border-line bg-bg p-4 transition-colors hover:bg-muted">
                <span className="flex items-center justify-between gap-2 text-caption text-fg-muted">
                  <ChatCircleTextStrokeIcon aria-hidden="true" className="size-4" />
                  {chat.time}
                </span>
                <span className="text-small font-medium">{chat.title}</span>
                <span className="text-caption text-fg-muted">{chat.text}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
