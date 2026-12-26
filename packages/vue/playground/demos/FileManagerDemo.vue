<script setup lang="ts">
import { shallowRef } from "vue";
import { type FileItem, FileManager } from "@/components/ui/file-manager";
import { dataDemo as c } from "@/content/data-demo";

const files = shallowRef<FileItem[]>(c.files.files);
const inside = (file: FileItem, ids: string[]): boolean => {
  const parent = files.value.find((other) => other.id === file.parent);
  return ids.includes(file.id) || (parent !== undefined && inside(parent, ids));
};

function onFileManagerRename(file: FileItem, name: string) {
  files.value = files.value.map((other) => (other.id === file.id ? { ...other, name } : other));
}

function onFileManagerMove(ids: string[], folder: string | null) {
  files.value = files.value.map((file) => (ids.includes(file.id) ? { ...file, parent: folder ?? undefined } : file));
}

function onFileManagerNewFolder(folder: string | null) {
  const count = files.value.filter((file) => file.name.startsWith(c.files.folder)).length;
  files.value = [
    ...files.value,
    {
      id: `folder-${files.value.length}-${count}`,
      name: count ? `${c.files.folder} ${count + 1}` : c.files.folder,
      kind: "folder",
      parent: folder ?? undefined,
    },
  ];
}
</script>

<template>
  <FileManager
    :files="files"
    @rename="onFileManagerRename"
    @move="onFileManagerMove"
    @delete="files = files.filter((file) => !inside(file, $event))"
    @new-folder="onFileManagerNewFolder"
  />
</template>
