<script lang="ts">
  import { TreeView } from "@/components/ui/tree-view";
</script>

<TreeView
  aria-label="Project files"
  items={[{ id: "src", label: "src", children: [{ id: "page", label: "page.tsx" }] }]}
  defaultExpanded={["src"]}
  onValueChange={openFile}
/>
