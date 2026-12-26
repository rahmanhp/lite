import { EditableGrid } from "@/components/ui/editable-grid";

<EditableGrid
  aria-label="Products"
  columns={[
    { key: "product", header: "Product" },
    { key: "stock", header: "In stock", type: "number" },
  ]}
  rows={rows}
  onRowsChange={setRows}
/>
