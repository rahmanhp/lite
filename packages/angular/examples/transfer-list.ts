import { Component } from "@angular/core";
import { TransferList } from "@/components/ui/transfer-list";

@Component({
  selector: "app-example",
  imports: [TransferList],
  template: ` <div liteTransferList [(value)]="shown" [items]="columns"></div> `,
})
export class Example {}
