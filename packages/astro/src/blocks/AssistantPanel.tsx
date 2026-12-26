/** @jsxImportSource preact */
import { cancelStrokeIcon, sparkleStrokeIcon } from "@liteds/icons";
import { useEffect, useRef, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Conversation } from "@/components/ui/conversation/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { Message } from "@/components/ui/message/preact";
import { PromptInput } from "@/components/ui/prompt-input/preact";
import { Suggestion, Suggestions } from "@/components/ui/suggestions/preact";
import { TypingIndicator } from "@/components/ui/typing-indicator/preact";
import { createIcon } from "@/lib/icon";

const SparkleStrokeIcon = createIcon(sparkleStrokeIcon);
const CancelStrokeIcon = createIcon(cancelStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Q3 report",
  text: [
    "Revenue grew 12% compared with the second quarter, mostly from teams that moved to the yearly plan.",
    "Support answered faster: the first reply now takes 2 hours, down from 5. The number of questions stayed the same.",
    "Next quarter we focus on the first week after sign-up, where one in three new teams still stops.",
  ],
  open: "Ask about this page",
  panel: "Assistant",
  close: "Close assistant",
  welcome: "Ask about this page",
  suggestionsLabel: "Suggestions",
  suggestions: ["Summarize it", "What needs attention?"],
  thinking: "Reading the page",
  reply: "Revenue is up 12% and support answers faster. The weak spot is the first week: one in three new teams stops there.",
} as const;
/** An assistant beside the page it talks about. It opens on demand and covers the page on narrow screens. */
export function AssistantPanel() {
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<{ from: "user" | "assistant"; text: string }[]>([]);
  const [thinking, setThinking] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  // The example answers after a moment. Call your model here instead.
  useEffect(() => {
    if (!thinking) return;
    const timer = setTimeout(() => {
      setTurns((all) => [...all, { from: "assistant", text: content.reply }]);
      setThinking(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, [thinking]);
  const send = (text: string) => {
    if (thinking) return;
    setTurns([...turns, { from: "user", text }]);
    setThinking(true);
    setDraft("");
  };
  return (
    <div className="w-full @container">
      <div className="relative flex h-120 overflow-hidden rounded-lg border border-line bg-bg">
        <article className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-4 @sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-h4 font-semibold">{content.title}</h2>
            <Button ref={opener} size="sm" variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
              <SparkleStrokeIcon aria-hidden="true" />
              {content.open}
            </Button>
          </div>
          {content.text.map((text) => (
            <p key={text} className="text-small text-fg-muted">
              {text}
            </p>
          ))}
        </article>
        {open && (
          <aside aria-label={content.panel} className="absolute inset-0 flex flex-col bg-bg @sm:static @sm:w-75 @sm:shrink-0 @sm:border-l @sm:border-line">
            <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-line pr-2 pl-4">
              <h3 className="text-small font-semibold">{content.panel}</h3>
              <IconButton
                size="sm"
                aria-label={content.close}
                onClick={() => {
                  setOpen(false);
                  opener.current?.focus();
                }}
              >
                <CancelStrokeIcon />
              </IconButton>
            </div>
            <Conversation
              className="flex-1"
              empty={
                <>
                  <p className="text-small font-medium">{content.welcome}</p>
                  <Suggestions aria-label={content.suggestionsLabel} className="justify-center">
                    {content.suggestions.map((text) => (
                      <Suggestion key={text} onSelect={send}>
                        {text}
                      </Suggestion>
                    ))}
                  </Suggestions>
                </>
              }
            >
              {turns.map((turn, i) => (
                <Message key={i} from={turn.from}>
                  {turn.text}
                </Message>
              ))}
              {thinking && (
                <Message key="thinking" status="writing">
                  <TypingIndicator label={content.thinking} />
                </Message>
              )}
            </Conversation>
            <div className="shrink-0 p-3 pt-0">
              <PromptInput
                value={draft}
                onValueChange={setDraft}
                status={thinking ? "writing" : "ready"}
                onSend={() => send(draft.trim())}
                onStop={() => setThinking(false)}
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
