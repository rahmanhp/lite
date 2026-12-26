import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { PageHeader, PageHeaderBack } from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";

@Component({
  selector: "app-example",
  imports: [Badge, Button, PageHeader, PageHeaderBack],
  template: `
    <header litePageHeader title="Invoice 1042" [nav]="nav" [status]="status" [actions]="actions"></header>
    <ng-template #nav><a litePageHeaderBack href="/invoices">All invoices</a></ng-template>
    <ng-template #status><span liteBadge variant="success">Paid</span></ng-template>
    <ng-template #actions><button liteButton>Download</button></ng-template>
  `,
})
export class Example {}
