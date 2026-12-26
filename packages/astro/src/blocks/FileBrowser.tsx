/** @jsxImportSource preact */
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Card } from "@/components/ui/card/preact";
import type { FileItem } from "@/components/ui/file-manager/file-manager";
import { FileManager } from "@/components/ui/file-manager/preact";
import { UsageMeter } from "@/components/ui/usage-meter/preact";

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
    { id: "harbor", name: "Harbor Labs.pdf", kind: "pdf", parent: "contracts", size: 230_000, modified: "Monday", modifiedAt: "2026-12-21" },
  ] as FileItem[],
};
const today = { modified: "Today", modifiedAt: "2026-12-25" };
/** The files of a team: folders, a list or a grid, renaming in place, and a way back after deleting. */
export function FileBrowser() {
  const [files, setFiles] = useState(content.files);
  const [before, setBefore] = useState<FileItem[] | null>(null);
  return (
    <div className="flex w-full max-w-240 flex-col gap-4">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <h2 className="text-h4 font-semibold">{content.title}</h2>
        <p role="status" className="flex items-center gap-2 text-small text-fg-muted">
          {before && content.deleted(before.length - files.length)}
          {before && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setFiles(before);
                setBefore(null);
              }}
            >
              {content.undo}
            </Button>
          )}
        </p>
      </div>
      <FileManager
        files={files}
        onRename={(file, name) => setFiles(files.map((one) => (one.id === file.id ? { ...one, name, ...today } : one)))}
        onMove={(ids, folder) => setFiles(files.map((one) => (ids.includes(one.id) ? { ...one, parent: folder ?? undefined } : one)))}
        onNewFolder={(folder) => {
          setBefore(null);
          setFiles([...files, { id: `folder-${files.length}`, name: content.folder, kind: "folder", parent: folder ?? undefined, ...today }]);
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
    </div>
  );
}
