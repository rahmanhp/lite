import { Component, input } from "@angular/core";
import { KeyValueList } from "@/components/ui/key-value-list";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-key-value-list-demo",
  imports: [KeyValueList],
  host: { class: "contents" },
  template: `
    <div [class]="layout() === 'grid' ? 'w-full max-w-160' : 'w-full max-w-104'">
      <div
        liteKeyValueList
        [layout]="layout()"
        [items]="[...(layout() === 'rows' ? c.facts.order : c.facts.server.slice(0, layout() === 'stacked' ? 3 : 6))]"
      ></div>
    </div>
  `,
})
export class KeyValueListDemo {
  readonly layout = input<"grid" | "stacked" | "rows">("rows");
  protected readonly c = c;
}
