import { afterRenderEffect, Component, computed, ElementRef, input, linkedSignal, model, output, signal, viewChild } from "@angular/core";
import {
  arrowDownStrokeIcon,
  arrowUpStrokeIcon,
  dotsThreeHorizontalStrokeIcon,
  fileImageStrokeIcon,
  filePdfStrokeIcon,
  fileStrokeIcon,
  fileTextStrokeIcon,
  fileVideoStrokeIcon,
  fileZipStrokeIcon,
  folderAddStrokeIcon,
  folderSolidIcon,
  folderStrokeIcon,
  gridFourStrokeIcon,
  listStrokeIcon,
  magnifyingStrokeIcon,
  pencilSimpleStrokeIcon,
  trashStrokeIcon,
} from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { elementOf, hostElement } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "./breadcrumb";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { Input, InputGroup } from "./input";
import { fieldText, fill } from "./input-utils";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const LABELS = {
  files: "Files",
  path: "Folder path",
  root: "All files",
  search: "Search this folder",
  view: "View",
  list: "List",
  grid: "Grid",
  name: "Name",
  size: "Size",
  modified: "Changed",
  newFolder: "New folder",
  selectAll: "Select all",
  select: "Select {name}",
  actions: "Actions for {name}",
  rename: "Rename",
  renameField: "New name for {name}",
  move: "Move to",
  remove: "Delete",
  selected: "{count} selected",
  clear: "Clear",
  folder: "Folder",
  empty: "This folder is empty",
  notFound: "Nothing found",
};

export type FileKind = "folder" | "text" | "image" | "video" | "pdf" | "zip" | "other";

export type FileItem = {
  id: string;
  name: string;
  kind: FileKind;
  /** The id of the folder it is in. Left out: the top level. */
  parent?: string;
  /** Bytes. */
  size?: number;
  /** When it changed, as people read it: "Yesterday". */
  modified?: string;
  /** The same moment for sorting, such as "2026-12-24". */
  modifiedAt?: string;
  /** A small picture for the grid. */
  thumbnail?: Content;
};

const KINDS: Record<FileKind, [string, string]> = {
  folder: [folderSolidIcon, "text-link"],
  text: [fileTextStrokeIcon, "text-fg-muted"],
  image: [fileImageStrokeIcon, "text-success"],
  video: [fileVideoStrokeIcon, "text-info"],
  pdf: [filePdfStrokeIcon, "text-danger"],
  zip: [fileZipStrokeIcon, "text-warning"],
  other: [fileStrokeIcon, "text-fg-muted"],
};

/** 1234 as "1.2 KB". */
export function formatSize(bytes: number) {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1000 && unit < units.length - 1) {
    size /= 1000;
    unit += 1;
  }
  return `${unit === 0 || size >= 100 ? Math.round(size) : Number(size.toFixed(1))} ${units[unit]}`;
}

type SortKey = "name" | "size" | "modified";

/** The name of a file as a field: Enter or leaving it saves, Escape puts the old name back. */
@Component({
  selector: "[liteFileManagerNameField]",
  host: { "[attr.name]": "null", class: "flex h-7 w-full items-center rounded-sm border border-link bg-bg px-1.5 ring-1 ring-link" },
  template: `
    <input
      #fieldRef
      [attr.aria-label]="label()"
      [value]="name()"
      (blur)="finish($any($event.target).value.trim())"
      (keydown)="onInputKeydown($event)"
      [class]="cn(fieldText, 'text-small')"
    />
  `,
})
class NameField {
  readonly name = input.required<string>();
  readonly label = input.required<string>();
  readonly done = output<string | null>();
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("fieldRef", { read: ElementRef });
  protected readonly field = elementOf(this.fieldRef);
  private doneNow = false;
  protected finish(next: string | null) {
    if (this.doneNow) return;
    this.doneNow = true;
    this.done.emit(next);
  }
  protected onInputKeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === "Enter") this.finish((event.currentTarget as HTMLInputElement).value.trim());
    if (event.key === "Escape") this.finish(null);
  }
  protected readonly cn = cn;
  protected readonly fieldText = fieldText;
  constructor() {
    afterRenderEffect((onCleanup) => {
      // After the menu has closed. The part before the dot is selected, because the end says what kind of file it is.
      const timer = setTimeout(() => {
        const field = this.field();
        field?.focus();
        const dot = this.name().lastIndexOf(".");
        field?.setSelectionRange(0, dot > 0 ? dot : this.name().length);
      });
      onCleanup(() => clearTimeout(timer));
    });
  }
}

/** Files and folders people look through, open and put in order, as a list or as a grid. */
@Component({
  selector: "[liteFileManager]",
  imports: [
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
    Button,
    Checkbox,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    Icon,
    IconButton,
    Input,
    InputGroup,
    NameField,
    Portal,
    Render,
    ToggleGroup,
    ToggleGroupItem,
  ],
  host: {
    "data-slot": "file-manager",
    "[attr.aria-label]": "ariaLabel() ?? l().files",
    "[attr.tabindex]": "tabindex() ?? -1",
    "[class]": "classes()",
  },
  template: `
    <div class="flex flex-col gap-3 border-b border-line p-3">
      <nav liteBreadcrumb [aria-label]="l().path">
        <ol liteBreadcrumbList>
          @for (step of [null, ...path()]; track step?.id ?? 'root'; let i = $index) {
            @if (i > 0) {
              <li liteBreadcrumbSeparator></li>
            }
            <li liteBreadcrumbItem>
              @if (i === path().length) {
                <span liteBreadcrumbPage>{{ step?.name ?? l().root }}</span>
              } @else {
                <button type="button" (click)="go(step?.id ?? null)" class="cursor-pointer rounded-sm transition-colors hover:text-fg">
                  {{ step?.name ?? l().root }}
                </button>
              }
            </li>
          }
        </ol>
      </nav>
      <div class="flex items-center gap-2">
        <ng-template #leadingIconContent> <svg [liteIcon]="magnifyingStrokeIcon"></svg> </ng-template>
        <div liteInputGroup [leadingIcon]="leadingIconContent" size="sm" class="min-w-0 flex-1">
          <input liteInput [(value)]="query" size="sm" type="search" [aria-label]="l().search" [attr.placeholder]="l().search" />
        </div>
        @if (onNewFolder()) {
          <button
            liteButton
            size="sm"
            variant="secondary"
            [aria-label]="l().newFolder"
            (click)="onNewFolder()?.(folder())"
            class="px-2 @min-[36rem]:px-3"
          >
            <svg [liteIcon]="folderAddStrokeIcon"></svg>
            <span class="hidden @min-[36rem]:inline">{{ l().newFolder }}</span>
          </button>
        }
        <div
          liteToggleGroup
          type="single"
          size="sm"
          [aria-label]="l().view"
          [value]="view()"
          (valueChange)="$event ? view.set($any($event)) : null"
        >
          <button liteToggleGroupItem value="list" [aria-label]="l().list">
            <svg [liteIcon]="listStrokeIcon"></svg>
          </button>
          <button liteToggleGroupItem value="grid" [aria-label]="l().grid">
            <svg [liteIcon]="gridFourStrokeIcon"></svg>
          </button>
        </div>
      </div>
    </div>
    @if (chosen().length > 0) {
      <div class="flex h-11 animate-fade-in items-center gap-2 border-b border-line bg-primary-subtle px-3">
        <span role="status" class="mr-auto text-small font-medium text-fg">{{ fill(l().selected, { count: chosen().length }) }}</span>
        @if (canMove(chosen())) {
          <ng-container liteDropdownMenu [modal]="false">
            <button liteDropdownMenuTrigger liteButton size="sm" variant="ghost">{{ l().move }}</button>
            <div *litePortal liteDropdownMenuContent align="end" class="max-h-80 overflow-y-auto">
              <div liteDropdownMenuLabel>{{ l().move }}</div>
              @if (folder() !== null) {
                <div liteDropdownMenuItem (select)="onMove()?.(chosen(), null)">
                  <svg [liteIcon]="folderStrokeIcon"></svg>{{ l().root }}
                </div>
              }
              @for (target of targets(chosen()); track target.id) {
                <div liteDropdownMenuItem (select)="onMove()?.(chosen(), target.id)">
                  <svg [liteIcon]="folderStrokeIcon"></svg>{{ target.name }}
                </div>
              }
            </div>
          </ng-container>
        }
        @if (onDelete()) {
          <button liteButton size="sm" variant="ghost" (click)="onDelete()?.(chosen())" class="text-danger">{{ l().remove }}</button>
        }
        <button liteButton size="sm" variant="ghost" (click)="picked.set([])">{{ l().clear }}</button>
      </div>
    }
    @if (shown().length === 0) {
      <div class="flex flex-col items-center gap-2 px-4 py-14 text-center text-small text-fg-muted">
        <svg [liteIcon]="folderStrokeIcon" class="size-6"></svg>
        <p role="status">{{ words() ? l().notFound : l().empty }}</p>
      </div>
    } @else if (view() === "list") {
      <table class="w-full table-fixed border-collapse text-small text-fg">
        <thead class="border-b border-line bg-surface">
          <tr>
            <th class="w-10 pl-3 text-left">
              <span class="flex">
                <button
                  liteCheckbox
                  size="sm"
                  [aria-label]="l().selectAll"
                  [checked]="chosen().length === shown().length ? true : chosen().length > 0 ? 'indeterminate' : false"
                  (checkedChange)="picked.set($event === true ? shown().map((file) => file.id) : [])"
                ></button>
              </span>
            </th>
            <th
              scope="col"
              [attr.aria-sort]="sort().key === 'name' ? (sort().down ? 'descending' : 'ascending') : 'none'"
              class="h-9 px-2 text-left text-caption font-medium text-fg-muted"
            >
              <button
                type="button"
                (click)="sort.set({ key: 'name', down: sort().key === 'name' && !sort().down })"
                class="inline-flex cursor-pointer items-center gap-1 rounded-sm transition-colors hover:text-fg"
              >
                {{ l()["name"]
                }}<svg
                  [liteIcon]="sort().down ? arrowDownStrokeIcon : arrowUpStrokeIcon"
                  [class]="cn('size-3', !(sort().key === 'name') && 'invisible')"
                ></svg>
              </button>
            </th>
            <th
              scope="col"
              [attr.aria-sort]="sort().key === 'size' ? (sort().down ? 'descending' : 'ascending') : 'none'"
              [class]="cn('h-9 px-2 text-left text-caption font-medium text-fg-muted', 'hidden w-24 @min-[32rem]:table-cell')"
            >
              <button
                type="button"
                (click)="sort.set({ key: 'size', down: sort().key === 'size' && !sort().down })"
                class="inline-flex cursor-pointer items-center gap-1 rounded-sm transition-colors hover:text-fg"
              >
                {{ l()["size"]
                }}<svg
                  [liteIcon]="sort().down ? arrowDownStrokeIcon : arrowUpStrokeIcon"
                  [class]="cn('size-3', !(sort().key === 'size') && 'invisible')"
                ></svg>
              </button>
            </th>
            <th
              scope="col"
              [attr.aria-sort]="sort().key === 'modified' ? (sort().down ? 'descending' : 'ascending') : 'none'"
              [class]="cn('h-9 px-2 text-left text-caption font-medium text-fg-muted', 'hidden w-32 @min-[32rem]:table-cell')"
            >
              <button
                type="button"
                (click)="sort.set({ key: 'modified', down: sort().key === 'modified' && !sort().down })"
                class="inline-flex cursor-pointer items-center gap-1 rounded-sm transition-colors hover:text-fg"
              >
                {{ l()["modified"]
                }}<svg
                  [liteIcon]="sort().down ? arrowDownStrokeIcon : arrowUpStrokeIcon"
                  [class]="cn('size-3', !(sort().key === 'modified') && 'invisible')"
                ></svg>
              </button>
            </th>
            <td class="w-12"></td>
          </tr>
        </thead>
        <tbody>
          @for (file of shown(); track file.id) {
            <tr
              [class]="
                cn('border-b border-line transition-colors last:border-b-0', chosen().includes(file.id) ? 'bg-muted' : 'hover:bg-surface')
              "
            >
              <td class="h-12 pl-3">
                <span class="flex">
                  <button
                    liteCheckbox
                    size="sm"
                    [aria-label]="fill(l().select, { name: file.name })"
                    [checked]="chosen().includes(file.id)"
                    (checkedChange)="pick(file.id, $event === true)"
                  ></button>
                </span>
              </td>
              <td class="px-2">
                <span class="flex min-w-0 items-center gap-2.5">
                  <svg [liteIcon]="KINDS[file.kind][0]" [class]="cn('size-5 shrink-0', KINDS[file.kind][1])"></svg>
                  <span class="flex min-w-0 flex-1 flex-col items-start">
                    @if (renaming() === file.id) {
                      <span
                        liteFileManagerNameField
                        [name]="file.name"
                        [label]="fill(l().renameField, { name: file.name })"
                        (done)="onNameFieldDone($event, file)"
                      ></span>
                    } @else {
                      <button
                        type="button"
                        (click)="open(file)"
                        [attr.title]="file.name"
                        class="max-w-full cursor-pointer truncate rounded-sm text-left text-small font-medium text-fg hover:underline"
                      >
                        {{ file.name }}
                        @if (file.kind === "folder") {
                          <span class="sr-only">, {{ l().folder }}</span>
                        }
                      </button>
                    }
                    <span class="text-caption text-fg-muted @min-[32rem]:hidden">{{
                      [file.size !== undefined && formatSize(file.size), file.modified].filter(Boolean).join(" · ")
                    }}</span>
                  </span>
                </span>
              </td>
              <td class="hidden px-2 text-fg-muted tabular-nums @min-[32rem]:table-cell">
                {{ file.size === undefined ? "—" : formatSize(file.size) }}
              </td>
              <td class="hidden truncate px-2 text-fg-muted @min-[32rem]:table-cell">{{ file.modified ?? "—" }}</td>
              <td class="pr-2 text-right">
                @if (onRename() || onDelete() || onMove()) {
                  <ng-container liteDropdownMenu [modal]="false">
                    <button
                      liteDropdownMenuTrigger
                      liteIconButton
                      size="sm"
                      [aria-label]="fill(l().actions, { name: file.name })"
                      class="text-fg-muted"
                    >
                      <svg [liteIcon]="dotsThreeHorizontalStrokeIcon"></svg>
                    </button>
                    <!-- The name field takes the focus instead of the menu button. -->
                    <div
                      *litePortal
                      liteDropdownMenuContent
                      align="end"
                      class="max-h-80 min-w-44 overflow-y-auto"
                      (closeAutoFocus)="renaming() ? $event.preventDefault() : null"
                    >
                      @if (onRename()) {
                        <div liteDropdownMenuItem (select)="renaming.set(file.id)">
                          <svg [liteIcon]="pencilSimpleStrokeIcon"></svg>{{ l().rename }}
                        </div>
                      }
                      @if (canMove([file.id])) {
                        <div liteDropdownMenuLabel>{{ l().move }}</div>
                        @if (folder() !== null) {
                          <div liteDropdownMenuItem (select)="onMove()?.([file.id], null)">
                            <svg [liteIcon]="folderStrokeIcon"></svg>{{ l().root }}
                          </div>
                        }
                        @for (target of targets([file.id]); track target.id) {
                          <div liteDropdownMenuItem (select)="onMove()?.([file.id], target.id)">
                            <svg [liteIcon]="folderStrokeIcon"></svg>{{ target.name }}
                          </div>
                        }
                      }
                      @if (onDelete()) {
                        <div liteDropdownMenuSeparator></div>
                        <div liteDropdownMenuItem tone="danger" (select)="onDelete()?.([file.id])">
                          <svg [liteIcon]="trashStrokeIcon"></svg>{{ l().remove }}
                        </div>
                      }
                    </div>
                  </ng-container>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    } @else {
      <ul role="list" class="grid grid-cols-2 gap-3 p-3 @min-[32rem]:grid-cols-3 @min-[44rem]:grid-cols-4">
        @for (file of shown(); track file.id) {
          <li
            [class]="
              cn(
                'group/file relative flex min-w-0 flex-col rounded-md border transition-colors',
                chosen().includes(file.id) ? 'border-primary bg-primary-subtle' : 'border-line hover:border-line-strong'
              )
            "
          >
            <span
              aria-hidden="true"
              (click)="open(file)"
              class="flex h-24 cursor-pointer items-center justify-center overflow-hidden rounded-t-md bg-surface [&_img]:size-full [&_img]:object-cover"
            >
              @if (file.thumbnail) {
                <ng-container *liteRender="file.thumbnail; let text">{{ text }}</ng-container>
              } @else {
                <svg [liteIcon]="KINDS[file.kind][0]" [class]="cn('size-9', KINDS[file.kind][1])"></svg>
              }
            </span>
            <button
              liteCheckbox
              size="sm"
              [aria-label]="fill(l().select, { name: file.name })"
              [checked]="chosen().includes(file.id)"
              (checkedChange)="pick(file.id, $event === true)"
              class="absolute top-2 left-2 bg-bg"
            ></button>
            <span class="flex min-w-0 items-center gap-1 py-1 pr-1 pl-3">
              <span class="flex min-w-0 flex-1 flex-col items-start">
                @if (renaming() === file.id) {
                  <span
                    liteFileManagerNameField
                    [name]="file.name"
                    [label]="fill(l().renameField, { name: file.name })"
                    (done)="onNameFieldDone($event, file)"
                  ></span>
                } @else {
                  <button
                    type="button"
                    (click)="open(file)"
                    [attr.title]="file.name"
                    class="max-w-full cursor-pointer truncate rounded-sm text-left text-small font-medium text-fg hover:underline"
                  >
                    {{ file.name }}
                    @if (file.kind === "folder") {
                      <span class="sr-only">, {{ l().folder }}</span>
                    }
                  </button>
                }
                <span class="max-w-full truncate text-caption text-fg-muted">{{
                  file.size !== undefined ? formatSize(file.size) : (file.modified ?? l().folder)
                }}</span>
              </span>
              @if (onRename() || onDelete() || onMove()) {
                <ng-container liteDropdownMenu [modal]="false">
                  <button
                    liteDropdownMenuTrigger
                    liteIconButton
                    size="sm"
                    [aria-label]="fill(l().actions, { name: file.name })"
                    class="text-fg-muted"
                  >
                    <svg [liteIcon]="dotsThreeHorizontalStrokeIcon"></svg>
                  </button>
                  <!-- The name field takes the focus instead of the menu button. -->
                  <div
                    *litePortal
                    liteDropdownMenuContent
                    align="end"
                    class="max-h-80 min-w-44 overflow-y-auto"
                    (closeAutoFocus)="renaming() ? $event.preventDefault() : null"
                  >
                    @if (onRename()) {
                      <div liteDropdownMenuItem (select)="renaming.set(file.id)">
                        <svg [liteIcon]="pencilSimpleStrokeIcon"></svg>{{ l().rename }}
                      </div>
                    }
                    @if (canMove([file.id])) {
                      <div liteDropdownMenuLabel>{{ l().move }}</div>
                      @if (folder() !== null) {
                        <div liteDropdownMenuItem (select)="onMove()?.([file.id], null)">
                          <svg [liteIcon]="folderStrokeIcon"></svg>{{ l().root }}
                        </div>
                      }
                      @for (target of targets([file.id]); track target.id) {
                        <div liteDropdownMenuItem (select)="onMove()?.([file.id], target.id)">
                          <svg [liteIcon]="folderStrokeIcon"></svg>{{ target.name }}
                        </div>
                      }
                    }
                    @if (onDelete()) {
                      <div liteDropdownMenuSeparator></div>
                      <div liteDropdownMenuItem tone="danger" (select)="onDelete()?.([file.id])">
                        <svg [liteIcon]="trashStrokeIcon"></svg>{{ l().remove }}
                      </div>
                    }
                  </div>
                </ng-container>
              }
            </span>
          </li>
        }
      </ul>
    }
  `,
})
export class FileManager {
  /** Every file and folder, in one flat list. */
  readonly files = input.required<FileItem[]>();
  /** The folder in view, by id. `null` is the top level. */
  readonly folder = model<string | null>(null);
  readonly defaultView = input<"list" | "grid">("list");
  /** Each of these adds its action. Change `files` in it. */
  readonly onRename = input<((file: FileItem, name: string) => void) | undefined>();
  readonly onMove = input<((ids: string[], folder: string | null) => void) | undefined>();
  readonly onDelete = input<((ids: string[]) => void) | undefined>();
  readonly onNewFolder = input<((folder: string | null) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  /** A file was opened. Folders open by themselves. */
  readonly opened = output<FileItem>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly view = linkedSignal<"grid" | "list">(() => this.defaultView());
  protected readonly query = signal("");
  protected readonly sort = signal<{ key: SortKey; down: boolean }>({ key: "name", down: false });
  protected readonly picked = signal<string[]>([]);
  protected readonly renaming = signal<string | null>(null);
  private readonly root = hostElement<HTMLElement>();
  protected readonly path = computed(() => {
    const above: FileItem[] = [];
    const find = (id?: string | null) => this.files().find((file) => file.id === id);
    for (let at = find(this.folder()); at && !above.includes(at); at = find(at.parent)) above.unshift(at);
    return above;
  });
  protected readonly words = computed(() => this.query().trim().toLowerCase());
  protected compare(a: FileItem, b: FileItem) {
    if (this.sort().key === "size") return (a.size ?? 0) - (b.size ?? 0);
    if (this.sort().key === "modified") return (a.modifiedAt ?? "").localeCompare(b.modifiedAt ?? "");
    return a.name.localeCompare(b.name, undefined, { numeric: true });
  }
  protected readonly shown = computed(() =>
    this.files()
      .filter((file) => (file.parent ?? null) === this.folder() && file.name.toLowerCase().includes(this.words()))
      .sort((a, b) => Number(b.kind === "folder") - Number(a.kind === "folder") || this.compare(a, b) * (this.sort().down ? -1 : 1)),
  );
  // Files that left the folder (moved, deleted) also leave the selection.
  protected readonly chosen = computed(() => this.picked().filter((id) => this.shown().some((file) => file.id === id)));
  protected go(next: string | null) {
    this.folder.set(next);
    this.picked.set([]);
    this.query.set("");
    // The pressed folder is gone: the focus goes to the files, not to the top of the page.
    this.root?.focus({ preventScroll: true });
  }
  protected open(file: FileItem) {
    return file.kind === "folder" ? this.go(file.id) : this.opened.emit(file);
  }
  protected pick(id: string, on: boolean) {
    this.picked.set(on ? [...this.chosen(), id] : this.chosen().filter((other) => other !== id));
  }
  /** Folders these can go to: not the one they are in, and not inside themselves. */
  protected targets(ids: string[]) {
    const inside = (file: FileItem | undefined): boolean =>
      file !== undefined && (ids.includes(file.id) || inside(this.files().find((other) => other.id === file.parent)));
    return this.files().filter((file) => file.kind === "folder" && file.id !== this.folder() && !inside(file));
  }
  protected canMove(ids: string[]) {
    return this.onMove() !== undefined && (this.folder() !== null || this.targets(ids).length > 0);
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left outline-none", this.userClass()),
  );
  protected onNameFieldDone(next: string | null, file: FileItem) {
    this.renaming.set(null);
    if (next && next !== file.name) this.onRename()?.(file, next);
  }
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly folderAddStrokeIcon = folderAddStrokeIcon;
  protected readonly listStrokeIcon = listStrokeIcon;
  protected readonly gridFourStrokeIcon = gridFourStrokeIcon;
  protected readonly fill = fill;
  protected readonly folderStrokeIcon = folderStrokeIcon;
  protected readonly cn = cn;
  protected readonly arrowDownStrokeIcon = arrowDownStrokeIcon;
  protected readonly arrowUpStrokeIcon = arrowUpStrokeIcon;
  protected readonly KINDS = KINDS;
  protected readonly formatSize = formatSize;
  protected readonly Boolean = Boolean;
  protected readonly dotsThreeHorizontalStrokeIcon = dotsThreeHorizontalStrokeIcon;
  protected readonly pencilSimpleStrokeIcon = pencilSimpleStrokeIcon;
  protected readonly trashStrokeIcon = trashStrokeIcon;
}
