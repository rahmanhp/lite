<script lang="ts">
  import { EditableGrid } from "@/components/ui/editable-grid";
</script>

<EditableGrid
  bind:rows
  aria-label="Products"
  columns={[
    { key: "product", header: "Product" },
    { key: "stock", header: "In stock", type: "number" },
  ]}
/>
