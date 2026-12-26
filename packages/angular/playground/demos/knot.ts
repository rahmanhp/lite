import { booleanAttribute, Component, input } from "@angular/core";
import { cn } from "@/lib/cn";

@Component({
  selector: "app-knot",
  host: { class: "contents" },
  template: `
    <div
      role="img"
      [attr.aria-label]="label()"
      [class]="
        cn(
          'relative z-10 flex items-center justify-center border border-line bg-bg text-fg shadow-sm',
          large() ? 'size-16 rounded-xl text-h5 [&amp;_svg]:size-7' : 'size-12 rounded-full [&amp;_svg]:size-5'
        )
      "
    >
      <ng-content />
    </div>
  `,
})
export class Knot {
  readonly label = input.required<string>();
  readonly large = input(false, { transform: booleanAttribute });
  protected readonly cn = cn;
}
