import { booleanAttribute, Component, input } from "@angular/core";
import { effectsDemo as c } from "@/content/effects-demo";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { pictures } from "./shared";

const { title, text, stats } = c.device;

/** A tiny shop page for the drawn devices. */
@Component({
  selector: "app-screen",
  imports: [Icon],
  host: { class: "contents" },
  template: `
    <div [class]="cn('flex size-full flex-col gap-3 bg-bg text-left text-fg', small() ? 'px-4 pt-12 pb-4' : 'p-[5%]')">
      <div>
        <p [class]="small() ? 'text-h5' : 'text-body font-semibold sm:text-h4'">{{ title }}</p>
        <p class="text-caption text-fg-muted">{{ text }}</p>
      </div>
      <img [src]="pictures[0].src" alt="" class="object-cover min-h-0 w-full flex-1 rounded-lg" />
      <dl [class]="cn('grid-cols-3 gap-2', wide() ? 'hidden sm:grid' : 'grid')">
        @for (item of stats; track item[0]) {
          @let label = item[0]; @let value = item[1];
          <div class="flex min-w-0 flex-col-reverse rounded-md bg-muted p-2">
            <dt class="truncate text-caption-sm text-fg-muted">{{ label }}</dt>
            <dd class="text-caption font-semibold">{{ value }}</dd>
          </div>
        }
      </dl>
    </div>
  `,
})
export class Screen {
  readonly small = input(false, { transform: booleanAttribute });
  readonly wide = input(false, { transform: booleanAttribute });
  protected readonly cn = cn;
  protected readonly title = title;
  protected readonly text = text;
  protected readonly stats = stats;
  protected readonly pictures = pictures;
}
