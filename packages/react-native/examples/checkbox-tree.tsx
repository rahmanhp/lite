import { CheckboxTree } from "@/components/ui/checkbox-tree";

<CheckboxTree
  aria-label="Permissions"
  items={[{ id: "projects", label: "Projects", children: [{ id: "see", label: "See files" }] }]}
  value={allowed}
  onValueChange={setAllowed}
/>
