import { Component, signal } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { type FileItem, FileManager } from "@/components/ui/file-manager";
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
@Component({
  selector: "app-file-browser",
  imports: [Button, Card, FileManager, UsageMeter],
  host: { class: "contents" },
  template: `
    @let before = this.before();
    <div class="flex w-full max-w-240 flex-col gap-4">
      <div class="flex min-h-9 flex-wrap items-center justify-between gap-3">
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p role="status" class="flex items-center gap-2 text-small text-fg-muted">
          @if (before) {
            {{ content.deleted(before.length - files().length) }}
          }
          @if (before) {
            <button liteButton size="sm" variant="ghost" (click)="onButtonClick()">{{ content.undo }}</button>
          }
        </p>
      </div>
      <section
        liteFileManager
        [files]="files()"
        [onRename]="onFileManagerRename"
        [onMove]="onFileManagerMove"
        [onNewFolder]="onFileManagerNewFolder"
        [onDelete]="onFileManagerDelete"
      ></section>
      <div liteCard>
        <div
          liteUsageMeter
          [label]="content.storage"
          [used]="6.4"
          [limit]="15"
          [format]="(value) => Number(value.toFixed(1)) + ' GB'"
          [action]="actionContent"
        >
          <ng-template #actionContent>
            <button liteButton size="sm" variant="secondary">{{ content.more }}</button>
          </ng-template>
        </div>
      </div>
    </div>
  `,
})
export class FileBrowser {
  protected readonly files = signal(content.files);
  protected readonly before = signal<FileItem[] | null>(null);
  protected onButtonClick() {
    const before = this.before();
    if (before) this.files.set(before);
    this.before.set(null);
  }
  protected readonly onFileManagerRename = (file: FileItem, name: string) => {
    this.files.set(this.files().map((one) => (one.id === file.id ? { ...one, name, ...today } : one)));
  };
  protected readonly onFileManagerMove = (ids: string[], folder: string | null) => {
    this.files.set(this.files().map((one) => (ids.includes(one.id) ? { ...one, parent: folder ?? undefined } : one)));
  };
  protected readonly onFileManagerNewFolder = (folder: string | null) => {
    this.before.set(null);
    this.files.set([
      ...this.files(),
      { id: `folder-${this.files().length}`, name: content.folder, kind: "folder", parent: folder ?? undefined, ...today },
    ]);
  };
  protected readonly onFileManagerDelete = (ids: string[]) => {
    // A folder takes what is in it along.
    const inside = (file: FileItem): boolean => ids.includes(file.id) || this.files().some((one) => one.id === file.parent && inside(one));
    this.before.set(this.files());
    this.files.set(this.files().filter((file) => !inside(file)));
  };
  protected readonly content = content;
  protected readonly Number = Number;
}
