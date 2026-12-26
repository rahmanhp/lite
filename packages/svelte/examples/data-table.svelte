<script lang="ts">
  import { DataTable, type DataTableColumn } from "@/components/ui/data-table";

  const columns: DataTableColumn<Invoice>[] = [
    { key: "id", header: "Invoice", cell: idCell, sortValue: (row) => row.id },
    { key: "amount", header: "Amount", cell: amountCell, align: "end" },
  ];
</script>

{#snippet idCell(row: Invoice)}
  {row.id}
{/snippet}

{#snippet amountCell(row: Invoice)}
  {money.format(row.amount)}
{/snippet}

<DataTable {columns} rows={invoices} getRowId={(row) => row.id} pageSize={10} {labels} />
