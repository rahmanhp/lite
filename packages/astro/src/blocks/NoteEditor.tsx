/** @jsxImportSource preact */
import { plusStrokeIcon } from "@liteds/icons";
import { useEffect, useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { InlineEdit } from "@/components/ui/inline-edit/preact";
import { RichTextEditor } from "@/components/ui/rich-text-editor/preact";
import { StatusIndicator } from "@/components/ui/status-indicator/preact";
import { TreeView } from "@/components/ui/tree-view/preact";
import type { TreeViewItem } from "@/components/ui/tree-view/tree-view";
import { createIcon } from "@/lib/icon";

const PlusStrokeIcon = createIcon(plusStrokeIcon);

type Note = { id: string; folder: string; title: string; html: string };
/** Example content: replace it with your own. */
const content = {
  notes: "Notes",
  add: "New note",
  untitled: "Untitled",
  name: "Title",
  text: "Text of the note",
  placeholder: "Write something",
  saving: "Saving",
  saved: "Saved",
  folders: [
    { id: "team", label: "Team" },
    { id: "own", label: "Only you" },
  ],
  start: [
    {
      id: "kickoff",
      folder: "team",
      title: "Kickoff, spring campaign",
      html: "<p>Goal: <strong>500 new sign-ups</strong> before the end of March.</p><ul><li><p>Dina writes the page</p></li><li><p>Bima plans the letters</p></li><li><p>Nadia sets up the numbers</p></li></ul><p>We meet again on Thursday.</p>",
    },
    { id: "retro", folder: "team", title: "What went well", html: "<p>The checklist saved us a day.</p>" },
    { id: "ideas", folder: "own", title: "Ideas for later", html: "<p>A page that shows every change of the year.</p>" },
  ] as Note[],
};
/** Notes in folders beside the open one. The title is edited in place, and saving happens by itself. */
export function NoteEditor() {
  const [notes, setNotes] = useState(content.start);
  const [open, setOpen] = useState(content.start[0].id);
  const [saving, setSaving] = useState(false);
  const note = notes.find((one) => one.id === open) ?? notes[0];

  // The example only waits. Send the note to your server here, a moment after people stop typing.
  useEffect(() => {
    if (!saving) return;
    const timer = setTimeout(() => setSaving(false), 900);
    return () => clearTimeout(timer);
  }, [saving, notes]);

  const change = (part: Partial<Note>) => {
    setNotes(notes.map((one) => (one.id === note.id ? { ...one, ...part } : one)));
    setSaving(true);
  };
  const tree: TreeViewItem[] = content.folders.map((folder) => ({
    ...folder,
    children: notes.filter((one) => one.folder === folder.id).map((one) => ({ id: one.id, label: one.title || content.untitled })),
  }));
  return (
    <div className="w-full @container">
      <div className="grid overflow-hidden rounded-lg border border-line bg-bg @min-[34rem]:grid-cols-[13rem_1fr]">
        <div className="flex flex-col gap-2 border-b border-line bg-surface p-3 @min-[34rem]:border-r @min-[34rem]:border-b-0">
          <h2 className="px-2 text-small font-semibold">{content.notes}</h2>
          <TreeView
            aria-label={content.notes}
            items={tree}
            value={open}
            defaultExpanded={content.folders.map((folder) => folder.id)}
            onValueChange={(id) => notes.some((one) => one.id === id) && setOpen(id)}
          />
          <Button
            size="sm"
            variant="ghost"
            className="self-start"
            onClick={() => {
              const id = `note-${notes.length}`;
              setNotes([...notes, { id, folder: "own", title: "", html: "" }]);
              setOpen(id);
            }}
          >
            <PlusStrokeIcon aria-hidden="true" />
            {content.add}
          </Button>
        </div>
        <div className="flex min-w-0 flex-col gap-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 flex-1 text-h5 font-semibold">
              <InlineEdit key={note.id} label={content.name} value={note.title} placeholder={content.untitled} onSave={(title) => change({ title })} />
            </h3>
            <StatusIndicator role="status" size="sm" tone={saving ? "info" : "success"} pulse={saving} className="mt-2 shrink-0 text-fg-muted">
              {saving ? content.saving : content.saved}
            </StatusIndicator>
          </div>
          <RichTextEditor key={note.id} aria-label={content.text} placeholder={content.placeholder} defaultValue={note.html} onValueChange={(html) => change({ html })} />
        </div>
      </div>
    </div>
  );
}
