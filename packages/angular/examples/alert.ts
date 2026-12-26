import { Component } from "@angular/core";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

@Component({
  selector: "app-example",
  imports: [Alert, AlertDescription, AlertTitle],
  template: `
    <div liteAlert tone="success">
      <p liteAlertTitle>Profile updated</p>
      <div liteAlertDescription>Your changes are saved.</div>
    </div>
  `,
})
export class Example {}
