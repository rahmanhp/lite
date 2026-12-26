<script lang="ts">
  import { type FileItem, FileManager } from "@/components/ui/file-manager";
  import { dataDemo as c } from "@/content/data-demo";

  let files = $state.raw<FileItem[]>(c.files.files);
  const inside = (file: FileItem, ids: string[]): boolean => {
    const parent = files.find((other) => other.id === file.parent);
    return ids.includes(file.id) || (parent !== undefined && inside(parent, ids));
  };
</script>

<FileManager
  {files}
  onRename={(file, name) => (files = files.map((other) => (other.id === file.id ? { ...other, name } : other)))}
  onMove={(ids, folder) => (files = files.map((file) => (ids.includes(file.id) ? { ...file, parent: folder ?? undefined } : file)))}
  onDelete={(ids) => (files = files.filter((file) => !inside(file, ids)))}
  onNewFolder={(folder) => {
    const count = files.filter((file) => file.name.startsWith(c.files.folder)).length;
    files = [
      ...files,
      {
        id: `folder-${files.length}-${count}`,
        name: count ? `${c.files.folder} ${count + 1}` : c.files.folder,
        kind: "folder",
        parent: folder ?? undefined,
      },
    ];
  }}
/>
