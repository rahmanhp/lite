<script setup lang="ts">
import {
  ArrowDownStrokeIcon,
  ArrowUpStrokeIcon,
  DotsThreeHorizontalStrokeIcon,
  FolderAddStrokeIcon,
  FolderStrokeIcon,
  GridFourStrokeIcon,
  ListStrokeIcon,
  MagnifyingStrokeIcon,
  PencilSimpleStrokeIcon,
  TrashStrokeIcon,
} from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, shallowRef, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../breadcrumb";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../dropdown-menu";
import { IconButton } from "../icon-button";
import { Input } from "../input";
import { fill, useControlled } from "../input-utils";
import { RenderNode } from "../render-node";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
import { type FileItem, formatSize, KINDS, LABELS, type SortKey } from "./file-manager";
import NameField from "./NameField.vue";

/** Files and folders people look through, open and put in order, as a list or as a grid. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Every file and folder, in one flat list. */
  files: FileItem[];
  /** The folder in view, by id. `null` is the top level. */
  folder?: string | null;
  defaultFolder?: string | null;
  defaultView?: "list" | "grid";
  /** Each of these adds its action. Change `files` in it. */
  onRename?: (file: FileItem, name: string) => void;
  onMove?: (ids: string[], folder: string | null) => void;
  onDelete?: (ids: string[]) => void;
  onNewFolder?: (folder: string | null) => void;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  files,
  folder: folderProp,
  defaultFolder = null,
  defaultView = "list",
  onRename,
  onMove,
  onDelete,
  onNewFolder,
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  "update:folder": [folder: string | null];
  /** A file was opened. Folders open by themselves. */
  open: [file: FileItem];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const folder = useControlled<string | null>(
  () => folderProp,
  defaultFolder,
  (next) => emit("update:folder", next),
);
const view = ref<"grid" | "list">(defaultView);
const query = ref("");
const sort = shallowRef<{ key: SortKey; down: boolean }>({ key: "name", down: false });
const picked = shallowRef<string[]>([]);
const renaming = ref<string | null>(null);
const root = useTemplateRef<HTMLElement>("root");

const path = computed(() => {
  const above: FileItem[] = [];
  const find = (id?: string | null) => files.find((file) => file.id === id);
  for (let at = find(folder.value); at && !above.includes(at); at = find(at.parent)) above.unshift(at);
  return above;
});
const words = computed(() => query.value.trim().toLowerCase());
const compare = (a: FileItem, b: FileItem) => {
  if (sort.value.key === "size") return (a.size ?? 0) - (b.size ?? 0);
  if (sort.value.key === "modified") return (a.modifiedAt ?? "").localeCompare(b.modifiedAt ?? "");
  return a.name.localeCompare(b.name, undefined, { numeric: true });
};
const shown = computed(() =>
  files
    .filter((file) => (file.parent ?? null) === folder.value && file.name.toLowerCase().includes(words.value))
    .sort((a, b) => Number(b.kind === "folder") - Number(a.kind === "folder") || compare(a, b) * (sort.value.down ? -1 : 1)),
);
// Files that left the folder (moved, deleted) also leave the selection.
const chosen = computed(() => picked.value.filter((id) => shown.value.some((file) => file.id === id)));

const go = (next: string | null) => {
  folder.value = next;
  picked.value = [];
  query.value = "";
  // The pressed folder is gone: the focus goes to the files, not to the top of the page.
  root.value?.focus({ preventScroll: true });
};
const open = (file: FileItem) => (file.kind === "folder" ? go(file.id) : emit("open", file));
const pick = (id: string, on: boolean) => (picked.value = on ? [...chosen.value, id] : chosen.value.filter((other) => other !== id));

/** Folders these can go to: not the one they are in, and not inside themselves. */
const targets = (ids: string[]) => {
  const inside = (file: FileItem | undefined): boolean =>
    file !== undefined && (ids.includes(file.id) || inside(files.find((other) => other.id === file.parent)));
  return files.filter((file) => file.kind === "folder" && file.id !== folder.value && !inside(file));
};
const canMove = (ids: string[]) => onMove !== undefined && (folder.value !== null || targets(ids).length > 0);
</script>

<template>
  <section
    ref="root"
    data-slot="file-manager"
    :aria-label="l.files"
    :tabindex="-1"
    :class="cn('@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left outline-none', className)"
  >
    <div class="flex flex-col gap-3 border-b border-line p-3">
      <Breadcrumb :aria-label="l.path">
        <BreadcrumbList>
          <template v-for="(step, i) in [null, ...path]" :key="step?.id ?? 'root'"
            ><BreadcrumbSeparator v-if="i > 0" />
            <BreadcrumbItem>
              <BreadcrumbPage v-if="i === path.length">{{ step?.name ?? l.root }}</BreadcrumbPage
              ><button v-else type="button" @click="go(step?.id ?? null)" class="cursor-pointer rounded-sm transition-colors hover:text-fg">
                {{ step?.name ?? l.root }}
              </button>
            </BreadcrumbItem></template
          >
        </BreadcrumbList>
      </Breadcrumb>
      <div class="flex items-center gap-2">
        <Input v-model="query" size="sm" type="search" :aria-label="l.search" :placeholder="l.search" class="min-w-0 flex-1">
          <template #leadingIcon><MagnifyingStrokeIcon /></template>
        </Input>
        <Button
          v-if="onNewFolder"
          size="sm"
          variant="secondary"
          :aria-label="l.newFolder"
          @click="onNewFolder(folder)"
          class="px-2 @min-[36rem]:px-3"
        >
          <FolderAddStrokeIcon aria-hidden="true" />
          <span class="hidden @min-[36rem]:inline">{{ l.newFolder }}</span>
        </Button>
        <ToggleGroup
          type="single"
          size="sm"
          :aria-label="l.view"
          :model-value="view"
          @update:model-value="$event && (view = $event as 'list' | 'grid')"
        >
          <ToggleGroupItem value="list" :aria-label="l.list">
            <ListStrokeIcon aria-hidden="true" />
          </ToggleGroupItem>
          <ToggleGroupItem value="grid" :aria-label="l.grid">
            <GridFourStrokeIcon aria-hidden="true" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
    <div v-if="chosen.length > 0" class="flex h-11 animate-fade-in items-center gap-2 border-b border-line bg-primary-subtle px-3">
      <span role="status" class="mr-auto text-small font-medium text-fg">{{ fill(l.selected, { count: chosen.length }) }}</span>
      <DropdownMenu v-if="canMove(chosen)" :modal="false">
        <DropdownMenuTrigger as-child>
          <Button size="sm" variant="ghost">{{ l.move }}</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="max-h-80 overflow-y-auto">
          <DropdownMenuLabel>{{ l.move }}</DropdownMenuLabel>
          <DropdownMenuItem v-if="folder !== null" @select="onMove?.(chosen, null)">
            <FolderStrokeIcon aria-hidden="true" />{{ l.root }}</DropdownMenuItem
          >
          <DropdownMenuItem v-for="target in targets(chosen)" :key="target.id" @select="onMove?.(chosen, target.id)">
            <FolderStrokeIcon aria-hidden="true" />{{ target.name }}</DropdownMenuItem
          >
        </DropdownMenuContent>
      </DropdownMenu>
      <Button v-if="onDelete" size="sm" variant="ghost" @click="onDelete(chosen)" class="text-danger">{{ l.remove }}</Button>
      <Button size="sm" variant="ghost" @click="picked = []">{{ l.clear }}</Button>
    </div>
    <div v-if="shown.length === 0" class="flex flex-col items-center gap-2 px-4 py-14 text-center text-small text-fg-muted">
      <FolderStrokeIcon aria-hidden="true" class="size-6" />
      <p role="status">{{ words ? l.notFound : l.empty }}</p>
    </div>
    <table v-else-if="view === 'list'" class="w-full table-fixed border-collapse text-small text-fg">
      <thead class="border-b border-line bg-surface">
        <tr>
          <th class="w-10 pl-3 text-left">
            <span class="flex">
              <Checkbox
                size="sm"
                :aria-label="l.selectAll"
                :model-value="chosen.length === shown.length ? true : chosen.length > 0 ? 'indeterminate' : false"
                @update:model-value="picked = $event === true ? shown.map((file) => file.id) : []"
              />
            </span>
          </th>
          <th
            scope="col"
            :aria-sort="sort.key === 'name' ? (sort.down ? 'descending' : 'ascending') : 'none'"
            :class="cn('h-9 px-2 text-left text-caption font-medium text-fg-muted', undefined)"
          >
            <button
              type="button"
              @click="sort = { key: 'name', down: sort.key === 'name' && !sort.down }"
              class="inline-flex cursor-pointer items-center gap-1 rounded-sm transition-colors hover:text-fg"
            >
              {{ l["name"]
              }}<component
                :is="sort.down ? ArrowDownStrokeIcon : ArrowUpStrokeIcon"
                aria-hidden="true"
                :class="cn('size-3', !(sort.key === 'name') && 'invisible')"
              />
            </button>
          </th>
          <th
            scope="col"
            :aria-sort="sort.key === 'size' ? (sort.down ? 'descending' : 'ascending') : 'none'"
            :class="cn('h-9 px-2 text-left text-caption font-medium text-fg-muted', 'hidden w-24 @min-[32rem]:table-cell')"
          >
            <button
              type="button"
              @click="sort = { key: 'size', down: sort.key === 'size' && !sort.down }"
              class="inline-flex cursor-pointer items-center gap-1 rounded-sm transition-colors hover:text-fg"
            >
              {{ l["size"]
              }}<component
                :is="sort.down ? ArrowDownStrokeIcon : ArrowUpStrokeIcon"
                aria-hidden="true"
                :class="cn('size-3', !(sort.key === 'size') && 'invisible')"
              />
            </button>
          </th>
          <th
            scope="col"
            :aria-sort="sort.key === 'modified' ? (sort.down ? 'descending' : 'ascending') : 'none'"
            :class="cn('h-9 px-2 text-left text-caption font-medium text-fg-muted', 'hidden w-32 @min-[32rem]:table-cell')"
          >
            <button
              type="button"
              @click="sort = { key: 'modified', down: sort.key === 'modified' && !sort.down }"
              class="inline-flex cursor-pointer items-center gap-1 rounded-sm transition-colors hover:text-fg"
            >
              {{ l["modified"]
              }}<component
                :is="sort.down ? ArrowDownStrokeIcon : ArrowUpStrokeIcon"
                aria-hidden="true"
                :class="cn('size-3', !(sort.key === 'modified') && 'invisible')"
              />
            </button>
          </th>
          <td class="w-12"></td>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="file in shown"
          :key="file.id"
          :class="cn('border-b border-line transition-colors last:border-b-0', chosen.includes(file.id) ? 'bg-muted' : 'hover:bg-surface')"
        >
          <td class="h-12 pl-3">
            <span class="flex">
              <Checkbox
                size="sm"
                :aria-label="fill(l.select, { name: file.name })"
                :model-value="chosen.includes(file.id)"
                @update:model-value="pick(file.id, $event === true)"
                :class="undefined"
              />
            </span>
          </td>
          <td class="px-2">
            <span class="flex min-w-0 items-center gap-2.5">
              <component :is="KINDS[file.kind][0]" aria-hidden="true" :class="cn('size-5 shrink-0', KINDS[file.kind][1])" />
              <span class="flex min-w-0 flex-1 flex-col items-start">
                <NameField
                  v-if="renaming === file.id"
                  :name="file.name"
                  :label="fill(l.renameField, { name: file.name })"
                  @done="
                    (next) => {
                      renaming = null;
                      if (next && next !== file.name) onRename?.(file, next);
                    }
                  "
                /><button
                  v-else
                  type="button"
                  @click="open(file)"
                  :title="file.name"
                  :class="
                    cn('max-w-full cursor-pointer truncate rounded-sm text-left text-small font-medium text-fg hover:underline', undefined)
                  "
                >
                  {{ file.name }}<span v-if="file.kind === 'folder'" class="sr-only">, {{ l.folder }}</span>
                </button>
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
            <DropdownMenu v-if="onRename || onDelete || onMove" :modal="false">
              <DropdownMenuTrigger as-child>
                <IconButton size="sm" :aria-label="fill(l.actions, { name: file.name })" :class="cn('text-fg-muted', undefined)">
                  <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
                </IconButton>
              </DropdownMenuTrigger>
              <!-- The name field takes the focus instead of the menu button. -->
              <DropdownMenuContent
                align="end"
                class="max-h-80 min-w-44 overflow-y-auto"
                @close-auto-focus="renaming && $event.preventDefault()"
              >
                <DropdownMenuItem v-if="onRename" @select="renaming = file.id">
                  <PencilSimpleStrokeIcon aria-hidden="true" />{{ l.rename }}</DropdownMenuItem
                >
                <template v-if="canMove([file.id])">
                  <DropdownMenuLabel>{{ l.move }}</DropdownMenuLabel>
                  <DropdownMenuItem v-if="folder !== null" @select="onMove?.([file.id], null)">
                    <FolderStrokeIcon aria-hidden="true" />{{ l.root }}</DropdownMenuItem
                  >
                  <DropdownMenuItem v-for="target in targets([file.id])" :key="target.id" @select="onMove?.([file.id], target.id)">
                    <FolderStrokeIcon aria-hidden="true" />{{ target.name }}</DropdownMenuItem
                  >
                </template>
                <template v-if="onDelete">
                  <DropdownMenuSeparator />
                  <DropdownMenuItem tone="danger" @select="onDelete([file.id])">
                    <TrashStrokeIcon aria-hidden="true" />{{ l.remove }}</DropdownMenuItem
                  >
                </template>
              </DropdownMenuContent>
            </DropdownMenu>
          </td>
        </tr>
      </tbody>
    </table>
    <ul v-else role="list" class="grid grid-cols-2 gap-3 p-3 @min-[32rem]:grid-cols-3 @min-[44rem]:grid-cols-4">
      <li
        v-for="file in shown"
        :key="file.id"
        :class="
          cn(
            'group/file relative flex min-w-0 flex-col rounded-md border transition-colors',
            chosen.includes(file.id) ? 'border-primary bg-primary-subtle' : 'border-line hover:border-line-strong',
          )
        "
      >
        <span
          aria-hidden="true"
          @click="open(file)"
          class="flex h-24 cursor-pointer items-center justify-center overflow-hidden rounded-t-md bg-surface [&_img]:size-full [&_img]:object-cover"
        >
          <template v-if="file.thumbnail"><RenderNode :node="file.thumbnail" /></template
          ><component v-else :is="KINDS[file.kind][0]" :class="cn('size-9', KINDS[file.kind][1])" />
        </span>
        <Checkbox
          size="sm"
          :aria-label="fill(l.select, { name: file.name })"
          :model-value="chosen.includes(file.id)"
          @update:model-value="pick(file.id, $event === true)"
          :class="'absolute top-2 left-2 bg-bg'"
        />
        <span class="flex min-w-0 items-center gap-1 py-1 pr-1 pl-3">
          <span class="flex min-w-0 flex-1 flex-col items-start">
            <NameField
              v-if="renaming === file.id"
              :name="file.name"
              :label="fill(l.renameField, { name: file.name })"
              @done="
                (next) => {
                  renaming = null;
                  if (next && next !== file.name) onRename?.(file, next);
                }
              "
            /><button
              v-else
              type="button"
              @click="open(file)"
              :title="file.name"
              :class="
                cn('max-w-full cursor-pointer truncate rounded-sm text-left text-small font-medium text-fg hover:underline', undefined)
              "
            >
              {{ file.name }}<span v-if="file.kind === 'folder'" class="sr-only">, {{ l.folder }}</span>
            </button>
            <span class="max-w-full truncate text-caption text-fg-muted">{{
              file.size !== undefined ? formatSize(file.size) : (file.modified ?? l.folder)
            }}</span>
          </span>
          <DropdownMenu v-if="onRename || onDelete || onMove" :modal="false">
            <DropdownMenuTrigger as-child>
              <IconButton size="sm" :aria-label="fill(l.actions, { name: file.name })" :class="cn('text-fg-muted', undefined)">
                <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
              </IconButton>
            </DropdownMenuTrigger>
            <!-- The name field takes the focus instead of the menu button. -->
            <DropdownMenuContent
              align="end"
              class="max-h-80 min-w-44 overflow-y-auto"
              @close-auto-focus="renaming && $event.preventDefault()"
            >
              <DropdownMenuItem v-if="onRename" @select="renaming = file.id">
                <PencilSimpleStrokeIcon aria-hidden="true" />{{ l.rename }}</DropdownMenuItem
              >
              <template v-if="canMove([file.id])">
                <DropdownMenuLabel>{{ l.move }}</DropdownMenuLabel>
                <DropdownMenuItem v-if="folder !== null" @select="onMove?.([file.id], null)">
                  <FolderStrokeIcon aria-hidden="true" />{{ l.root }}</DropdownMenuItem
                >
                <DropdownMenuItem v-for="target in targets([file.id])" :key="target.id" @select="onMove?.([file.id], target.id)">
                  <FolderStrokeIcon aria-hidden="true" />{{ target.name }}</DropdownMenuItem
                >
              </template>
              <template v-if="onDelete">
                <DropdownMenuSeparator />
                <DropdownMenuItem tone="danger" @select="onDelete([file.id])">
                  <TrashStrokeIcon aria-hidden="true" />{{ l.remove }}</DropdownMenuItem
                >
              </template>
            </DropdownMenuContent>
          </DropdownMenu>
        </span>
      </li>
    </ul>
  </section>
</template>
