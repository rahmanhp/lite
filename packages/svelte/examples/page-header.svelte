<script lang="ts">
  import { Badge } from "@/components/ui/badge";
  import { Button } from "@/components/ui/button";
  import { PageHeader, PageHeaderBack } from "@/components/ui/page-header";
</script>

<PageHeader title="Invoice 1042">
  {#snippet nav()}
    <PageHeaderBack href="/invoices">All invoices</PageHeaderBack>
  {/snippet}
  {#snippet status()}
    <Badge variant="success">Paid</Badge>
  {/snippet}
  {#snippet actions()}
    <Button>Download</Button>
  {/snippet}
</PageHeader>
