import { Component } from "@angular/core";
import { Badge } from "@/components/ui/badge";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { DeviceMock } from "@/components/ui/device-mock";
import { DotPattern } from "@/components/ui/dot-pattern";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { Sparkline } from "@/components/ui/sparkline";
import { TextReveal } from "@/components/ui/text-reveal";

/** Example content: replace it with your own. */
const content = {
  badge: "New: plans for small teams",
  title: "Less busy work, more good work",
  lead: "Plan the week, share it with your team and see at once how it goes.",
  primary: "Start free",
  secondary: "Watch the film",
  note: "Free for 14 days. No card needed.",
  url: "app.example.com",
  screen: {
    title: "This week",
    numbers: [
      { label: "Done", value: "128" },
      { label: "Saved", value: "14 h" },
      { label: "On time", value: "96%" },
    ],
    chart: { title: "Tasks done, day by day", data: [12, 19, 16, 24, 22, 31, 38] },
  },
};

@Component({
  selector: "app-animated-hero",
  imports: [Badge, BlurFade, BorderBeam, Button, DeviceMock, DotPattern, ShimmerButton, Sparkline, TextReveal],
  host: { class: "contents" },
  template: `
    <section class="relative w-full overflow-hidden px-6 pt-14 pb-10 @container">
      <div liteDotPattern shine></div>
      <div class="relative flex flex-col items-center gap-5 text-center">
        <span liteBadge variant="secondary" size="md">{{ content.badge }}</span>
        <h2 liteTextReveal class="max-w-160 text-h1 font-semibold text-balance">{{ content.title }}</h2>
        <div liteBlurFade [delay]="300" class="flex flex-col items-center gap-5">
          <p class="max-w-130 text-body text-balance text-fg-muted">{{ content.lead }}</p>
          <div class="flex flex-wrap justify-center gap-3">
            <button liteShimmerButton size="lg">{{ content.primary }}</button>
            <button liteButton size="lg" variant="secondary">{{ content.secondary }}</button>
          </div>
          <p class="text-caption text-fg-muted">{{ content.note }}</p>
        </div>
        <div liteBlurFade [delay]="500" class="mt-6 w-full max-w-160">
          <div class="relative rounded-lg">
            <lite-device-mock device="browser" [url]="content.url" class="text-left">
              <div class="flex size-full flex-col gap-2 bg-surface p-3 @min-[30rem]:gap-4 @min-[30rem]:p-5">
                <p class="hidden text-body font-semibold @min-[30rem]:block">{{ content.screen.title }}</p>
                <dl class="grid grid-cols-3 gap-2 @min-[30rem]:gap-4">
                  @for (number of content.screen.numbers; track number.label) {
                    <div class="flex min-w-0 flex-col rounded-md border border-line bg-bg px-2 py-1 @min-[30rem]:p-3">
                      <dt class="truncate text-caption text-fg-muted">{{ number.label }}</dt>
                      <dd class="text-body font-semibold tabular-nums @min-[30rem]:text-h5">{{ number.value }}</dd>
                    </div>
                  }
                </dl>
                <div class="flex min-h-0 flex-1 flex-col gap-2 rounded-md border border-line bg-bg p-2 @min-[30rem]:p-4">
                  <p class="hidden text-caption text-fg-muted @min-[30rem]:block">{{ content.screen.chart.title }}</p>
                  <span
                    liteSparkline
                    [data]="content.screen.chart.data"
                    type="area"
                    [aria-label]="content.screen.chart.title"
                    class="block h-auto min-h-0 w-full flex-1"
                  ></span>
                </div>
              </div>
            </lite-device-mock>
            <span liteBorderBeam></span>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class AnimatedHero {
  protected readonly content = content;
}
