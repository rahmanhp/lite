import { booleanAttribute, Component, computed, input, model, signal } from "@angular/core";
import { dotsThreeHorizontalStrokeIcon, smileyStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { EmojiPicker } from "./emoji-picker";
import { fill } from "./input-utils";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const LABELS = {
  reactions: "Reactions",
  add: "Add a reaction",
  more: "More emoji",
  one: "{emoji} 1 person",
  many: "{emoji} {count} people",
  who: "{emoji} {names}",
  you: "You",
};

export type Reaction = {
  emoji: string;
  /** Everyone who chose it, this person too. */
  count: number;
  /** This person chose it. */
  mine?: boolean;
  /** Names of the others, shown when people point at it. */
  people?: string[];
};

/** Emoji under a message or a post. Press one to join or to take yours back. */
@Component({
  selector: "[liteReactionBar]",
  imports: [EmojiPicker, Icon, Popover, PopoverContent, PopoverTrigger, Portal],
  host: { "data-slot": "reaction-bar", role: "group", "[attr.aria-label]": "ariaLabel() ?? l().reactions", "[class]": "classes()" },
  template: `
    @for (reaction of value(); track reaction.emoji) {
      <button
        type="button"
        [attr.aria-pressed]="reaction.mine ?? false"
        [attr.title]="who(reaction)"
        (click)="toggle(reaction.emoji)"
        [class]="
          cn(
            'relative inline-flex h-7 animate-spring-in cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-caption font-medium tabular-nums transition-colors select-none active:scale-95',
            reaction.mine
              ? 'border-primary bg-primary-subtle text-link'
              : 'border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg'
          )
        "
      >
        <span class="sr-only">{{ who(reaction) }}</span>
        <span aria-hidden="true" class="text-small leading-none">{{ reaction.emoji }}</span>
        <!-- A new number slides in. -->
        @for (key of [reaction.count]; track "" + key) {
          <span aria-hidden="true" class="animate-message-in">{{ reaction.count }}</span>
        }
      </button>
    }
    @if (canAdd()) {
      <ng-container litePopover [open]="open()" (openChange)="onPopoverUpdateOpen($event)">
        <button
          litePopoverTrigger
          type="button"
          [attr.aria-label]="l().add"
          class="inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-line text-fg-muted transition-colors hover:border-line-strong hover:bg-muted hover:text-fg data-[state=open]:bg-muted"
        >
          <svg [liteIcon]="smileyStrokeIcon" class="size-4"></svg>
        </button>
        <div
          *litePortal
          litePopoverContent
          [aria-label]="l().add"
          [collisionPadding]="8"
          [class]="all() ? 'w-auto p-0' : 'w-auto flex-row items-center gap-0.5 rounded-full p-1'"
        >
          @if (all()) {
            <div liteEmojiPicker (selected)="choose($event)"></div>
          } @else {
            @for (emoji of quick(); track emoji) {
              <button
                type="button"
                [attr.aria-label]="emoji"
                (click)="choose(emoji)"
                class="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-h4 leading-none transition-transform hover:scale-120 hover:bg-muted"
              >
                {{ emoji }}
              </button>
            }
            <button
              type="button"
              [attr.aria-label]="l().more"
              (click)="all.set(true)"
              class="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-muted hover:text-fg"
            >
              <svg [liteIcon]="dotsThreeHorizontalStrokeIcon" class="size-5"></svg>
            </button>
          }
        </div>
      </ng-container>
    }
  `,
})
export class ReactionBar {
  readonly value = model<Reaction[]>([]);
  /** The emoji offered first. The button after them opens all emoji. */
  readonly quick = input<string[]>(["👍", "❤️", "😂", "🎉", "👀"]);
  /** Only the reactions that are there, without the button to add one. */
  readonly canAdd = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly open = signal(false);
  protected readonly all = signal(false);
  protected toggle(emoji: string) {
    const old = this.value().find((item) => item.emoji === emoji);
    if (!old) return this.value.set([...this.value(), { emoji, count: 1, mine: true }]);
    const count = old.count + (old.mine ? -1 : 1);
    this.value.set(
      count === 0
        ? this.value().filter((item) => item !== old)
        : this.value().map((item) => (item === old ? { ...old, count, mine: !old.mine } : item)),
    );
  }
  protected choose(emoji: string) {
    // Choosing one again in the panel keeps it: people expect "add" to add.
    if (!this.value().find((item) => item.emoji === emoji)?.mine) this.toggle(emoji);
    this.open.set(false);
  }
  protected who(reaction: Reaction) {
    const names = [...(reaction.mine ? [this.l().you] : []), ...(reaction.people ?? [])];
    if (names.length === reaction.count) return fill(this.l().who, { emoji: reaction.emoji, names: names.join(", ") });
    return fill(reaction.count === 1 ? this.l().one : this.l().many, { emoji: reaction.emoji, count: reaction.count });
  }
  protected onPopoverUpdateOpen(next: boolean) {
    this.open.set(next);
    if (next) this.all.set(false);
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex flex-wrap items-center gap-1.5", this.userClass()));
  protected readonly cn = cn;
  protected readonly smileyStrokeIcon = smileyStrokeIcon;
  protected readonly dotsThreeHorizontalStrokeIcon = dotsThreeHorizontalStrokeIcon;
}
