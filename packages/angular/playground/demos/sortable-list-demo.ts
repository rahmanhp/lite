import { booleanAttribute, Component, input } from "@angular/core";
import { SortableList } from "@/components/ui/sortable-list";
import { dataDemo as c } from "@/content/data-demo";

@Component({
  selector: "app-sortable-list-demo",
  imports: [SortableList],
  host: { class: "contents" },
  template: `
    @if (plain()) {
      <lite-sortable-list
        [aria-label]="c.sortable.plainLabel"
        [items]="[...c.sortable.plain]"
        [moveButtons]="false"
        class="max-w-80"
      ></lite-sortable-list>
    } @else {
      <lite-sortable-list [aria-label]="c.sortable.label" [items]="[...c.sortable.items]" class="max-w-104"></lite-sortable-list>
    }
  `,
})
export class SortableListDemo {
  readonly plain = input(false, { transform: booleanAttribute });
  protected readonly c = c;
}
