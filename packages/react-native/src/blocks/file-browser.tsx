import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileManager, type FileItem } from "@/components/ui/file-manager";
import { Text } from "@/components/ui/text";
import { UsageMeter } from "@/components/ui/usage-meter";

/** Example content: replace it with your own. */
const content = {
  title: "Files",
  folder: "New folder",
  storage: "Storage",
  more: "Get more",
  undo: "Undo",
  deleted: (count: number) => (count === 1 ? "1 item deleted" : `${count} items deleted`),
  files: [
    { id: "design", name: "Design", kind: "folder", modified: "Today", modifiedAt: "2026-12-25" },
    { id: "contracts", name: "Contracts", kind: "folder", modified: "Monday", modifiedAt: "2026-12-21" },
    { id: "plan", name: "Plan for spring.txt", kind: "text", size: 18_400, modified: "Today", modifiedAt: "2026-12-25" },
    { id: "budget", name: "Budget 2027.pdf", kind: "pdf", size: 412_000, modified: "Yesterday", modifiedAt: "2026-12-24" },
    { id: "film", name: "Short film.mp4", kind: "video", size: 48_600_000, modified: "12 Dec", modifiedAt: "2026-12-12" },
    { id: "old", name: "Old site.zip", kind: "zip", size: 126_000_000, modified: "3 Nov", modifiedAt: "2026-11-03" },
    { id: "cover", name: "Cover.png", kind: "image", parent: "design", size: 2_300_000, modified: "Yesterday", modifiedAt: "2026-12-24" },
    { id: "voice", name: "How we write.txt", kind: "text", parent: "design", size: 9_100, modified: "9 Dec", modifiedAt: "2026-12-09" },
    {
      id: "harbor",
      name: "Harbor Labs.pdf",
      kind: "pdf",
      parent: "contracts",
      size: 230_000,
      modified: "Monday",
      modifiedAt: "2026-12-21",
    },
  ] as FileItem[],
};
const today = { modified: "Today", modifiedAt: "2026-12-25" };

/** The files of a team: folders, a list or a grid, renaming in place, and a way back after deleting. */
export function FileBrowser() {
  const [files, setFiles] = useState(content.files);
  const [before, setBefore] = useState<FileItem[] | null>(null);
  return (
    <Box w="100%" maxW={960} gap={4}>
      <Box row minH={36} wrap align="center" justify="between" gap={3}>
        <Text variant="h4">{content.title}</Text>
        <Box row align="center" gap={2} shrink aria-live="polite">
          <Text variant="small" color="fgMuted">
            {before && content.deleted(before.length - files.length)}
          </Text>
          {before && (
            <Button
              size="sm"
              variant="ghost"
              onPress={() => {
                setFiles(before);
                setBefore(null);
              }}
            >
              {content.undo}
            </Button>
          )}
        </Box>
      </Box>
      <FileManager
        files={files}
        onRename={(file, name) => setFiles(files.map((one) => (one.id === file.id ? { ...one, name, ...today } : one)))}
        onMove={(ids, folder) => setFiles(files.map((one) => (ids.includes(one.id) ? { ...one, parent: folder ?? undefined } : one)))}
        onNewFolder={(folder) => {
          setBefore(null);
          setFiles([
            ...files,
            { id: `folder-${files.length}`, name: content.folder, kind: "folder", parent: folder ?? undefined, ...today },
          ]);
        }}
        onDelete={(ids) => {
          // A folder takes what is in it along.
          const inside = (file: FileItem): boolean => ids.includes(file.id) || files.some((one) => one.id === file.parent && inside(one));
          setBefore(files);
          setFiles(files.filter((file) => !inside(file)));
        }}
      />
      <Card>
        <UsageMeter
          label={content.storage}
          used={6.4}
          limit={15}
          format={(value) => `${Number(value.toFixed(1))} GB`}
          action={
            <Button size="sm" variant="secondary">
              {content.more}
            </Button>
          }
        />
      </Card>
    </Box>
  );
}
