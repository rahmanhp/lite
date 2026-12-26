import { booleanAttribute, computed, Directive, input, numberAttribute, signal } from "@angular/core";
import { cn } from "@/lib/cn";
import { hostElement } from "@/lib/reactive";
import { useInView } from "./effect-utils";

const FROM = { up: "translate-y-3", down: "-translate-y-3", left: "translate-x-3", right: "-translate-x-3", none: "" };

/** Brings its content in once it is on the screen: from soft and see-through to sharp. */
@Directive({
  selector: "[liteBlurFade]",
  host: {
    "data-slot": "blur-fade",
    "[attr.data-shown]": "seen() || undefined",
    "[class]": "classes()",
    "[style]": "{ transitionDelay: seen() ? delay() + 'ms' : undefined, ...style() }",
  },
})
export class BlurFade {
  readonly style = input<Record<string, string | number>>();
  /** Milliseconds to wait. Count up in a group: 0, 80, 160… */
  readonly delay = input(0, { transform: numberAttribute });
  /** The way it moves while it comes in. */
  readonly direction = input<keyof typeof FROM>("up");
  /** Comes in again every time it gets on the screen. */
  readonly repeat = input(false, { transform: booleanAttribute });
  private readonly ref = hostElement<HTMLDivElement>();
  protected readonly seen = useInView(signal(this.ref), () => !this.repeat());
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "transition-[opacity,translate,filter] duration-(--duration-spring-gentle) ease-out",
      // Without JavaScript nothing would ever bring it in.
      "[@media(scripting:none)]:translate-none [@media(scripting:none)]:opacity-100 [@media(scripting:none)]:blur-none",
      // The keyboard can get here before the page has scrolled.
      "focus-within:translate-none focus-within:opacity-100 focus-within:blur-none",
      !this.seen() && ["opacity-0 blur-[0.375rem]", FROM[this.direction()]],
      this.userClass(),
    ),
  );
}
