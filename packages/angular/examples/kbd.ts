import { Component } from "@angular/core";
import { Kbd } from "@/components/ui/kbd";

@Component({
  selector: "app-example",
  imports: [Kbd],
  template: `
    <kbd liteKbd>⌘</kbd>
    <kbd liteKbd>K</kbd>
  `,
})
export class Example {}
