/** @jsxImportSource preact */
import { trashStrokeIcon } from "@liteds/icons";
import { useRef, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import { IconButton } from "@/components/ui/icon-button/preact";
import { Input } from "@/components/ui/input/preact";
import { Label } from "@/components/ui/label/preact";
import { Switch } from "@/components/ui/switch/preact";
import { createIcon } from "@/lib/icon";

const TrashStrokeIcon = createIcon(trashStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "Memory",
  lead: "What the assistant remembers about you between chats.",
  use: "Use memory",
  useText: "Turn it off to start every chat fresh. Nothing is deleted.",
  list: "Memories",
  memories: [
    { id: 1, text: "Writes in Bahasa Indonesia with the team, in English for the site.", from: "From “Launch week plan”" },
    { id: 2, text: "Prefers short answers with the conclusion first.", from: "From “Survey questions”" },
    { id: 3, text: "Works on the Lite design system.", from: "Added by you" },
  ],
  added: "Added by you",
  forget: (text: string) => `Forget: ${text}`,
  forgotten: "Memory removed.",
  undo: "Undo",
  empty: "Nothing remembered yet.",
  field: "Something to remember",
  placeholder: "Something to remember",
  add: "Add",
} as const;
type Memory = { id: number; text: string; from: string };
/** Everything the assistant remembers, in plain sentences: read it, remove one with Undo, add one, or turn it all off. */
export function AssistantMemory() {
  const [memories, setMemories] = useState<Memory[]>([...content.memories]);
  const [before, setBefore] = useState<Memory[] | null>(null);
  const [draft, setDraft] = useState("");
  const next = useRef(content.memories.length + 1);
  const undo = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  return (
    <Card className="w-full max-w-140 gap-5 p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-h5 font-semibold">{content.title}</h2>
        <p className="text-small text-fg-muted">{content.lead}</p>
      </div>
      <div className="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
        <div>
          <Label htmlFor="memory-use">{content.use}</Label>
          <p id="memory-use-text" className="text-caption text-fg-muted">
            {content.useText}
          </p>
        </div>
        <Switch id="memory-use" defaultChecked aria-describedby="memory-use-text" />
      </div>
      {memories.length > 0 ? (
        <ul aria-label={content.list} className="divide-y divide-line">
          {memories.map((memory) => (
            <li key={memory.id} className="flex items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-small wrap-anywhere">{memory.text}</p>
                <p className="text-caption text-fg-muted">{memory.from}</p>
              </div>
              <IconButton
                size="sm"
                aria-label={content.forget(memory.text)}
                className="shrink-0 text-fg-muted"
                onClick={() => {
                  setBefore(memories);
                  setMemories(memories.filter((other) => other.id !== memory.id));
                  // The removed button had the focus: Undo is the next thing people may want.
                  requestAnimationFrame(() => undo.current?.focus());
                }}
              >
                <TrashStrokeIcon />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-6 text-center text-small text-fg-muted">{content.empty}</p>
      )}
      <div role="status" className="empty:hidden">
        {before && (
          <div className="flex items-center justify-between gap-3 rounded-md bg-muted py-1.5 pr-1.5 pl-3 text-small">
            {content.forgotten}
            <Button
              ref={undo}
              size="sm"
              variant="ghost"
              onClick={() => {
                setMemories(before);
                setBefore(null);
                field.current?.focus();
              }}
            >
              {content.undo}
            </Button>
          </div>
        )}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (!text) return;
          setMemories([...memories, { id: next.current, text, from: content.added }]);
          next.current += 1;
          setBefore(null);
          setDraft("");
        }}
      >
        <Input
          ref={field}
          aria-label={content.field}
          placeholder={content.placeholder}
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
          className="min-w-0 flex-1"
        />
        <Button type="submit" variant="secondary">
          {content.add}
        </Button>
      </form>
    </Card>
  );
}
