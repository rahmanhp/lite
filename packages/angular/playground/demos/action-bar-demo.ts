import { Component, signal } from "@angular/core";
import { archiveStrokeIcon, downloadStrokeIcon } from "@liteds/icons-angular";
import { ActionBar } from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { fill } from "@/components/ui/input-utils";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";

const a = c.actionBar;

@Component({
  selector: "app-action-bar-demo",
  imports: [ActionBar, Button, Checkbox, Icon],
  host: { class: "contents" },
  template: `
    <div class="relative w-full max-w-120 pb-20 text-left">
      @if (items().length === 0) {
        <div class="flex flex-col items-center gap-3 py-8">
          <p role="status" class="text-center text-small text-fg-muted">{{ a.empty }}</p>
          <button liteButton variant="secondary" size="sm" (click)="items.set(a.items)">{{ c.again }}</button>
        </div>
      } @else {
        <ul [attr.aria-label]="a.list" class="divide-y divide-line rounded-lg border border-line bg-bg">
          @for (item of items(); track item.id) {
            <li [class]="cn('flex items-center gap-3 px-4 py-3 text-small text-fg', picked().includes(item.id) && 'bg-primary-subtle')">
              <button
                liteCheckbox
                [aria-label]="fill(a.select, { title: item.title })"
                [checked]="picked().includes(item.id)"
                (checkedChange)="picked.set($event ? [...picked(), item.id] : picked().filter((id) => id !== item.id))"
              ></button>
              <span class="flex-1 font-medium">{{ item.title }}</span>
              <span class="text-fg-muted tabular-nums">{{ item.detail }}</span>
            </li>
          }
        </ul>
      }
      <div liteActionBar position="absolute" [count]="picked().length" (clear)="picked.set([])">
        <button liteButton variant="ghost" size="sm" class="max-sm:px-2">
          <svg [liteIcon]="downloadStrokeIcon"></svg>
          <span class="max-sm:sr-only">{{ a.download }}</span>
        </button>
        <button liteButton variant="ghost" size="sm" class="max-sm:px-2" (click)="onButtonClick()">
          <svg [liteIcon]="archiveStrokeIcon"></svg>
          <span class="max-sm:sr-only">{{ a.archive }}</span>
        </button>
      </div>
    </div>
  `,
})
export class ActionBarDemo {
  protected readonly items = signal<readonly (typeof a.items)[number][]>(a.items);
  protected readonly picked = signal<string[]>([a.items[0].id, a.items[1].id]);
  protected onButtonClick() {
    this.items.set(this.items().filter((item) => !this.picked().includes(item.id)));
    this.picked.set([]);
  }
  protected readonly a = a;
  protected readonly c = c;
  protected readonly cn = cn;
  protected readonly fill = fill;
  protected readonly downloadStrokeIcon = downloadStrokeIcon;
  protected readonly archiveStrokeIcon = archiveStrokeIcon;
}
