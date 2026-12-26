import { booleanAttribute, Component, computed, ElementRef, input, viewChild, viewChildren } from "@angular/core";
import { calendarStrokeIcon, chatCircleStrokeIcon, folderStrokeIcon, personStrokeIcon, sparkleStrokeIcon } from "@liteds/icons-angular";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { effectsDemo as c } from "@/content/effects-demo";
import { Icon } from "@/lib/icon";
import { elementOf } from "@/lib/reactive";
import { Knot } from "./knot";

const { sources, hub: name, target } = c.beam;

@Component({
  selector: "app-animated-beam-demo",
  imports: [AnimatedBeam, Icon, Knot],
  host: { class: "contents" },
  template: `
    @if (simple()) {
      <div #boxRef class="relative flex w-full max-w-80 items-center justify-between py-6">
        <app-knot data-place="hub" [label]="name" large>
          <svg [liteIcon]="sparkleStrokeIcon" class="text-link"></svg>
        </app-knot>
        <app-knot data-place="you" [label]="target">
          <svg [liteIcon]="personStrokeIcon"></svg>
        </app-knot>
        <svg liteAnimatedBeam [container]="box()" [from]="nodes().hub" [to]="nodes().you" [curve]="28"></svg>
        <svg
          liteAnimatedBeam
          [container]="box()"
          [from]="nodes().hub"
          [to]="nodes().you"
          [curve]="-28"
          reverse
          [delay]="1"
          class="text-success"
        ></svg>
      </div>
    } @else {
      <div #boxRef class="relative flex w-full max-w-120 items-center justify-between">
        <div class="flex flex-col gap-8">
          <app-knot data-place="a" [label]="sources[0]">
            <svg [liteIcon]="folderStrokeIcon"></svg>
          </app-knot>
          <app-knot data-place="b" [label]="sources[1]">
            <svg [liteIcon]="chatCircleStrokeIcon"></svg>
          </app-knot>
          <app-knot data-place="d" [label]="sources[2]">
            <svg [liteIcon]="calendarStrokeIcon"></svg>
          </app-knot>
        </div>
        <app-knot data-place="hub" [label]="name" large>
          <svg [liteIcon]="sparkleStrokeIcon" class="text-link"></svg>
        </app-knot>
        <app-knot data-place="you" [label]="target">
          <svg [liteIcon]="personStrokeIcon"></svg>
        </app-knot>
        <svg liteAnimatedBeam [container]="box()" [from]="nodes().a" [to]="nodes().hub" [curve]="40"></svg>
        <svg liteAnimatedBeam [container]="box()" [from]="nodes().b" [to]="nodes().hub" [delay]="0.6"></svg>
        <svg liteAnimatedBeam [container]="box()" [from]="nodes().d" [to]="nodes().hub" [curve]="-40" [delay]="1.2"></svg>
        <svg liteAnimatedBeam [container]="box()" [from]="nodes().hub" [to]="nodes().you" [delay]="0.9"></svg>
      </div>
    }
  `,
})
export class AnimatedBeamDemo {
  readonly simple = input(false, { transform: booleanAttribute });
  private readonly boxRef = viewChild<unknown, ElementRef<HTMLDivElement>>("boxRef", { read: ElementRef });
  protected readonly box = elementOf(this.boxRef);
  private readonly knots = viewChildren<unknown, ElementRef<HTMLElement>>(Knot, { read: ElementRef });
  protected readonly nodes = computed(() =>
    Object.fromEntries(this.knots().map(({ nativeElement: knot }) => [knot.dataset["place"], knot.firstElementChild as HTMLElement])),
  );
  protected readonly name = name;
  protected readonly sparkleStrokeIcon = sparkleStrokeIcon;
  protected readonly target = target;
  protected readonly personStrokeIcon = personStrokeIcon;
  protected readonly sources = sources;
  protected readonly folderStrokeIcon = folderStrokeIcon;
  protected readonly chatCircleStrokeIcon = chatCircleStrokeIcon;
  protected readonly calendarStrokeIcon = calendarStrokeIcon;
}
