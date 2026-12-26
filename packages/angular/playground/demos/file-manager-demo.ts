import { Component, signal } from "@angular/core";
import { type FileItem, FileManager } from "@/components/ui/file-manager";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-file-manager-demo",
  imports: [FileManager],
  host: { class: "contents" },
  template: `
    <section
      liteFileManager
      [files]="files()"
      [onRename]="onFileManagerRename"
      [onMove]="onFileManagerMove"
      [onDelete]="(event) => files.set(files().filter((file) => !inside(file, event)))"
      [onNewFolder]="onFileManagerNewFolder"
    ></section>
  `,
})
export class FileManagerDemo {
  protected readonly files = signal<FileItem[]>(c.files.files);
  protected inside(file: FileItem, ids: string[]): boolean {
    const parent = this.files().find((other) => other.id === file.parent);
    return ids.includes(file.id) || (parent !== undefined && this.inside(parent, ids));
  }
  protected readonly onFileManagerRename = (file: FileItem, name: string) => {
    this.files.set(this.files().map((other) => (other.id === file.id ? { ...other, name } : other)));
  };
  protected readonly onFileManagerMove = (ids: string[], folder: string | null) => {
    this.files.set(this.files().map((file) => (ids.includes(file.id) ? { ...file, parent: folder ?? undefined } : file)));
  };
  protected readonly onFileManagerNewFolder = (folder: string | null) => {
    const count = this.files().filter((file) => file.name.startsWith(c.files.folder)).length;
    this.files.set([
      ...this.files(),
      {
        id: `folder-${this.files().length}-${count}`,
        name: count ? `${c.files.folder} ${count + 1}` : c.files.folder,
        kind: "folder",
        parent: folder ?? undefined,
      },
    ]);
  };
}
