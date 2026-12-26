<script lang="ts">
  import { CheckboxTree } from "@/components/ui/checkbox-tree";
</script>

<CheckboxTree
  bind:value={allowed}
  aria-label="Permissions"
  items={[{ id: "projects", label: "Projects", children: [{ id: "see", label: "See files" }] }]}
/>
