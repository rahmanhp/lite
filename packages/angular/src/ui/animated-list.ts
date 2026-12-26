import { NgTemplateOutlet } from "@angular/common";
import { afterRenderEffect, Component, computed, input, signal, contentChildren } from "@angular/core";
import { cn } from "@/lib/cn";
import { hostElement } from "@/lib/reactive";
import { Item } from "@/lib/render";
import { useCalm, useInView } from "./effect-utils";

/**
 * A list whose items come in one after the other and push the rest away, such as notes or orders. Mark each
 * child with `*liteItem="key"`: a child you add later moves in the same way.
 */
@Component({
  selector: "[liteAnimatedList]",
  imports: [NgTemplateOutlet],
  host: { "data-slot": "animated-list", "[class]": "classes()" },
  template: `
    @for (child of shown(); track child.key() || $index) {
      <li class="grid origin-top animate-row-in grid-rows-[1fr]">
        <!-- The space between items is in here, so it opens together with the item. -->
        <div class="min-h-0 overflow-hidden px-1 py-1">
          <ng-container [ngTemplateOutlet]="child.template" />
        </div>
      </li>
    }
  `,
})
export class AnimatedList {
  /** Milliseconds between two items. Leave it out to show what is there, and only move in new ones. */
  readonly interval = input<number>();
  /** New items come in at the top, or at the bottom. */
  readonly from = input<"top" | "bottom">("top");
  private readonly root = hostElement<HTMLUListElement>();
  protected readonly seen = useInView(() => this.root);
  protected readonly calm = useCalm();
  protected readonly items = contentChildren(Item);
  protected readonly count = signal(1);
  protected readonly waiting = computed(() => this.interval() !== undefined && !this.calm() && this.count() < this.items().length);
  protected readonly shown = computed(() => {
    const visible = this.waiting() ? this.items().slice(0, this.count()) : [...this.items()];
    return this.from() === "top" ? visible.reverse() : visible;
  });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full list-none flex-col", this.userClass()));
  constructor() {
    afterRenderEffect((onCleanup) => {
      if (!this.seen() || !this.waiting()) return;
      this.count();
      const timer = setTimeout(() => this.count.update((n) => n + 1), this.interval());
      onCleanup(() => clearTimeout(timer));
    });
  }
}
