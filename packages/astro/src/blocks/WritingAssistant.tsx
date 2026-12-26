/** @jsxImportSource preact */
import { sparkleStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { RichTextEditor } from "@/components/ui/rich-text-editor/preact";
import { richTextStyles } from "@/components/ui/rich-text-editor/rich-text-editor";
import { Suggestion, Suggestions } from "@/components/ui/suggestions/preact";
import { TypingIndicator } from "@/components/ui/typing-indicator/preact";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";

const SparkleStrokeIcon = createIcon(sparkleStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Invitation to the open day",
  text: "Text",
  start:
    "<p>Hello everyone,</p><p>We would like to take this opportunity to inform you that our studio is going to be opening its doors to visitors on 16 January, from 10:00 until 16:00.</p><p>It would be really very nice if you could come.</p>",
  ask: "Help me with this text",
  /** The example answers with fixed texts. Ask your model here instead. */
  helps: {
    Shorter: "<p>Hello everyone,</p><p>Our studio is open to visitors on <strong>16 January, 10:00 to 16:00</strong>.</p><p>Come and see us!</p>",
    Friendlier:
      "<p>Hi all!</p><p>On <strong>16 January</strong> we open the doors of our studio, and we would love to show you around. Drop by any time between 10:00 and 16:00.</p><p>See you there?</p>",
    "Add a list":
      "<p>Hello everyone,</p><p>Our studio is open on <strong>16 January</strong>.</p><ul><li><p>10:00 to 16:00, come when you like</p></li><li><p>Meet the team and try the tools</p></li><li><p>Take a print home</p></li></ul>",
  } as Record<string, string>,
  writing: "Writing",
  suggestion: (help: string) => `Suggestion: ${help.toLowerCase()}`,
  use: "Use this",
  drop: "Keep mine",
  used: "Your text was replaced.",
  undo: "Undo",
};
/** A text with help beside it: the assistant writes a suggestion under it, and nothing changes until people say so. */
export function WritingAssistant() {
  const [text, setText] = useState(content.start);
  const [before, setBefore] = useState<string | null>(null);
  const [help, setHelp] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!help || ready) return;
    const timer = setTimeout(() => setReady(true), 1200);
    return () => clearTimeout(timer);
  }, [help, ready]);

  const close = () => {
    setHelp(null);
    setReady(false);
  };
  return (
    <div className="flex w-full max-w-160 flex-col gap-4">
      <h2 className="text-h5 font-semibold">{content.title}</h2>
      <RichTextEditor aria-label={content.text} value={text} onValueChange={setText} />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="flex items-center gap-1.5 text-small text-fg-muted">
          <SparkleStrokeIcon aria-hidden="true" className="size-4 text-link" />
          {content.ask}
        </p>
        <Suggestions aria-label={content.ask}>
          {Object.keys(content.helps).map((name) => (
            <Suggestion
              key={name}
              className="bg-bg"
              onSelect={() => {
                setHelp(name);
                setReady(false);
                setBefore(null);
              }}
            >
              {name}
            </Suggestion>
          ))}
        </Suggestions>
      </div>
      {help && (
        <section aria-label={content.suggestion(help)} className="rounded-lg border border-line bg-bg">
          {ready ? (
            <>
              <p role="status" className="px-4 pt-4 text-caption font-medium text-fg-muted">
                {content.suggestion(help)}
              </p>
              {/* Only show HTML from a model after cleaning it. */}
              <div className={cn("animate-fade-in p-4", richTextStyles)} dangerouslySetInnerHTML={{ __html: content.helps[help] }} />
              <div className="flex justify-end gap-2 border-t border-line p-3">
                <Button size="sm" variant="ghost" onClick={close}>
                  {content.drop}
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setBefore(text);
                    setText(content.helps[help]);
                    close();
                  }}
                >
                  {content.use}
                </Button>
              </div>
            </>
          ) : (
            <div className="p-4">
              <TypingIndicator label={content.writing} />
            </div>
          )}
        </section>
      )}
      {before !== null && (
        <p role="status" className="flex items-center gap-2 text-small text-fg-muted">
          {content.used}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setText(before);
              setBefore(null);
            }}
          >
            {content.undo}
          </Button>
        </p>
      )}
    </div>
  );
}
