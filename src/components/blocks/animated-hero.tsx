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

/** The headline comes up word by word, then the rest follows and light runs around the product. All of it stands still with reduced motion. */
export function AnimatedHero() {
  return (
    <section className="relative w-full overflow-hidden px-6 pt-14 pb-10 @container">
      <DotPattern shine />
      <div className="relative flex flex-col items-center gap-5 text-center">
        <Badge variant="secondary" size="md">
          {content.badge}
        </Badge>
        <TextReveal as="h2" className="max-w-160 text-h1 font-semibold text-balance">
          {content.title}
        </TextReveal>
        <BlurFade delay={300} className="flex flex-col items-center gap-5">
          <p className="max-w-130 text-body text-balance text-fg-muted">{content.lead}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <ShimmerButton size="lg">{content.primary}</ShimmerButton>
            <Button size="lg" variant="secondary">
              {content.secondary}
            </Button>
          </div>
          <p className="text-caption text-fg-muted">{content.note}</p>
        </BlurFade>
        <BlurFade delay={500} className="mt-6 w-full max-w-160">
          <div className="relative rounded-lg">
            <DeviceMock device="browser" url={content.url} className="text-left">
              <div className="flex size-full flex-col gap-2 bg-surface p-3 @min-[30rem]:gap-4 @min-[30rem]:p-5">
                <p className="hidden text-body font-semibold @min-[30rem]:block">{content.screen.title}</p>
                <dl className="grid grid-cols-3 gap-2 @min-[30rem]:gap-4">
                  {content.screen.numbers.map((number) => (
                    <div key={number.label} className="flex min-w-0 flex-col rounded-md border border-line bg-bg px-2 py-1 @min-[30rem]:p-3">
                      <dt className="truncate text-caption text-fg-muted">{number.label}</dt>
                      <dd className="text-body font-semibold tabular-nums @min-[30rem]:text-h5">{number.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex min-h-0 flex-1 flex-col gap-2 rounded-md border border-line bg-bg p-2 @min-[30rem]:p-4">
                  <p className="hidden text-caption text-fg-muted @min-[30rem]:block">{content.screen.chart.title}</p>
                  <Sparkline data={content.screen.chart.data} type="area" aria-label={content.screen.chart.title} className="block h-auto min-h-0 w-full flex-1" />
                </div>
              </div>
            </DeviceMock>
            <BorderBeam />
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
