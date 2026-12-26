import { PlusStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { InlineEdit } from "@/components/ui/inline-edit";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { Text } from "@/components/ui/text";
import { TreeView, type TreeViewItem } from "@/components/ui/tree-view";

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
    <Box w="100%">
      <Box radius="card" border bg="bg" style={{ overflow: "hidden" }}>
        <Box gap={2} borderBottom bg="surface" p={3}>
          <Box px={2}>
            <Text variant="small" weight="semibold">
              {content.notes}
            </Text>
          </Box>
          <TreeView
            aria-label={content.notes}
            items={tree}
            value={open}
            defaultExpanded={content.folders.map((folder) => folder.id)}
            onValueChange={(id) => notes.some((one) => one.id === id) && setOpen(id)}
          />
          <Button
            self="start"
            size="sm"
            variant="ghost"
            onPress={() => {
              const id = `note-${notes.length}`;
              setNotes([...notes, { id, folder: "own", title: "", html: "" }]);
              setOpen(id);
            }}
          >
            <PlusStrokeIcon />
            {content.add}
          </Button>
        </Box>
        <Box shrink gap={3} p={4}>
          <Box row align="start" justify="between" gap={3}>
            <Box flex>
              <InlineEdit
                key={note.id}
                label={content.name}
                value={note.title}
                placeholder={content.untitled}
                onSave={(title) => change({ title })}
              />
            </Box>
            <StatusIndicator mt={2} color="fgMuted" aria-live="polite" size="sm" tone={saving ? "info" : "success"} pulse={saving}>
              {saving ? content.saving : content.saved}
            </StatusIndicator>
          </Box>
          <RichTextEditor
            key={note.id}
            aria-label={content.text}
            placeholder={content.placeholder}
            defaultValue={note.html}
            onValueChange={(html) => change({ html })}
          />
        </Box>
      </Box>
    </Box>
  );
}
