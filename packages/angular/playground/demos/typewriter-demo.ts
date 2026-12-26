import { booleanAttribute, Component, input } from "@angular/core";
import { Typewriter } from "@/components/ui/typewriter";
import { effectsDemo as c } from "@/content/effects-demo";
import { cn } from "@/lib/cn";
import { Again } from "./again";
import { BIG } from "./shared";

@Component({
  selector: "app-typewriter-demo",
  imports: [Again, Typewriter],
  host: { class: "contents" },
  template: `
    @if (once()) {
      <app-again>
        <p class="font-mono text-body text-fg">
          <span liteTypewriter [words]="[...c.typewriter.once]" [loop]="false" [speed]="45"></span>
        </p>
      </app-again>
    } @else {
      <p [class]="cn(BIG, 'text-center text-fg')">
        {{ c.typewriter.before }}<br />
        <span liteTypewriter [words]="[...c.typewriter.words]" class="text-link"></span>
      </p>
    }
  `,
})
export class TypewriterDemo {
  readonly once = input(false, { transform: booleanAttribute });
  protected readonly c = c;
  protected readonly cn = cn;
  protected readonly BIG = BIG;
}
