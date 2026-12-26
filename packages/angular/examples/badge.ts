import { Component } from "@angular/core";
import { Badge } from "@/components/ui/badge";

@Component({
  selector: "app-example",
  imports: [Badge],
  template: `
    <span liteBadge variant="success">Paid</span>
    <span liteBadge variant="warning" dot>Away</span>
  `,
})
export class Example {}
