import { Component, computed, forwardRef, input, model, signal } from "@angular/core";
import { chevronRightStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";

export type TreeViewItem = {
  id: string;
  label: string;
  /** A 16px icon before the label. A function gets whether the item is open, for a folder that opens. */
  icon?: Content | ((open: boolean) => Content);
  /** A short text at the end, such as a count. */
  detail?: Content;
  children?: readonly TreeViewItem[];
  disabled?: boolean;
};

type Row = { item: TreeViewItem; parent?: string };

/** What every level of the tree shares. */
type Tree = {
  open: readonly string[];
  chosen: string;
  /** The one row that Tab stops at. */
  stop?: string;
  focus: (id: string) => void;
  keydown: (event: KeyboardEvent, item: TreeViewItem) => void;
  pick: (item: TreeViewItem) => void;
};

/** One level of the tree; the levels inside it are drawn by this same file. */
@Component({
  selector: "lite-tree-view-items",
  imports: [Icon, Render, forwardRef(() => Items)],
  host: { style: "display: contents" },
  template: `
    @for (item of items(); track item.id; let i = $index) {
      <li role="none" class="relative">
        <div
          role="treeitem"
          [attr.data-tree-item]="item.id"
          [attr.aria-level]="level()"
          [attr.aria-posinset]="i + 1"
          [attr.aria-setsize]="items().length"
          [attr.aria-expanded]="item.children ? isOpen(item) : undefined"
          [attr.aria-selected]="tree().chosen === item.id"
          [attr.aria-disabled]="item.disabled || undefined"
          [attr.tabindex]="tree().stop === item.id ? 0 : -1"
          [style]="{ paddingInlineStart: (level() - 1) * 1.25 + 0.375 + 'rem' }"
          [class]="
            cn(
              'flex h-8 cursor-pointer items-center gap-1.5 rounded-sm pr-2 text-small text-fg transition-colors select-none hover:bg-muted focus-visible:-outline-offset-2 pointer-coarse:h-11',
              'aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-transparent',
              tree().chosen === item.id && 'bg-primary-subtle font-medium text-link hover:bg-primary-subtle'
            )
          "
          (focus)="tree().focus(item.id)"
          (keydown)="tree().keydown($event, item)"
          (click)="tree().pick(item)"
        >
          <svg
            [liteIcon]="chevronRightStrokeIcon"
            [class]="
              cn(
                'size-3.5 shrink-0 text-fg-muted transition-transform duration-(--duration-normal)',
                isOpen(item) && 'rotate-90',
                !item.children && 'invisible'
              )
            "
          ></svg>
          @if (item.icon) {
            <span aria-hidden="true" [class]="cn('flex shrink-0 [&_svg]:size-4', tree().chosen !== item.id && 'text-fg-muted')">
              <ng-container *liteRender="typeof item.icon === 'function' ? item.icon(isOpen(item)) : item.icon; let text">{{
                text
              }}</ng-container>
            </span>
          }
          <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
          @if (item.detail) {
            <span class="shrink-0 text-caption font-regular text-fg-muted">
              <ng-container *liteRender="item.detail; let text">{{ text }}</ng-container>
            </span>
          }
        </div>
        @if (isOpen(item) && item.children) {
          <ul role="group" class="relative animate-fade-in">
            <!-- The line down from the parent, so the eye finds its level. -->
            <span
              aria-hidden="true"
              class="pointer-events-none absolute inset-y-0 z-10 w-px bg-line"
              [style]="{ insetInlineStart: (level() - 1) * 1.25 + 0.8125 + 'rem' }"
            ></span>
            <lite-tree-view-items [items]="item.children" [level]="level() + 1" [tree]="tree()" />
          </ul>
        }
      </li>
    }
  `,
})
class Items {
  readonly items = input.required<readonly TreeViewItem[]>();
  readonly level = input.required<number>();
  readonly tree = input.required<Tree>();
  protected isOpen(item: TreeViewItem) {
    return Boolean(item.children) && this.tree().open.includes(item.id);
  }
  protected readonly cn = cn;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
}

/**
 * Folders in folders: a list that opens and closes at every level. One stop for Tab; the arrow keys walk through the
 * rows and open or close them, and typing a letter jumps to the next name that starts with it.
 */
@Component({
  selector: "[liteTreeView]",
  imports: [Items],
  host: { "data-slot": "tree-view", role: "tree", "[attr.aria-label]": "ariaLabel()", "[class]": "classes()" },
  template: ` <lite-tree-view-items [items]="items()" [level]="1" [tree]="tree()" /> `,
})
export class TreeView {
  /** Names the tree for screen readers. */
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly items = input.required<readonly TreeViewItem[]>();
  /** The id of the chosen item. */
  readonly value = model("");
  /** The ids of the open items. */
  readonly expanded = model<readonly string[]>([]);
  protected readonly active = signal<string | undefined>(undefined);
  private readonly root = hostElement<HTMLUListElement>();
  protected walk(list: readonly TreeViewItem[], parent?: string): Row[] {
    return list.flatMap((item) => [
      { item, parent },
      ...(item.children && this.expanded().includes(item.id) ? this.walk(item.children, item.id) : []),
    ]);
  }
  /** The rows on screen, from top to bottom. */
  protected readonly rows = computed(() => this.walk(this.items()));
  protected shown(id?: string) {
    return this.rows().some((row) => row.item.id === id);
  }
  protected readonly stop = computed(() => {
    const active = this.active();
    return this.shown(active) ? active : this.shown(this.value()) ? this.value() : this.rows()[0]?.item.id;
  });
  protected toggle(id: string) {
    this.expanded.set(this.expanded().includes(id) ? this.expanded().filter((one) => one !== id) : [...this.expanded(), id]);
  }
  protected readonly pick = (item: TreeViewItem) => {
    if (item.disabled) return;
    this.value.set(item.id);
    if (item.children) this.toggle(item.id);
  };
  protected go(id?: string) {
    if (!id) return;
    this.active.set(id);
    this.root?.querySelector<HTMLElement>(`[data-tree-item="${CSS.escape(id)}"]`)?.focus();
  }
  protected readonly onKeyDown = (event: KeyboardEvent, item: TreeViewItem) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const at = this.rows().findIndex((row) => row.item.id === item.id);
    const isOpen = this.expanded().includes(item.id);
    const keys: Record<string, () => void> = {
      ArrowDown: () => this.go(this.rows()[at + 1]?.item.id),
      ArrowUp: () => this.go(this.rows()[at - 1]?.item.id),
      Home: () => this.go(this.rows()[0]?.item.id),
      End: () => this.go(this.rows()[this.rows().length - 1]?.item.id),
      ArrowRight: () => item.children && (isOpen ? this.go(item.children[0]?.id) : this.toggle(item.id)),
      ArrowLeft: () => (item.children && isOpen ? this.toggle(item.id) : this.go(this.rows()[at].parent)),
      Enter: () => this.pick(item),
      " ": () => this.pick(item),
    };
    if (keys[event.key]) {
      event.preventDefault();
      keys[event.key]();
    } else if (event.key.length === 1) {
      const letter = event.key.toLowerCase();
      this.go(
        [...this.rows().slice(at + 1), ...this.rows().slice(0, at)].find((row) => row.item.label.toLowerCase().startsWith(letter))?.item.id,
      );
    }
  };
  protected readonly tree = computed<Tree>(() => ({
    open: this.expanded(),
    chosen: this.value(),
    stop: this.stop(),
    focus: (id) => this.active.set(id),
    keydown: this.onKeyDown,
    pick: this.pick,
  }));
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-full text-left", this.userClass()));
}
