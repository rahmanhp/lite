import { Component, computed, signal } from "@angular/core";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
import { fill } from "@/components/ui/input-utils";
import { inputsDemo as c } from "@/content/inputs-demo";

@Component({
  selector: "app-filter-chips-demo",
  imports: [FilterChip, FilterChipMenu, FilterChips],
  host: { class: "contents" },
  template: `
    <div class="flex w-full max-w-120 flex-col gap-3 text-left">
      <div liteFilterChips [aria-label]="c.filters.label" [onClear]="mine() || late() || status().length > 0 ? clear : undefined">
        <button liteFilterChip [(pressed)]="mine">{{ c.filters.mine }}</button>
        <button liteFilterChip [(pressed)]="late" [count]="c.filters.tasks.filter((task) => task.late).length">{{ c.filters.late }}</button>
        <button liteFilterChipMenu [(checked)]="status" [label]="c.filters.status" [options]="c.filters.statuses"></button>
      </div>
      <p role="status" class="text-caption text-fg-muted">{{ fill(c.filters.results, { count: tasks().length }) }}</p>
      <ul role="list" class="flex min-h-40 flex-col divide-y divide-line rounded-lg border border-line bg-bg px-3">
        @for (task of tasks(); track task.title) {
          <li class="flex h-10 animate-fade-in items-center text-small text-fg">{{ task.title }}</li>
        }
      </ul>
    </div>
  `,
})
export class FilterChipsDemo {
  protected readonly mine = signal(true);
  protected readonly late = signal(false);
  protected readonly status = signal<string[]>([]);
  protected readonly tasks = computed(() =>
    c.filters.tasks.filter(
      (task) =>
        (!this.mine() || task.mine) && (!this.late() || task.late) && (this.status().length === 0 || this.status().includes(task.status)),
    ),
  );
  protected readonly clear = () => {
    this.mine.set(false);
    this.late.set(false);
    this.status.set([]);
  };
  protected readonly c = c;
  protected readonly fill = fill;
}
