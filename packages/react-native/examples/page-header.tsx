import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader, PageHeaderBack } from "@/components/ui/page-header";

<PageHeader
  nav={<PageHeaderBack>All invoices</PageHeaderBack>}
  title="Invoice 1042"
  status={<Badge variant="success">Paid</Badge>}
  actions={<Button>Download</Button>}
/>
