import { afterRenderEffect, booleanAttribute, Component, computed, ElementRef, input, model, output, viewChild } from "@angular/core";
import { cancelStrokeIcon, magnifyingStrokeIcon } from "@liteds/icons-angular";
import { Attrs, InnerAttrs } from "@/lib/attrs";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf } from "@/lib/reactive";
import { fieldAction, fieldBox, type FieldSize, fieldSizes, fieldText } from "./input-utils";
import { Kbd } from "./kbd";
import { Spinner } from "./spinner";

const LABELS = { clear: "Clear search", loading: "Searching" };

/** A search field: Enter searches, Escape or the clear button empties it, and a key can bring people to it. */
@Component({
  selector: "[liteSearchInput]",
  imports: [Attrs, Icon, Kbd, Spinner],
  host: { "data-slot": "search-input", "[class]": "classes()" },
  template: `
    <span class="flex shrink-0 text-fg-muted">
      @if (loading()) {
        <svg liteSpinner [size]="16" [label]="l().loading"></svg>
      } @else {
        <svg [liteIcon]="magnifyingStrokeIcon" class="size-4"></svg>
      }
    </span>
    <input
      [value]="value()"
      (input)="value.set($any($event.target).value)"
      #fieldRef
      type="search"
      enterkeyhint="search"
      autocomplete="off"
      [attr.aria-keyshortcuts]="shortcut()"
      (keydown)="onInputKeydown($event)"
      [class]="cn(fieldText, 'appearance-none [&::-webkit-search-cancel-button]:hidden')"
      [attr.disabled]="disabled() ? '' : null"
      [liteAttrs]="this"
    />
    @if (value() !== "") {
      <button
        type="button"
        [attr.aria-label]="l().clear"
        [attr.disabled]="disabled() ? '' : null"
        (click)="onButtonClick()"
        [class]="cn(fieldAction, 'animate-fade-in')"
      >
        <svg [liteIcon]="cancelStrokeIcon"></svg>
      </button>
    } @else if (shortcut()) {
      <kbd liteKbd aria-hidden="true" class="pointer-coarse:hidden">{{ shortcut() }}</kbd>
    }
  `,
})
export class SearchInput extends InnerAttrs {
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly value = model("");
  readonly size = input<FieldSize>("md");
  /** Turns the icon into a spinner while results load. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** One key that moves the focus here from anywhere on the page, such as "/". Shown at the end while the field is empty. */
  readonly shortcut = input<string>();
  readonly labels = input<Partial<typeof LABELS>>();
  /** Called by Enter. */
  readonly search = output<string>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly fieldRef = viewChild<unknown, ElementRef<HTMLInputElement>>("fieldRef", { read: ElementRef });
  protected readonly field = elementOf(this.fieldRef);
  protected onInputKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing) return;
    if (event.key === "Enter") this.search.emit(this.value());
    else if (event.key === "Escape" && this.value() !== "") {
      // Keep a dialog around the field open: this Escape only empties the search.
      event.preventDefault();
      event.stopPropagation();
      this.value.set("");
    }
  }
  protected onButtonClick() {
    this.value.set("");
    this.field()?.focus();
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(fieldBox, fieldSizes[this.size()], "gap-2 pr-1.5 pl-3", this.userClass()));
  protected readonly magnifyingStrokeIcon = magnifyingStrokeIcon;
  protected readonly cn = cn;
  protected readonly fieldText = fieldText;
  protected readonly fieldAction = fieldAction;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  constructor() {
    super();
    afterRenderEffect((onCleanup) => {
      if (!this.shortcut()) return;
      const onKey = (event: KeyboardEvent) => {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.key.toLowerCase() !== this.shortcut()?.toLowerCase()) return;
        // Someone who is typing somewhere else means the letter, not the shortcut.
        const target = event.target as HTMLElement | null;
        if (target?.closest?.("input, textarea, select, [contenteditable=true]")) return;
        event.preventDefault();
        this.field()?.focus();
      };
      document.addEventListener("keydown", onKey);
      onCleanup(() => document.removeEventListener("keydown", onKey));
    });
  }
}
