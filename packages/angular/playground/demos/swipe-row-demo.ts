import { Component, signal } from "@angular/core";
import { archiveStrokeIcon, envelopeOpenStrokeIcon, envelopeStrokeIcon, trashStrokeIcon } from "@liteds/icons-angular";
import { Button } from "@/components/ui/button";
import { SwipeRow } from "@/components/ui/swipe-row";
import { navigationDemo as c } from "@/content/navigation-demo";
import { cn } from "@/lib/cn";

const r = c.row;

@Component({
  selector: "app-swipe-row-demo",
  imports: [Button, SwipeRow],
  host: { class: "contents" },
  template: `
    @if (items().length === 0) {
      <div class="flex flex-col items-center gap-3">
        <p role="status" class="text-center text-small text-fg-muted">{{ r.empty }}</p>
        <button liteButton variant="secondary" size="sm" (click)="items.set(all())">{{ c.again }}</button>
      </div>
    } @else {
      <ul [attr.aria-label]="r.label" class="w-full max-w-100 divide-y divide-line overflow-hidden rounded-lg border border-line bg-bg">
        @for (item of items(); track item.id) {
          <li>
            <div
              liteSwipeRow
              [leading]="[ { label: item.unread ? r.read : r.unread, icon: item.unread ? { icon: envelopeOpenStrokeIcon } : { icon: envelopeStrokeIcon }, tone: 'primary', onSelect: () => turn(item.id), }, ]"
              [trailing]="[ { label: r.archive, icon: { icon: archiveStrokeIcon }, onSelect: () => remove(item.id) }, { label: r.delete, icon: { icon: trashStrokeIcon }, tone: 'danger', onSelect: () => remove(item.id) }, ]"
            >
              <div class="flex items-center gap-3 px-4 py-3">
                <span [class]="cn('size-2 shrink-0 rounded-full', item.unread && 'bg-primary')"></span>
                <span class="min-w-0">
                  <span [class]="cn('block truncate text-small text-fg', item.unread && 'font-medium')">{{ item.from }}</span>
                  <span class="block truncate text-caption text-fg-muted">{{ item.text }}</span>
                </span>
              </div>
            </div>
          </li>
        }
      </ul>
    }
  `,
})
export class SwipeRowDemo {
  protected readonly all = () => r.items.map((item) => ({ ...item, unread: item.unread as boolean }));
  protected readonly items = signal(this.all());
  protected turn(id: string) {
    this.items.set(this.items().map((one) => (one.id === id ? { ...one, unread: !one.unread } : one)));
  }
  protected remove(id: string) {
    return this.items.set(this.items().filter((item) => item.id !== id));
  }
  protected readonly r = r;
  protected readonly c = c;
  protected readonly envelopeOpenStrokeIcon = envelopeOpenStrokeIcon;
  protected readonly envelopeStrokeIcon = envelopeStrokeIcon;
  protected readonly archiveStrokeIcon = archiveStrokeIcon;
  protected readonly trashStrokeIcon = trashStrokeIcon;
  protected readonly cn = cn;
}
