import { Component } from "@angular/core";
import { SourceMark, Sources } from "@/components/ui/sources";

@Component({
  selector: "app-example",
  imports: [SourceMark, Sources],
  template: `
    <p>Start with one goal and one date. <button liteSourceMark [source]="sources[0]" [number]="1"></button></p>
    <button liteSources [items]="sources"></button>
  `,
})
export class Example {}
