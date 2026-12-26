import { Component, computed, Directive, input } from "@angular/core";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { passClass } from "@/lib/reactive";

/** Figma `Web / Table`: an r8 `line` frame, a 40px `surface` header and 48px rows split by `line`. Scrolls sideways when narrow
 * (`relative` keeps screen-reader-only text inside the scroll area). */
@Component({
  selector: "[liteTable]",
  imports: [Attrs],
  host: { "data-slot": "table", "[class]": "classes()" },
  template: `
    <table [class]="cn('w-full border-collapse text-small text-fg', userClass())" [liteAttrs]="this">
      <ng-content />
    </table>
  `,
})
export class Table extends InnerAttrs {
  readonly containerClassName = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("relative w-full overflow-x-auto rounded-md border border-line", this.containerClassName()),
  );
  protected readonly cn = cn;
  constructor() {
    super();
    passClass();
  }
}

@Directive({ selector: "[liteTableBody]", host: { "data-slot": "table-body" } })
export class TableBody {}

@Directive({ selector: "[liteTableCaption]", host: { "data-slot": "table-caption", "[class]": "classes()" } })
export class TableCaption {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("caption-bottom py-3 text-caption text-fg-muted", this.userClass()));
}

@Directive({ selector: "[liteTableCell]", host: { "data-slot": "table-cell", "[class]": "classes()" } })
export class TableCell {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("h-12 px-4 align-middle whitespace-nowrap", this.userClass()));
}

@Directive({ selector: "[liteTableFooter]", host: { "data-slot": "table-footer", "[class]": "classes()" } })
export class TableFooter {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("border-t border-line bg-surface font-medium", this.userClass()));
}

@Directive({ selector: "[liteTableHead]", host: { "data-slot": "table-head", "[class]": "classes()" } })
export class TableHead {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("h-10 px-4 text-left align-middle text-caption font-medium whitespace-nowrap text-fg-muted", this.userClass()),
  );
}

@Directive({ selector: "[liteTableHeader]", host: { "data-slot": "table-header", "[class]": "classes()" } })
export class TableHeader {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("bg-surface", this.userClass()));
}

@Directive({ selector: "[liteTableRow]", host: { "data-slot": "table-row", "[class]": "classes()" } })
export class TableRow {
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "border-b border-line transition-colors last:border-b-0 data-[state=selected]:bg-muted [thead_&]:border-b [thead_&]:last:border-b",
      this.userClass(),
    ),
  );
}
