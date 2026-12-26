<script lang="ts">
  import { FileManager } from "@/components/ui/file-manager";
</script>

<FileManager
  files={[
    { id: "brand", name: "Brand", kind: "folder" },
    { id: "plan", name: "Launch plan.txt", kind: "text", size: 18400, parent: "brand" },
  ]}
  onOpen={open}
  onRename={rename}
  onMove={move}
  onDelete={remove}
/>
