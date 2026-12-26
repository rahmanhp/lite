import { Component } from "@angular/core";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

@Component({
  selector: "app-example",
  imports: [Label, Switch],
  template: `
    <button liteSwitch id="autosave" [checked]="true"></button>
    <label liteLabel for="autosave">Autosave</label>
  `,
})
export class Example {}
