import { Component, computed, ElementRef, input, linkedSignal, model, viewChild } from "@angular/core";
import { checkStrokeIcon, chevronRightStrokeIcon, minusStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, uid } from "@/lib/reactive";
import { checkboxVariants } from "./checkbox";

export type TreeItem = {
  id: string;
  label: string;
  /** Text at the end of the row, such as a number of files. */
  detail?: string;
  disabled?: boolean;
  children?: TreeItem[];
};

type Row = { item: TreeItem; level: number; parent: string | null; index: number; count: number };

const leaves = (item: TreeItem): TreeItem[] => (item.children?.length ? item.children.flatMap(leaves) : [item]);

const free = (item: TreeItem): string[] => (item.disabled ? [] : item.children?.length ? item.children.flatMap(free) : [item.id]);

/**
 * Checkboxes in branches. Checking a branch checks everything in it, and a branch with only some of its items on shows
 * a dash. One Tab stop: the arrow keys move, open and close, and Space checks.
 */
@Component({
  selector: "lite-checkbox-tree",
  imports: [Attrs, Icon],
  host: { style: "display: contents" },
  template: `
    <ul
      #listRef
      role="tree"
      data-slot="checkbox-tree"
      [class]="cn('flex w-full flex-col gap-0.5 text-small text-fg', userClass())"
      [liteAttrs]="this"
    >
      <!-- A tree of checkboxes says what is on with aria-checked; aria-selected next to it would say it twice. -->
      @for (row of rowsNow(); track row.item.id; let at = $index) {
        @let item = row.item;
        @let level = row.level;
        @let index = row.index;
        @let count = row.count;
        <li
          [attr.id]="idNow + '-' + item.id"
          role="treeitem"
          [attr.tabindex]="item.id === stop() ? 0 : -1"
          [attr.aria-level]="level"
          [attr.aria-posinset]="index + 1"
          [attr.aria-setsize]="count"
          [attr.aria-expanded]="Boolean(item.children?.length) ? Boolean(item.children?.length) && expanded().includes(item.id) : undefined"
          [attr.aria-checked]="stateOf(item) === 'indeterminate' ? 'mixed' : stateOf(item) === 'checked'"
          [attr.aria-disabled]="item.disabled || undefined"
          (focusin)="focused.set(item.id)"
          (keydown)="onKeyDown($event, at)"
          (click)="toggle(item)"
          [style]="{ paddingLeft: (level - 1) * 1.5 + 'rem' }"
          [class]="
            cn(
              'flex min-h-8 items-center gap-2 rounded-md pr-2 transition-colors select-none hover:bg-muted focus-visible:-outline-offset-2',
              item.disabled ? 'cursor-not-allowed text-fg-subtle' : 'cursor-pointer',
              level > 1 && 'animate-fade-in'
            )
          "
        >
          @if (Boolean(item.children?.length)) {
            <span
              aria-hidden="true"
              (click)="$event.stopPropagation(); setOpen(item, !(Boolean(item.children?.length) && expanded().includes(item.id)))"
              class="-mr-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-fg-muted hover:text-fg"
            >
              <svg
                [liteIcon]="chevronRightStrokeIcon"
                [class]="
                  cn(
                    'size-4 transition-transform duration-(--duration-slow)',
                    Boolean(item.children?.length) && expanded().includes(item.id) && 'rotate-90'
                  )
                "
              ></svg>
            </span>
          } @else {
            <span class="-mr-1 w-6 shrink-0"></span>
          }
          <span
            aria-hidden="true"
            [attr.data-state]="stateOf(item)"
            [class]="cn(checkboxVariants({ size: 'md' }), 'cursor-[inherit]', item.disabled && 'opacity-50')"
          >
            @if (stateOf(item) === "checked") {
              <svg [liteIcon]="checkStrokeIcon" class="animate-spring-in"></svg>
            }
            @if (stateOf(item) === "indeterminate") {
              <svg [liteIcon]="minusStrokeIcon"></svg>
            }
          </span>
          <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
          @if (item.detail) {
            <span class="shrink-0 text-caption text-fg-muted">{{ item.detail }}</span>
          }
        </li>
      }
    </ul>
    @if (name()) {
      @for (leaf of value(); track leaf) {
        <input type="hidden" [attr.name]="name()" [value]="leaf" />
      }
    }
  `,
})
export class CheckboxTree extends InnerAttrs {
  readonly items = input.required<TreeItem[]>();
  /** Ids of the checked items at the ends of the branches. A branch follows from what is in it. */
  readonly value = model<string[]>([]);
  /** Ids of the branches that start open. */
  readonly defaultExpanded = input<string[]>([]);
  override readonly name = input<string>();
  protected readonly idNow = uid();
  private readonly listRef = viewChild<unknown, ElementRef<HTMLUListElement>>("listRef", { read: ElementRef });
  protected readonly list = elementOf(this.listRef);
  protected readonly expanded = linkedSignal(() => this.defaultExpanded());
  protected readonly focused = linkedSignal<string | undefined>(() => this.items()[0]?.id);
  protected flatten(branch: TreeItem[], level: number, parent: string | null): Row[] {
    return branch.flatMap((item, index) => [
      { item, level, parent, index, count: branch.length },
      ...(item.children?.length && this.expanded().includes(item.id) ? this.flatten(item.children, level + 1, item.id) : []),
    ]);
  }
  protected readonly rowsNow = computed(() => this.flatten(this.items(), 1, null));
  // The row with the Tab stop can be inside a branch that was closed.
  protected readonly stop = computed(() => {
    const focused = this.focused();
    return this.rowsNow().some((row) => row.item.id === focused) ? focused : this.rowsNow()[0]?.item.id;
  });
  protected stateOf(item: TreeItem) {
    const ids = leaves(item).map((leaf) => leaf.id);
    const on = ids.filter((leaf) => this.value().includes(leaf)).length;
    return on === 0 ? "unchecked" : on === ids.length ? "checked" : "indeterminate";
  }
  protected toggle(item: TreeItem) {
    const ids = free(item);
    if (ids.length === 0) return;
    const on = ids.every((leaf) => this.value().includes(leaf));
    this.value.set(
      on ? this.value().filter((leaf) => !ids.includes(leaf)) : [...this.value(), ...ids.filter((leaf) => !this.value().includes(leaf))],
    );
  }
  protected setOpen(item: TreeItem, open: boolean) {
    this.expanded.set(
      open ? [...this.expanded().filter((other) => other !== item.id), item.id] : this.expanded().filter((other) => other !== item.id),
    );
  }
  protected focus(itemId: string | null | undefined) {
    if (!itemId) return;
    this.focused.set(itemId);
    this.list()
      ?.querySelector<HTMLElement>(`[id="${CSS.escape(`${this.idNow}-${itemId}`)}"]`)
      ?.focus();
  }
  protected onKeyDown(event: KeyboardEvent, at: number) {
    const { item, parent } = this.rowsNow()[at];
    const open = Boolean(item.children?.length) && this.expanded().includes(item.id);
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "ArrowDown") this.focus(this.rowsNow()[at + 1]?.item.id);
    else if (event.key === "ArrowUp") this.focus(this.rowsNow()[at - 1]?.item.id);
    else if (event.key === "Home") this.focus(this.rowsNow()[0].item.id);
    else if (event.key === "End") this.focus(this.rowsNow()[this.rowsNow().length - 1].item.id);
    else if (event.key === "ArrowRight") {
      if (open) this.focus(this.rowsNow()[at + 1]?.item.id);
      else if (item.children?.length) this.setOpen(item, true);
    } else if (event.key === "ArrowLeft") {
      if (open) this.setOpen(item, false);
      else this.focus(parent);
    } else if (event.key === " " || event.key === "Enter") this.toggle(item);
    else if (/^\p{L}|\p{N}$/u.test(event.key) && event.key.length === 1) {
      // A letter goes to the next row that starts with it.
      const after = [...this.rowsNow().slice(at + 1), ...this.rowsNow().slice(0, at + 1)];
      this.focus(after.find((row) => row.item.label.toLowerCase().startsWith(event.key.toLowerCase()))?.item.id);
    } else return;
    event.preventDefault();
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  protected readonly Boolean = Boolean;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
  protected readonly checkboxVariants = checkboxVariants;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly minusStrokeIcon = minusStrokeIcon;
}
