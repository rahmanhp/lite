<script lang="ts">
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
  } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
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
  import { fill } from "../input-utils";
  import { ToggleGroup, ToggleGroupItem } from "../toggle-group";
  import { type FileItem, type FileManagerProps, formatSize, KINDS, LABELS, type SortKey } from "./file-manager";
  import NameField from "./NameField.svelte";

  /** Files and folders people look through, open and put in order, as a list or as a grid. */
  let {
    files,
    defaultFolder = null,
    onFolderChange,
    defaultView = "list",
    onOpen,
    onRename,
    onMove,
    onDelete,
    onNewFolder,
    labels,
    class: className,
    folder = $bindable(defaultFolder),
    ...rest
  }: FileManagerProps = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setFolder = (next: string | null) => {
    folder = next;
    onFolderChange?.(next);
  };
  let view = $state(untrack(() => defaultView));
  let query = $state("");
  let sort = $state.raw<{ key: SortKey; down: boolean }>({ key: "name", down: false });
  let picked = $state.raw<string[]>([]);
  let renaming = $state<string | null>(null);
  let root = $state<HTMLElement | null>(null);
  const path = $derived.by(() => {
    const path: FileItem[] = [];
    for (let at = files.find((file) => file.id === folder); at && !path.includes(at); at = files.find((file) => file.id === at?.parent))
      path.unshift(at);
    return path;
  });
  const words = $derived(query.trim().toLowerCase());
  const compare = (a: FileItem, b: FileItem) => {
    if (sort.key === "size") return (a.size ?? 0) - (b.size ?? 0);
    if (sort.key === "modified") return (a.modifiedAt ?? "").localeCompare(b.modifiedAt ?? "");
    return a.name.localeCompare(b.name, undefined, { numeric: true });
  };
  const shown = $derived(
    files
      .filter((file) => (file.parent ?? null) === folder && file.name.toLowerCase().includes(words))
      .sort((a, b) => Number(b.kind === "folder") - Number(a.kind === "folder") || compare(a, b) * (sort.down ? -1 : 1)),
  );
  // Files that left the folder (moved, deleted) also leave the selection.
  const chosen = $derived(picked.filter((id) => shown.some((file) => file.id === id)));
  const go = (next: string | null) => {
    setFolder(next);
    picked = [];
    query = "";
    // The pressed folder is gone: the focus goes to the files, not to the top of the page.
    root?.focus({ preventScroll: true });
  };
  const open = (file: FileItem) => (file.kind === "folder" ? go(file.id) : onOpen?.(file));
  const pick = (id: string, on: boolean) => (picked = on ? [...chosen, id] : chosen.filter((other) => other !== id));
  /** Folders these can go to: not the one they are in, and not inside themselves. */
  const targets = (ids: string[]) => {
    const inside = (file: FileItem | undefined): boolean =>
      file !== undefined && (ids.includes(file.id) || inside(files.find((other) => other.id === file.parent)));
    return files.filter((file) => file.kind === "folder" && file.id !== folder && !inside(file));
  };
  const canMove = (ids: string[]) => onMove !== undefined && (folder !== null || targets(ids).length > 0);
</script>

{#snippet moveItems(ids: string[])}
  <DropdownMenuLabel>
    {l.move}
  </DropdownMenuLabel>
  {#if folder !== null}
    <DropdownMenuItem onSelect={() => onMove?.(ids, null)}>
      <FolderStrokeIcon aria-hidden="true" />
      {l.root}
    </DropdownMenuItem>
  {/if}
  {#each targets(ids) as target (target.id)}
    <DropdownMenuItem onSelect={() => onMove?.(ids, target.id)}>
      <FolderStrokeIcon aria-hidden="true" />
      {target.name}
    </DropdownMenuItem>
  {/each}
{/snippet}

{#snippet menu(file: FileItem, className?: string)}
  {#if onRename || onDelete || onMove}
    <DropdownMenu>
      <DropdownMenuTrigger>
        {#snippet child({ props })}
          <IconButton {...props} size="sm" aria-label={fill(l.actions, { name: file.name })} class={cn("text-fg-muted", className)}>
            <DotsThreeHorizontalStrokeIcon aria-hidden="true" />
          </IconButton>
        {/snippet}
      </DropdownMenuTrigger>
      <!-- The name field takes the focus instead of the menu button. -->
      <DropdownMenuContent
        preventScroll={false}
        align="end"
        class="max-h-80 min-w-44 overflow-y-auto"
        onCloseAutoFocus={(event) => renaming && event.preventDefault()}
      >
        {#if onRename}
          <DropdownMenuItem onSelect={() => (renaming = file.id)}>
            <PencilSimpleStrokeIcon aria-hidden="true" />
            {l.rename}
          </DropdownMenuItem>
        {/if}
        {#if canMove([file.id])}
          {@render moveItems([file.id])}
        {/if}
        {#if onDelete}
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={() => onDelete([file.id])}>
            <TrashStrokeIcon aria-hidden="true" />
            {l.remove}
          </DropdownMenuItem>
        {/if}
      </DropdownMenuContent>
    </DropdownMenu>
  {/if}
{/snippet}

{#snippet name(file: FileItem, className?: string)}
  {#if renaming === file.id}
    <NameField
      name={file.name}
      label={fill(l.renameField, { name: file.name })}
      onDone={(next) => {
        renaming = null;
        if (next && next !== file.name) onRename?.(file, next);
      }}
    />
  {:else}
    <button
      type="button"
      onclick={() => open(file)}
      title={file.name}
      class={cn("max-w-full cursor-pointer truncate rounded-sm text-left text-small font-medium text-fg hover:underline", className)}
    >
      {file.name}{#if file.kind === "folder"}
        <span class="sr-only">, {l.folder}</span>
      {/if}
    </button>
  {/if}
{/snippet}

{#snippet check(file: FileItem, className?: string)}
  <Checkbox
    size="sm"
    aria-label={fill(l.select, { name: file.name })}
    checked={chosen.includes(file.id)}
    onCheckedChange={(on) => pick(file.id, on === true)}
    class={className}
  />
{/snippet}

{#snippet heading(key: SortKey, className?: string)}
  {@const active = sort.key === key}
  {@const SortIcon = sort.down ? ArrowDownStrokeIcon : ArrowUpStrokeIcon}
  <th
    scope="col"
    aria-sort={active ? (sort.down ? "descending" : "ascending") : "none"}
    class={cn("h-9 px-2 text-left text-caption font-medium text-fg-muted", className)}
  >
    <button
      type="button"
      onclick={() => (sort = { key, down: active && !sort.down })}
      class="inline-flex cursor-pointer items-center gap-1 rounded-sm transition-colors hover:text-fg"
    >
      {l[key]}
      <SortIcon aria-hidden="true" class={cn("size-3", !active && "invisible")} />
    </button>
  </th>
{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<section
  bind:this={root}
  data-slot="file-manager"
  aria-label={l.files}
  tabindex={-1}
  class={cn("@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left outline-none", className)}
  {...rest}
>
  <div class="flex flex-col gap-3 border-b border-line p-3">
    <Breadcrumb aria-label={l.path}>
      <BreadcrumbList>
        {#each [null, ...path] as step, i (step?.id ?? "root")}
          {#if i > 0}
            <BreadcrumbSeparator />
          {/if}
          <BreadcrumbItem>
            {#if i === path.length}
              <BreadcrumbPage>
                {step?.name ?? l.root}
              </BreadcrumbPage>
            {:else}
              <button type="button" onclick={() => go(step?.id ?? null)} class="cursor-pointer rounded-sm transition-colors hover:text-fg">
                {step?.name ?? l.root}
              </button>
            {/if}
          </BreadcrumbItem>
        {/each}
      </BreadcrumbList>
    </Breadcrumb>
    <div class="flex items-center gap-2">
      <Input
        size="sm"
        type="search"
        aria-label={l.search}
        placeholder={l.search}
        value={query}
        oninput={(event) => (query = event.currentTarget.value)}
        class="min-w-0 flex-1"
      >
        {#snippet leadingIcon()}
          <MagnifyingStrokeIcon />
        {/snippet}
      </Input>
      {#if onNewFolder}
        <Button size="sm" variant="secondary" aria-label={l.newFolder} onclick={() => onNewFolder(folder)} class="px-2 @min-[36rem]:px-3">
          <FolderAddStrokeIcon aria-hidden="true" />
          <span class="hidden @min-[36rem]:inline">{l.newFolder}</span>
        </Button>
      {/if}
      <ToggleGroup
        type="single"
        size="sm"
        aria-label={l.view}
        value={view}
        onValueChange={(next) => next && (view = next as "list" | "grid")}
      >
        <ToggleGroupItem value="list" aria-label={l.list}>
          <ListStrokeIcon aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem value="grid" aria-label={l.grid}>
          <GridFourStrokeIcon aria-hidden="true" />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  </div>
  {#if chosen.length > 0}
    <div class="flex h-11 animate-fade-in items-center gap-2 border-b border-line bg-primary-subtle px-3">
      <span role="status" class="mr-auto text-small font-medium text-fg">{fill(l.selected, { count: chosen.length })}</span>
      {#if canMove(chosen)}
        <DropdownMenu>
          <DropdownMenuTrigger>
            {#snippet child({ props })}
              <Button {...props} size="sm" variant="ghost">
                {l.move}
              </Button>
            {/snippet}
          </DropdownMenuTrigger>
          <DropdownMenuContent preventScroll={false} align="end" class="max-h-80 overflow-y-auto">
            {@render moveItems(chosen)}
          </DropdownMenuContent>
        </DropdownMenu>
      {/if}
      {#if onDelete}
        <Button size="sm" variant="ghost" onclick={() => onDelete(chosen)} class="text-danger">
          {l.remove}
        </Button>
      {/if}
      <Button size="sm" variant="ghost" onclick={() => (picked = [])}>
        {l.clear}
      </Button>
    </div>
  {/if}
  {#if shown.length === 0}
    <div class="flex flex-col items-center gap-2 px-4 py-14 text-center text-small text-fg-muted">
      <FolderStrokeIcon aria-hidden="true" class="size-6" />
      <p role="status">{words ? l.notFound : l.empty}</p>
    </div>
  {:else if view === "list"}
    <table class="w-full table-fixed border-collapse text-small text-fg">
      <thead class="border-b border-line bg-surface">
        <tr>
          <th class="w-10 pl-3 text-left">
            <span class="flex">
              <Checkbox
                size="sm"
                aria-label={l.selectAll}
                checked={chosen.length === shown.length ? true : chosen.length > 0 ? "indeterminate" : false}
                onCheckedChange={(on) => (picked = on === true ? shown.map((file) => file.id) : [])}
              />
            </span>
          </th>
          {@render heading("name")}
          {@render heading("size", "hidden w-24 @min-[32rem]:table-cell")}
          {@render heading("modified", "hidden w-32 @min-[32rem]:table-cell")}
          <td class="w-12"></td>
        </tr>
      </thead>
      <tbody>
        {#each shown as file (file.id)}
          {@const [KindIcon, tone] = KINDS[file.kind]}
          <tr
            class={cn("border-b border-line transition-colors last:border-b-0", chosen.includes(file.id) ? "bg-muted" : "hover:bg-surface")}
          >
            <td class="h-12 pl-3">
              <span class="flex">
                {@render check(file)}
              </span>
            </td>
            <td class="px-2">
              <span class="flex min-w-0 items-center gap-2.5">
                <KindIcon aria-hidden="true" class={cn("size-5 shrink-0", tone)} />
                <span class="flex min-w-0 flex-1 flex-col items-start">
                  {@render name(file)}
                  <span class="text-caption text-fg-muted @min-[32rem]:hidden">
                    {[file.size !== undefined && formatSize(file.size), file.modified].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </span>
            </td>
            <td class="hidden px-2 text-fg-muted tabular-nums @min-[32rem]:table-cell">
              {file.size === undefined ? "—" : formatSize(file.size)}
            </td>
            <td class="hidden truncate px-2 text-fg-muted @min-[32rem]:table-cell">{file.modified ?? "—"}</td>
            <td class="pr-2 text-right">{@render menu(file)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  {:else}
    <ul role="list" class="grid grid-cols-2 gap-3 p-3 @min-[32rem]:grid-cols-3 @min-[44rem]:grid-cols-4">
      {#each shown as file (file.id)}
        {@const [KindIcon, tone] = KINDS[file.kind]}
        <li
          class={cn(
            "group/file relative flex min-w-0 flex-col rounded-md border transition-colors",
            chosen.includes(file.id) ? "border-primary bg-primary-subtle" : "border-line hover:border-line-strong",
          )}
        >
          <span
            aria-hidden="true"
            onclick={() => open(file)}
            class="flex h-24 cursor-pointer items-center justify-center overflow-hidden rounded-t-md bg-surface [&_img]:size-full [&_img]:object-cover"
          >
            {#if file.thumbnail}
              <Render node={file.thumbnail} />
            {:else}
              <KindIcon class={cn("size-9", tone)} />
            {/if}
          </span>
          {@render check(file, "absolute top-2 left-2 bg-bg")}
          <span class="flex min-w-0 items-center gap-1 py-1 pr-1 pl-3">
            <span class="flex min-w-0 flex-1 flex-col items-start">
              {@render name(file)}
              <span class="max-w-full truncate text-caption text-fg-muted">
                {file.size !== undefined ? formatSize(file.size) : (file.modified ?? l.folder)}
              </span>
            </span>
            {@render menu(file)}
          </span>
        </li>
      {/each}
    </ul>
  {/if}
</section>
