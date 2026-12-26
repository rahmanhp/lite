import {
  ArrowLeftStrokeIcon,
  DotsThreeHorizontalStrokeIcon,
  FileImageStrokeIcon,
  FilePdfStrokeIcon,
  FileStrokeIcon,
  FileTextStrokeIcon,
  FileVideoStrokeIcon,
  FileZipStrokeIcon,
  FolderAddStrokeIcon,
  FolderOpenStrokeIcon,
  FolderSolidIcon,
  GridFourStrokeIcon,
  ListBulletStrokeIcon,
  PencilStrokeIcon,
  SortAscendingStrokeIcon,
  TrashStrokeIcon,
} from "@liteds/icons-react-native";
import { useState, type ReactNode } from "react";
import { useControlled } from "@/lib/controlled";
import { fill, searchable } from "@/lib/fill";
import { formatSize } from "@/lib/format";
import { useColors, type Color } from "@/lib/theme";
import { ActionBar } from "./action-bar";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { CheckMark } from "./checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "./dropdown-menu";
import { Icon, type IconProps } from "./icon";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { Pressable } from "./pressable";
import { SearchInput } from "./search-input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./sheet";
import { Text } from "./text";

const LABELS = {
  files: "Files",
  back: "Back to {name}",
  root: "All files",
  search: "Search this folder",
  list: "Show as a list",
  grid: "Show as a grid",
  sort: "Sort by",
  name: "Name",
  size: "Size",
  modified: "Changed",
  newFolder: "New folder",
  select: "Select {name}",
  actions: "Actions for {name}",
  rename: "Rename",
  renameField: "New name for {name}",
  move: "Move to",
  remove: "Delete",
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
export type FileManagerProps = Omit<BoxProps, "children"> & {
  /** Every file and folder, in one flat list. */
  files: readonly FileItem[];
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
const KINDS: Record<FileKind, [IconProps["as"], Color]> = {
  folder: [FolderSolidIcon, "link"],
  text: [FileTextStrokeIcon, "fgMuted"],
  image: [FileImageStrokeIcon, "success"],
  video: [FileVideoStrokeIcon, "info"],
  pdf: [FilePdfStrokeIcon, "danger"],
  zip: [FileZipStrokeIcon, "warning"],
  other: [FileStrokeIcon, "fgMuted"],
};
const SORTS = ["name", "size", "modified"] as const;

/** Files and folders people look through, open and put in order, as a list or as a grid. Hold one to select several. */
export function FileManager({ files, folder: folderProp, defaultFolder = null, onFolderChange, defaultView = "list", onOpen, onRename, onMove, onDelete, onNewFolder, labels, ...props }: FileManagerProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [folder, setFolder] = useControlled<string | null>(folderProp, defaultFolder, onFolderChange);
  const [view, setView] = useState(defaultView);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<(typeof SORTS)[number]>("name");
  const [selected, setSelected] = useState<string[]>([]);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [moving, setMoving] = useState<string[] | null>(null);
  const here = files.find((file) => file.id === folder);
  const parent = files.find((file) => file.id === here?.parent);
  const canSelect = Boolean(onMove || onDelete);
  const words = searchable(query.trim());
  const shown = files
    .filter((file) => (file.parent ?? null) === folder && searchable(file.name).includes(words))
    .sort((a, b) => {
      const folders = Number(b.kind === "folder") - Number(a.kind === "folder");
      if (folders) return folders;
      // Big files and new files first.
      if (sort === "size") return (b.size ?? 0) - (a.size ?? 0);
      if (sort === "modified") return (b.modifiedAt ?? "").localeCompare(a.modifiedAt ?? "");
      return a.name.localeCompare(b.name, undefined, { numeric: true });
    });
  const go = (to: string | null) => {
    setFolder(to);
    setSelected([]);
    setQuery("");
  };
  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((one) => one !== id) : [...selected, id]);
  const press = (file: FileItem) => {
    if (selected.length > 0) toggle(file.id);
    else if (file.kind === "folder") go(file.id);
    else onOpen?.(file);
  };
  /** A folder can't go into itself or into one of its own folders. */
  const inside = (id: string, ids: string[]): boolean => {
    if (ids.includes(id)) return true;
    const up = files.find((file) => file.id === id)?.parent;
    return up !== undefined && inside(up, ids);
  };
  const pressProps = (file: FileItem) => ({
    hitSlop: 0 as const,
    bg: selected.includes(file.id) ? ("primarySubtle" as const) : undefined,
    pressedBg: "muted" as const,
    "aria-selected": selected.length > 0 ? selected.includes(file.id) : undefined,
    "aria-label": [file.name, file.kind === "folder" ? l.folder : file.size !== undefined && formatSize(file.size), file.modified].filter(Boolean).join(", "),
    onPress: () => press(file),
    onLongPress: canSelect ? () => toggle(file.id) : undefined,
    accessibilityActions: canSelect ? [{ name: "longpress", label: fill(l.select, { name: file.name }) }] : undefined,
    onAccessibilityAction: () => toggle(file.id),
  });
  const menu = (file: FileItem) =>
    selected.length === 0 &&
    (onRename || onMove || onDelete) && (
      <DropdownMenu>
        <DropdownMenuTrigger>
          <IconButton size="sm" color="fgMuted" aria-label={fill(l.actions, { name: file.name })}>
            <DotsThreeHorizontalStrokeIcon />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {onRename && (
            <DropdownMenuItem onSelect={() => setRenaming(file.id)}>
              <PencilStrokeIcon />
              {l.rename}
            </DropdownMenuItem>
          )}
          {onMove && (
            <DropdownMenuItem onSelect={() => setMoving([file.id])}>
              <FolderOpenStrokeIcon />
              {l.move}
            </DropdownMenuItem>
          )}
          {onDelete && (
            <DropdownMenuItem tone="danger" onSelect={() => onDelete([file.id])}>
              <TrashStrokeIcon />
              {l.remove}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  const picture = (file: FileItem, size: number) => {
    if (selected.includes(file.id)) return <CheckMark checked />;
    const [as, color] = KINDS[file.kind];
    return <Icon as={as} size={size} color={color} />;
  };
  return (
    <Box gap={3} role="region" aria-label={l.files} {...props}>
      <Box row align="center" gap={1}>
        {folder !== null && (
          <IconButton aria-label={fill(l.back, { name: parent?.name ?? l.root })} onPress={() => go(here?.parent ?? null)}>
            <ArrowLeftStrokeIcon />
          </IconButton>
        )}
        <Box flex>
          <Text variant="h5" truncate>
            {here?.name ?? l.root}
          </Text>
        </Box>
        {onNewFolder && (
          <IconButton aria-label={l.newFolder} onPress={() => onNewFolder(folder)}>
            <FolderAddStrokeIcon />
          </IconButton>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger>
            <IconButton aria-label={l.sort}>
              <SortAscendingStrokeIcon />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{l.sort}</DropdownMenuLabel>
            {SORTS.map((key) => (
              <DropdownMenuItem key={key} selected={key === sort} onSelect={() => setSort(key)}>
                {l[key]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <IconButton aria-label={view === "list" ? l.grid : l.list} onPress={() => setView(view === "list" ? "grid" : "list")}>
          {view === "list" ? <GridFourStrokeIcon /> : <ListBulletStrokeIcon />}
        </IconButton>
      </Box>
      <SearchInput aria-label={l.search} placeholder={l.search} value={query} onValueChange={setQuery} />
      {shown.length === 0 && (
        <Text variant="small" color="fgMuted" align="center" style={{ paddingVertical: 40 }}>
          {words ? l.notFound : l.empty}
        </Text>
      )}
      {view === "list" && shown.length > 0 && (
        <Box radius="card" border role="list" style={{ overflow: "hidden" }}>
          {shown.map((file, i) => (
            <Box key={file.id} row align="center" pr={1} role="listitem" bg={selected.includes(file.id) ? "primarySubtle" : undefined} style={i > 0 && { borderTopWidth: 1, borderColor: colors.line }}>
              {renaming === file.id ? (
                <Box flex p={2}>
                  <NameField
                    name={file.name}
                    label={fill(l.renameField, { name: file.name })}
                    onDone={(name) => {
                      setRenaming(null);
                      if (name && name !== file.name) onRename?.(file, name);
                    }}
                  />
                </Box>
              ) : (
                <>
                  <Pressable row flex align="center" gap={3} pl={3} py={2} {...pressProps(file)} style={{ minHeight: 60 }}>
                    <Box w={28} align="center">
                      {picture(file, 26)}
                    </Box>
                    <Box flex>
                      <Text variant="small" weight="medium" truncate>
                        {file.name}
                      </Text>
                      <Text variant="caption" color="fgMuted" truncate>
                        {[file.size !== undefined && formatSize(file.size), file.modified].filter(Boolean).join(" · ")}
                      </Text>
                    </Box>
                  </Pressable>
                  {menu(file)}
                </>
              )}
            </Box>
          ))}
        </Box>
      )}
      {view === "grid" && shown.length > 0 && (
        <Box row wrap m={-1.5} role="list">
          {shown.map((file) => (
            <Box key={file.id} p={1.5} role="listitem" style={{ width: "50%" }}>
              <Box radius="card" border style={{ overflow: "hidden" }}>
                <Pressable {...pressProps(file)}>
                  <Box h={96} align="center" justify="center" bg="surface" style={{ overflow: "hidden" }}>
                    {!selected.includes(file.id) && file.thumbnail ? file.thumbnail : picture(file, 40)}
                  </Box>
                  <Box p={2.5} pr={10}>
                    <Text variant="caption" weight="medium" truncate>
                      {file.name}
                    </Text>
                    <Text variant="captionSm" color="fgMuted" truncate>
                      {file.size === undefined ? (file.modified ?? "") : formatSize(file.size)}
                    </Text>
                  </Box>
                </Pressable>
                <Box style={{ position: "absolute", right: 2, bottom: 6 }}>{menu(file)}</Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}
      {/* A tile of the grid has no room for a field, so the new name goes in a sheet. */}
      <Sheet open={view === "grid" && renaming !== null} onOpenChange={(open) => !open && setRenaming(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{l.rename}</SheetTitle>
          </SheetHeader>
          {renaming !== null && (
            <NameField
              name={files.find((file) => file.id === renaming)?.name ?? ""}
              label={fill(l.renameField, { name: files.find((file) => file.id === renaming)?.name ?? "" })}
              onDone={(name) => {
                const file = files.find((one) => one.id === renaming);
                setRenaming(null);
                if (file && name && name !== file.name) onRename?.(file, name);
              }}
            />
          )}
        </SheetContent>
      </Sheet>
      <Sheet open={moving !== null} onOpenChange={(open) => !open && setMoving(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{l.move}</SheetTitle>
          </SheetHeader>
          <Box>
            {[{ id: null, name: l.root }, ...files.filter((file) => file.kind === "folder")].map((target) => (
              <Pressable
                key={target.id ?? ""}
                row
                align="center"
                gap={3}
                px={2}
                h={48}
                radius="md"
                hitSlop={0}
                pressedBg="muted"
                disabled={target.id === folder || (target.id !== null && inside(target.id, moving ?? []))}
                onPress={() => {
                  if (moving) onMove?.(moving, target.id);
                  setMoving(null);
                  setSelected([]);
                }}
              >
                <Icon as={FolderSolidIcon} size={22} color="link" />
                <Text truncate>{target.name}</Text>
              </Pressable>
            ))}
          </Box>
        </SheetContent>
      </Sheet>
      <ActionBar position="static" count={selected.length} onClear={() => setSelected([])}>
        {onMove && (
          <Button size="sm" variant="ghost" onPress={() => setMoving(selected)}>
            <FolderOpenStrokeIcon />
            {l.move}
          </Button>
        )}
        {onDelete && (
          <Button
            size="sm"
            variant="ghost"
            onPress={() => {
              onDelete(selected);
              setSelected([]);
            }}
          >
            <TrashStrokeIcon />
            {l.remove}
          </Button>
        )}
      </ActionBar>
    </Box>
  );
}

/** The name of a file as a field: the done key or leaving it saves. An empty name keeps the old one. */
function NameField({ name, label, onDone }: { name: string; label: string; onDone: (name: string) => void }) {
  const [value, setValue] = useState(name);
  return <Input autoFocus selectTextOnFocus aria-label={label} value={value} onValueChange={setValue} returnKeyType="done" onBlur={() => onDone(value.trim())} />;
}
