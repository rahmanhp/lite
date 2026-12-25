"use client";

import { BuildingsStrokeIcon, FlagStrokeIcon, UsersStrokeIcon } from "@liteds/icons-react";
import { useState } from "react";
import { AudioPlayer } from "@/components/ui/audio-player";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { ComparisonTable } from "@/components/ui/comparison-table";
import { ImageCompare } from "@/components/ui/image-compare";
import { JsonViewer } from "@/components/ui/json-viewer";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Leaderboard, type LeaderboardEntry } from "@/components/ui/leaderboard";
import { OrgChart } from "@/components/ui/org-chart";
import { RollingNumber } from "@/components/ui/rolling-number";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { VideoPlayer } from "@/components/ui/video-player";
import { dataDemo as c } from "@/content/data-demo";
import { Place, Valley } from "./scenes";

const COMPANY_ICONS = [<FlagStrokeIcon key="0" />, <UsersStrokeIcon key="1" />, <BuildingsStrokeIcon key="2" />];

export function TimelineDemo({ company = false }: { company?: boolean }) {
  if (company) {
    return (
      <Timeline layout="split" className="mx-auto max-w-120">
        {c.timeline.company.map((item, i) => (
          <TimelineItem key={item.title} title={item.title} time={item.time} icon={COMPANY_ICONS[i]} tone={item.tone}>
            {item.text}
          </TimelineItem>
        ))}
      </Timeline>
    );
  }
  return (
    <Timeline className="mx-auto max-w-96">
      {c.timeline.order.map((item) => (
        <TimelineItem key={item.title} title={item.title} time={item.time} state={item.state}>
          {item.text}
        </TimelineItem>
      ))}
    </Timeline>
  );
}

export function CarouselDemo({ quotes = false }: { quotes?: boolean }) {
  if (quotes) {
    return (
      <Carousel aria-label={c.carousel.quotes} className="max-w-120 text-left">
        {c.carousel.said.map((quote) => (
          <figure key={quote.name} className="flex h-full flex-col gap-3 rounded-lg border border-line bg-bg p-6">
            <blockquote className="text-body-lg text-fg">{quote.text}</blockquote>
            <figcaption className="text-small text-fg-muted">{quote.name}</figcaption>
          </figure>
        ))}
      </Carousel>
    );
  }
  return (
    <Carousel aria-label={c.carousel.label} perView={3} className="text-left">
      {c.carousel.places.map((place, i) => (
        <div key={place.name} className="overflow-hidden rounded-lg border border-line bg-bg">
          <Place index={i} />
          <div className="flex flex-col gap-0.5 p-3">
            <p className="text-small font-semibold text-fg">{place.name}</p>
            <p className="text-caption text-fg-muted">{place.detail}</p>
            <p className="pt-1 text-small text-fg">{place.price}</p>
          </div>
        </div>
      ))}
    </Carousel>
  );
}

const NUMBERS = [
  { visitors: 1284, revenue: 48210, rate: 0.962 },
  { visitors: 1391, revenue: 51875, rate: 0.974 },
  { visitors: 982, revenue: 9640, rate: 0.891 },
];

export function RollingNumberDemo() {
  const [at, setAt] = useState(0);
  const now = NUMBERS[at % NUMBERS.length];
  const stats = [
    { label: c.rolling.visitors, value: now.visitors },
    { label: c.rolling.revenue, value: now.revenue, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const },
    { label: c.rolling.rate, value: now.rate, format: { style: "percent", minimumFractionDigits: 1 } as const },
  ];
  return (
    <div className="flex flex-col items-center gap-6">
      <dl className="flex flex-wrap justify-center gap-x-12 gap-y-6 text-left">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse gap-1">
            <dt className="text-small text-fg-muted">{stat.label}</dt>
            <dd className="text-h2 text-fg">
              <RollingNumber value={stat.value} format={stat.format} />
            </dd>
          </div>
        ))}
      </dl>
      <Button variant="secondary" size="sm" onClick={() => setAt(at + 1)}>
        {c.rolling.change}
      </Button>
    </div>
  );
}

export function ImageCompareDemo({ plain = false }: { plain?: boolean }) {
  return (
    <ImageCompare
      className="max-w-140"
      tags={!plain}
      defaultPosition={plain ? 25 : 50}
      before={<Valley label={c.compare.before} />}
      after={<Valley night label={c.compare.after} />}
    />
  );
}

export function KeyValueListDemo({ layout = "rows" }: { layout?: "rows" | "stacked" | "grid" }) {
  return (
    <div className={layout === "grid" ? "w-full max-w-160" : "w-full max-w-104"}>
      <KeyValueList layout={layout} items={[...(layout === "rows" ? c.facts.order : c.facts.server.slice(0, layout === "stacked" ? 3 : 6))]} />
    </div>
  );
}

export function ComparisonTableDemo() {
  return (
    <ComparisonTable
      caption={c.plans.caption}
      columns={c.plans.columns.map((column) => ({
        ...column,
        badge: column.id === "team" ? c.plans.popular : undefined,
        action: (
          <Button size="sm" variant={column.id === "team" ? "primary" : "secondary"} aria-label={`${c.plans.choose} ${column.name}`} className="w-full">
            {c.plans.choose}
          </Button>
        ),
      }))}
      groups={c.plans.groups.map((group) => ({ ...group, rows: [...group.rows] }))}
    />
  );
}

export function JsonViewerDemo() {
  return <JsonViewer value={c.json.value} title={c.json.title} defaultDepth={2} className="max-w-140" />;
}

export function AudioPlayerDemo({ kind = "bar" }: { kind?: "bar" | "wave" | "compact" }) {
  if (kind === "compact") return <AudioPlayer size="compact" src={c.audio.src} title={c.audio.message} peaks={[...c.audio.peaks].filter((_, i) => i % 2 === 0)} className="max-w-80" />;
  return <AudioPlayer src={c.audio.src} title={c.audio.title} artist={c.audio.artist} peaks={kind === "wave" ? [...c.audio.peaks] : undefined} className="max-w-104" />;
}

export function VideoPlayerDemo() {
  return <VideoPlayer src={c.video.src} title={c.video.title} captions={[{ src: c.video.captions, language: "en", label: c.video.language }]} className="max-w-160" />;
}

export function OrgChartDemo({ layout = "tree" }: { layout?: "tree" | "list" }) {
  return <OrgChart root={c.org.team} layout={layout} defaultDepth={layout === "tree" ? 2 : 3} className={layout === "list" ? "max-w-104" : undefined} />;
}

export function LeaderboardDemo({ bars = false }: { bars?: boolean }) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([...c.leaderboard.entries]);
  if (bars) return <Leaderboard entries={[...c.leaderboard.shops]} bars unit={c.leaderboard.unit} className="max-w-104" />;
  return (
    <div className="flex w-full max-w-104 flex-col items-center gap-4">
      <Leaderboard entries={entries} unit={c.leaderboard.unit} />
      <Button variant="secondary" size="sm" onClick={() => setEntries(entries.map((entry) => (entry.you ? { ...entry, score: entry.score + 150 } : entry)))}>
        {c.leaderboard.add}
      </Button>
    </div>
  );
}
