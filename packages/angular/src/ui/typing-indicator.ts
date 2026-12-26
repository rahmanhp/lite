import { Component, computed, input } from "@angular/core";
import { cn } from "@/lib/cn";

/**
 * Figma `Web / Typing Indicator`: three dots in a message-shaped bubble (36px, radius xl, `muted`), with an optional
 * label. It fades in after 300ms, so a fast reply never makes it flash.
 */
@Component({
  selector: "[liteTypingIndicator]",
  host: { "[attr.aria-label]": "null", "data-slot": "typing-indicator", role: "status", "[class]": "classes()" },
  template: `
    <span aria-hidden="true" class="flex items-center gap-1">
      @for (delay of ["", "[animation-delay:150ms]", "[animation-delay:300ms]"]; track delay) {
        <span [class]="cn('size-1.5 animate-typing-dot rounded-full bg-fg-muted motion-reduce:animate-none', delay)"></span>
      }
    </span>
    @if (label()) {
      <span>{{ label() }}</span>
    } @else {
      <span class="sr-only">{{ ariaLabel() }}</span>
    }
  `,
})
export class TypingIndicator {
  readonly ariaLabel = input("Typing", { alias: "aria-label" });
  /** Text next to the dots, such as "Thinking". */
  readonly label = input<string>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "inline-flex h-9 w-fit animate-typing-in items-center gap-2.5 rounded-xl bg-muted px-3 text-small text-fg-muted motion-reduce:animate-none",
      this.userClass(),
    ),
  );
  protected readonly cn = cn;
}
