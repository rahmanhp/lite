import { BellRingingStrokeIcon, CalendarCheckStrokeIcon, CheckCircleStrokeIcon, GlobeSimpleStrokeIcon, LockKeyStrokeIcon } from "@liteds/icons-react";
import { AnimatedList } from "@/components/ui/animated-list";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { DotPattern } from "@/components/ui/dot-pattern";
import { Kbd } from "@/components/ui/kbd";
import { Sparkline } from "@/components/ui/sparkline";

/** Example content: replace it with your own. */
const content = {
  title: "Everything in one calm place",
  lead: "Five things people tell us they use every day.",
  news: {
    title: "Only news that matters",
    text: "Small things arrive together, so your phone stays quiet.",
    items: [
      { id: "review", icon: CheckCircleStrokeIcon, text: "Bima approved the menu" },
      { id: "meeting", icon: CalendarCheckStrokeIcon, text: "Design review moved to 10:00" },
      { id: "reminder", icon: BellRingingStrokeIcon, text: "The budget is due tomorrow" },
    ],
  },
  growth: { title: "See it grow", text: "Numbers you can read at a glance.", value: "12,480", change: "Up 18% this month", data: [4, 6, 5, 8, 7, 11, 10, 14, 13, 18] },
  keys: { title: "Fast hands", text: "Every action has a key.", keys: ["Ctrl", "K"] },
  safe: { title: "Safe by default", text: "Your data is locked on the way and at rest." },
  team: {
    title: "Together, wherever you are",
    text: "See who is here and work on the same page.",
    people: [
      { name: "Dina Kusuma", initials: "DK", place: "Jakarta" },
      { name: "Bima Surya", initials: "BS", place: "Bandung" },
      { name: "Tomas Berg", initials: "TB", place: "Oslo" },
    ],
  },
};

/** What the product does, in cards of different sizes. Each one shows the thing instead of only naming it. */
export function BentoFeatures() {
  return (
    <section className="flex w-full flex-col gap-8 py-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-h2 font-semibold text-balance">{content.title}</h2>
        <p className="text-body text-fg-muted">{content.lead}</p>
      </div>
      <BentoGrid>
        <BentoCard rows={2} title={content.news.title} description={content.news.text}>
          <div className="flex size-full min-h-52 items-center p-4">
            <AnimatedList interval={700}>
              {content.news.items.map(({ id, icon: Icon, text }) => (
                <div key={id} className="flex items-center gap-3 rounded-lg border border-line bg-bg p-3 text-small shadow-sm">
                  <Icon aria-hidden="true" className="size-5 shrink-0 text-link" />
                  {text}
                </div>
              ))}
            </AnimatedList>
          </div>
        </BentoCard>
        <BentoCard title={content.growth.title} description={content.growth.text}>
          <div className="flex w-full flex-col gap-3 p-5 pb-0">
            <div>
              <p className="text-h4 font-semibold tabular-nums">{content.growth.value}</p>
              <p className="text-caption text-success">{content.growth.change}</p>
            </div>
            <Sparkline data={content.growth.data} type="area" className="h-14 w-full" />
          </div>
        </BentoCard>
        <BentoCard title={content.keys.title} description={content.keys.text}>
          <DotPattern />
          <span className="relative flex gap-2">
            {content.keys.keys.map((key) => (
              <Kbd key={key} className="h-10 min-w-10 px-3 text-body shadow-sm">
                {key}
              </Kbd>
            ))}
          </span>
        </BentoCard>
        <BentoCard title={content.safe.title} description={content.safe.text}>
          <span className="flex size-16 items-center justify-center rounded-xl bg-primary-subtle text-link">
            <LockKeyStrokeIcon aria-hidden="true" className="size-8" />
          </span>
        </BentoCard>
        <BentoCard title={content.team.title} description={content.team.text}>
          <ul className="flex w-full flex-col gap-2 p-5 pb-0">
            {content.team.people.map((person) => (
              <li key={person.name} className="flex items-center gap-2 text-small">
                <Avatar size={24} aria-hidden="true">
                  <AvatarFallback>{person.initials}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1 truncate">{person.name}</span>
                <span className="flex items-center gap-1 text-caption text-fg-muted">
                  <GlobeSimpleStrokeIcon aria-hidden="true" className="size-3.5" />
                  {person.place}
                </span>
              </li>
            ))}
          </ul>
        </BentoCard>
      </BentoGrid>
    </section>
  );
}
