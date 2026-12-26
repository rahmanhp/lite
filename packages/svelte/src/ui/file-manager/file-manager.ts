import {
  FileImageStrokeIcon,
  FilePdfStrokeIcon,
  FileStrokeIcon,
  FileTextStrokeIcon,
  FileVideoStrokeIcon,
  FileZipStrokeIcon,
  FolderSolidIcon,
} from "@liteds/icons-svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { IconComponent, RenderNode } from "@/lib/node";

export const LABELS = {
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
  thumbnail?: RenderNode;
};

export type FileManagerProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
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

export type Icon = IconComponent;

export const KINDS: Record<FileKind, [Icon, string]> = {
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

export type SortKey = "name" | "size" | "modified";
