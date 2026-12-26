import { TreeView } from "@/components/ui/tree-view";

<TreeView
  aria-label="Project files"
  items={[{ id: "src", label: "src", children: [{ id: "page", label: "page.tsx" }] }]}
  defaultExpanded={["src"]}
  onValueChange={openFile}
/>
