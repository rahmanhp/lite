import { booleanAttribute, Component, computed, input, linkedSignal, signal } from "@angular/core";
import { FilterBuilder, type FilterGroup } from "@/components/ui/filter-builder";
import { navigationDemo as c } from "@/content/navigation-demo";

@Component({
  selector: "app-filter-builder-demo",
  imports: [FilterBuilder],
  host: { class: "contents" },
  template: ` <div liteFilterBuilder [(value)]="value" class="max-w-170" [fields]="c.filters.fields" [maxDepth]="simple() ? 1 : 2"></div> `,
})
export class FilterBuilderDemo {
  readonly simple = input(false, { transform: booleanAttribute });
  protected readonly start = computed<FilterGroup>(() => (this.simple() ? { id: "root", match: "all", rules: [] } : c.filters.value));
  protected readonly value = linkedSignal(() => this.start());
  protected readonly c = c;
}
