"use client";

import {
  ArrowDownStrokeIcon,
  ArrowUpStrokeIcon,
  DotsThreeHorizontalStrokeIcon,
  FileImageStrokeIcon,
  FilePdfStrokeIcon,
  FileStrokeIcon,
  FileTextStrokeIcon,
  FileVideoStrokeIcon,
  FileZipStrokeIcon,
  FolderAddStrokeIcon,
  FolderSolidIcon,
  FolderStrokeIcon,
  GridFourStrokeIcon,
  ListStrokeIcon,
  MagnifyingStrokeIcon,
  PencilSimpleStrokeIcon,
  TrashStrokeIcon,
} from "@liteds/icons-react";
import { Fragment, useEffect, useRef, useState, type ComponentProps, type ComponentType, type ReactNode, type SVGProps } from "react";
import { cn } from "@/lib/cn";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "./breadcrumb";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { fieldText, fill, useControlled } from "./input-utils";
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
  thumbnail?: ReactNode;
};

export type FileManagerProps = Omit<ComponentProps<"section">, "children"> & {
  /** Every file and folder, in one flat list. */
  files: FileItem[];
  /** The folder in view, by id. `null` is the top level. */
  folder?: string | null;
  defaultFolder?: string | null;
  onFolderChange?: (folder: string | null) => void;
  defaultView?: "list" | "grid";
  /** A file was opened. Folders open by themselves. */
  onOpen?: (file: FileItem) => void;
  /** Each of these adds its action. Change `files` in it. */
  onRename?: (file: FileItem, name: string) => void;
  onMove?: (ids: string[], folder: string | null) => void;
  onDelete?: (ids: string[]) => void;
  onNewFolder?: (folder: string | null) => void;
  labels?: Partial<typeof LABELS>;
};

type Icon = ComponentType<SVGProps<SVGSVGElement>>;
const KINDS: Record<FileKind, [Icon, string]> = {
  folder: [FolderSolidIcon, "text-link"],
  text: [FileTextStrokeIcon, "text-fg-muted"],
  image: [FileImageStrokeIcon, "text-success"],
  video: [FileVideoStrokeIcon, "text-info"],
  pdf: [FilePdfStrokeIcon, "text-danger"],
  zip: [FileZipStrokeIcon, "text-warning"],
  other: [FileStrokeIcon, "text-fg-muted"],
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

/** Files and folders people look through, open and put in order, as a list or as a grid. */
export function FileManager({
  files,
  folder: folderProp,
  defaultFolder = null,
  onFolderChange,
  defaultView = "list",
  onOpen,
  onRename,
  onMove,
  onDelete,
  onNewFolder,
  labels,
  className,
  ...props
}: FileManagerProps) {
  const l = { ...LABELS, ...labels };
  const [folder, setFolder] = useControlled<string | null>(folderProp, defaultFolder, onFolderChange);
  const [view, setView] = useState(defaultView);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; down: boolean }>({ key: "name", down: false });
  const [picked, setPicked] = useState<string[]>([]);
  const [renaming, setRenaming] = useState<string | null>(null);
  const root = useRef<HTMLElement>(null);

  const path: FileItem[] = [];
  for (let at = files.find((file) => file.id === folder); at && !path.includes(at); at = files.find((file) => file.id === at?.parent)) path.unshift(at);
  const words = query.trim().toLowerCase();
  const compare = (a: FileItem, b: FileItem) => {
    if (sort.key === "size") return (a.size ?? 0) - (b.size ?? 0);
    if (sort.key === "modified") return (a.modifiedAt ?? "").localeCompare(b.modifiedAt ?? "");
    return a.name.localeCompare(b.name, undefined, { numeric: true });
  };
  const shown = files
    .filter((file) => (file.parent ?? null) === folder && file.name.toLowerCase().includes(words))
    .sort((a, b) => Number(b.kind === "folder") - Number(a.kind === "folder") || compare(a, b) * (sort.down ? -1 : 1));
  // Files that left the folder (moved, deleted) also leave the selection.
  const chosen = picked.filter((id) => shown.some((file) => file.id === id));

  const go = (next: string | null) => {
    setFolder(next);
    setPicked([]);
    setQuery("");
    // The pressed folder is gone: the focus goes to the files, not to the top of the page.
    root.current?.focus({ preventScroll: true });
  };
  const open = (file: FileItem) => (file.kind === "folder" ? go(file.id) : onOpen?.(file));
  const pick = (id: string, on: boolean) => setPicked(on ? [...chosen, id] : chosen.filter((other) => other !== id));

  /** Folders these can go to: not the one they are in, and not inside themselves. */
  const targets = (ids: string[]) => {
    const inside = (file: FileItem | undefined): boolean => file !== undefined && (ids.includes(file.id) || inside(files.find((other) => other.id === file.parent)));
    return files.filter((file) => file.kind === "folder" && file.id !== folder && !inside(file));
  };
  const moveItems = (ids: string[]) => (
    <>
      <DropdownMenuLabel>{l.move}</DropdownMenuLabel>
      {folder !== null && (
        <DropdownMenuItem onSelect={() => onMove?.(ids, null)}>
          <FolderStrokeIcon aria-hidden="true" />
          {l.root}
        </DropdownMenuItem>
      )}
      {targets(ids).map((target) => (
        <DropdownMenuItem key={target.id} onSelect={() => onMove?.(ids, target.id)}>
          <FolderStrokeIcon aria-hidden="true" />
          {target.name}
        </DropdownMenuItem>
      ))}
    </>
  );
  const canMove = (ids: string[]) => onMove !== undefined && (folder !== null || targets(ids).length > 0);

  const menu = (file: FileItem, className?: string) =>
    (onRename || onDelete || onMove) && (
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <IconButton size="sm" aria-label={fill(l.actions, { name: file.name })} className={cn("text-fg-muted", className)}>
            <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="max-h-80 min-w-44 overflow-y-auto"
          // The name field takes the focus instead of the menu button.
          onCloseAutoFocus={(event) => renaming && event.preventDefault()}
        >
          {onRename && (
            <DropdownMenuItem onSelect={() => setRenaming(file.id)}>
              <PencilSimpleStrokeIcon aria-hidden="true" />
              {l.rename}
            </DropdownMenuItem>
          )}
          {canMove([file.id]) && moveItems([file.id])}
          {onDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem tone="danger" onSelect={() => onDelete([file.id])}>
                <TrashStrokeIcon aria-hidden="true" />
                {l.remove}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  const name = (file: FileItem, className?: string) =>
    renaming === file.id ? (
      <NameField
        name={file.name}
        label={fill(l.renameField, { name: file.name })}
        onDone={(next) => {
          setRenaming(null);
          if (next && next !== file.name) onRename?.(file, next);
        }}
      />
    ) : (
      <button type="button" onClick={() => open(file)} title={file.name} className={cn("max-w-full cursor-pointer truncate rounded-sm text-left text-small font-medium text-fg hover:underline", className)}>
        {file.name}
        {file.kind === "folder" && <span className="sr-only">, {l.folder}</span>}
      </button>
    );
  const check = (file: FileItem, className?: string) => (
    <Checkbox size="sm" aria-label={fill(l.select, { name: file.name })} checked={chosen.includes(file.id)} onCheckedChange={(on) => pick(file.id, on === true)} className={className} />
  );
  const heading = (key: SortKey, className?: string) => {
    const active = sort.key === key;
    const SortIcon = sort.down ? ArrowDownStrokeIcon : ArrowUpStrokeIcon;
    return (
      <th scope="col" aria-sort={active ? (sort.down ? "descending" : "ascending") : "none"} className={cn("h-9 px-2 text-left text-caption font-medium text-fg-muted", className)}>
        <button type="button" onClick={() => setSort({ key, down: active && !sort.down })} className="inline-flex cursor-pointer items-center gap-1 rounded-sm transition-colors hover:text-fg">
          {l[key]}
          <SortIcon aria-hidden="true" className={cn("size-3", !active && "invisible")} />
        </button>
      </th>
    );
  };

  return (
    <section
      ref={root}
      data-slot="file-manager"
      aria-label={l.files}
      tabIndex={-1}
      className={cn("@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left outline-none", className)}
      {...props}
    >
      <div className="flex flex-col gap-3 border-b border-line p-3">
        <Breadcrumb aria-label={l.path}>
          <BreadcrumbList>
            {[null, ...path].map((step, i) => (
              <Fragment key={step?.id ?? "root"}>
                {i > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {i === path.length ? (
                    <BreadcrumbPage>{step?.name ?? l.root}</BreadcrumbPage>
                  ) : (
                    <button type="button" onClick={() => go(step?.id ?? null)} className="cursor-pointer rounded-sm transition-colors hover:text-fg">
                      {step?.name ?? l.root}
                    </button>
                  )}
                </BreadcrumbItem>
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex items-center gap-2">
          <Input
            size="sm"
            type="search"
            aria-label={l.search}
            placeholder={l.search}
            leadingIcon={<MagnifyingStrokeIcon />}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1"
          />
          {onNewFolder && (
            <Button size="sm" variant="secondary" aria-label={l.newFolder} onClick={() => onNewFolder(folder)} className="px-2 @min-[36rem]:px-3">
              <FolderAddStrokeIcon aria-hidden="true" />
              <span className="hidden @min-[36rem]:inline">{l.newFolder}</span>
            </Button>
          )}
          <ToggleGroup type="single" size="sm" aria-label={l.view} value={view} onValueChange={(next) => next && setView(next as "list" | "grid")}>
            <ToggleGroupItem value="list" aria-label={l.list}>
              <ListStrokeIcon aria-hidden="true" />
            </ToggleGroupItem>
            <ToggleGroupItem value="grid" aria-label={l.grid}>
              <GridFourStrokeIcon aria-hidden="true" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
      {chosen.length > 0 && (
        <div className="flex h-11 animate-fade-in items-center gap-2 border-b border-line bg-primary-subtle px-3">
          <span role="status" className="mr-auto text-small font-medium text-fg">
            {fill(l.selected, { count: chosen.length })}
          </span>
          {canMove(chosen) && (
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost">
                  {l.move}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-80 overflow-y-auto">
                {moveItems(chosen)}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {onDelete && (
            <Button size="sm" variant="ghost" onClick={() => onDelete(chosen)} className="text-danger">
              {l.remove}
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setPicked([])}>
            {l.clear}
          </Button>
        </div>
      )}
      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-4 py-14 text-center text-small text-fg-muted">
          <FolderStrokeIcon aria-hidden="true" className="size-6" />
          <p role="status">{words ? l.notFound : l.empty}</p>
        </div>
      ) : view === "list" ? (
        <table className="w-full table-fixed border-collapse text-small text-fg">
          <thead className="border-b border-line bg-surface">
            <tr>
              <th className="w-10 pl-3 text-left">
                <span className="flex">
                  <Checkbox
                    size="sm"
                    aria-label={l.selectAll}
                    checked={chosen.length === shown.length ? true : chosen.length > 0 ? "indeterminate" : false}
                    onCheckedChange={(on) => setPicked(on === true ? shown.map((file) => file.id) : [])}
                  />
                </span>
              </th>
              {heading("name")}
              {heading("size", "hidden w-24 @min-[32rem]:table-cell")}
              {heading("modified", "hidden w-32 @min-[32rem]:table-cell")}
              <td className="w-12" />
            </tr>
          </thead>
          <tbody>
            {shown.map((file) => {
              const [KindIcon, tone] = KINDS[file.kind];
              return (
                <tr key={file.id} className={cn("border-b border-line transition-colors last:border-b-0", chosen.includes(file.id) ? "bg-muted" : "hover:bg-surface")}>
                  <td className="h-12 pl-3">
                    <span className="flex">{check(file)}</span>
                  </td>
                  <td className="px-2">
                    <span className="flex min-w-0 items-center gap-2.5">
                      <KindIcon aria-hidden="true" className={cn("size-5 shrink-0", tone)} />
                      <span className="flex min-w-0 flex-1 flex-col items-start">
                        {name(file)}
                        <span className="text-caption text-fg-muted @min-[32rem]:hidden">{[file.size !== undefined && formatSize(file.size), file.modified].filter(Boolean).join(" · ")}</span>
                      </span>
                    </span>
                  </td>
                  <td className="hidden px-2 text-fg-muted tabular-nums @min-[32rem]:table-cell">{file.size === undefined ? "—" : formatSize(file.size)}</td>
                  <td className="hidden truncate px-2 text-fg-muted @min-[32rem]:table-cell">{file.modified ?? "—"}</td>
                  <td className="pr-2 text-right">{menu(file)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <ul role="list" className="grid grid-cols-2 gap-3 p-3 @min-[32rem]:grid-cols-3 @min-[44rem]:grid-cols-4">
          {shown.map((file) => {
            const [KindIcon, tone] = KINDS[file.kind];
            return (
              <li key={file.id} className={cn("group/file relative flex min-w-0 flex-col rounded-md border transition-colors", chosen.includes(file.id) ? "border-primary bg-primary-subtle" : "border-line hover:border-line-strong")}>
                <span aria-hidden="true" onClick={() => open(file)} className="flex h-24 cursor-pointer items-center justify-center overflow-hidden rounded-t-md bg-surface [&_img]:size-full [&_img]:object-cover">
                  {file.thumbnail ?? <KindIcon className={cn("size-9", tone)} />}
                </span>
                {check(file, "absolute top-2 left-2 bg-bg")}
                <span className="flex min-w-0 items-center gap-1 py-1 pr-1 pl-3">
                  <span className="flex min-w-0 flex-1 flex-col items-start">
                    {name(file)}
                    <span className="max-w-full truncate text-caption text-fg-muted">{file.size !== undefined ? formatSize(file.size) : (file.modified ?? l.folder)}</span>
                  </span>
                  {menu(file)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** The name of a file as a field: Enter or leaving it saves, Escape puts the old name back. */
function NameField({ name, label, onDone }: { name: string; label: string; onDone: (name: string | null) => void }) {
  const field = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  useEffect(() => {
    // After the menu has closed. The part before the dot is selected, because the end says what kind of file it is.
    const timer = setTimeout(() => {
      field.current?.focus();
      const dot = name.lastIndexOf(".");
      field.current?.setSelectionRange(0, dot > 0 ? dot : name.length);
    });
    return () => clearTimeout(timer);
  }, [name]);
  const finish = (next: string | null) => {
    if (done.current) return;
    done.current = true;
    onDone(next);
  };
  return (
    <span className="flex h-7 w-full items-center rounded-sm border border-link bg-bg px-1.5 ring-1 ring-link">
      <input
        ref={field}
        aria-label={label}
        defaultValue={name}
        onBlur={(event) => finish(event.target.value.trim())}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter") finish(event.currentTarget.value.trim());
          if (event.key === "Escape") finish(null);
        }}
        className={cn(fieldText, "text-small")}
      />
    </span>
  );
}
